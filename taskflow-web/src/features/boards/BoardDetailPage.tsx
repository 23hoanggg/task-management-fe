import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { useMemo, useState, useEffect } from "react";
import type { Board, List, Task, Member } from "@/types"; // Dùng `import type`
import { CreateListForm } from "../lists/CreateListForm";
import { ListComponent } from "../lists/ListComponent";
import { TaskDetailModal } from "../tasks/TaskDetailModal";
import { BoardDetailLoading } from "./BoardDetailLoading";
import { InviteMemberForm } from "./InviteMemberForm";

// Dnd-kit
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core"; // Dùng `import type`
import arrayMove from "array-move";
import {
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";

// UI Components
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// =================================================================
// CÁC HÀM FETCH DỮ LIỆU
// =================================================================

const fetchBoardDetails = async (boardId: string): Promise<Board> => {
  const response = await apiClient.get(`/boards/${boardId}`);
  return response.data.data;
};

const fetchBoardLists = async (boardId: string): Promise<List[]> => {
  const response = await apiClient.get(`/boards/${boardId}/lists`);
  return response.data.data;
};

const fetchBoardTasks = async (boardId: string): Promise<Task[]> => {
  const response = await apiClient.get(`/boards/${boardId}/tasks`);
  return response.data.data;
};

const fetchBoardMembers = async (boardId: string): Promise<Member[]> => {
  const response = await apiClient.get(`/boards/${boardId}/members`);
  return response.data.data;
};

// =================================================================
// COMPONENT CHÍNH
// =================================================================

export function BoardDetailPage() {
  const { boardId } = useParams<{ boardId: string }>();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Yêu cầu di chuột 5px để phân biệt click và kéo
      },
    })
  );
  const queryClient = useQueryClient();

  // Query: Lấy chi tiết Board
  const { data: board, isLoading: isLoadingBoard } = useQuery({
    queryKey: ["board", boardId],
    queryFn: () => fetchBoardDetails(boardId!),
    enabled: !!boardId,
  });

  // Query: Lấy thành viên
  const { data: members, isLoading: isLoadingMembers } = useQuery({
    queryKey: ["members", boardId],
    queryFn: () => fetchBoardMembers(boardId!),
    enabled: !!boardId,
  });

  // State cho Lists
  const { data: fetchedLists, isLoading: isLoadingLists } = useQuery({
    queryKey: ["lists", boardId],
    queryFn: () => fetchBoardLists(boardId!),
    enabled: !!boardId,
  });
  const [lists, setLists] = useState<List[]>([]);
  useEffect(() => {
    if (fetchedLists) {
      setLists(fetchedLists.sort((a, b) => a.order - b.order));
    }
  }, [fetchedLists]);

  // State cho Tasks
  const { data: fetchedTasks, isLoading: isLoadingTasks } = useQuery({
    queryKey: ["tasks", boardId],
    queryFn: () => fetchBoardTasks(boardId!),
    enabled: !!boardId,
  });
  const [tasks, setTasks] = useState<Task[]>([]);
  useEffect(() => {
    if (fetchedTasks) {
      setTasks(fetchedTasks);
    }
  }, [fetchedTasks]);

  // Mutation: Cập nhật thứ tự Tasks
  const reorderTasksMutation = useMutation({
    mutationFn: (
      reorderedTasks: { _id: string; order: number; listId: string }[]
    ) => {
      return apiClient.patch("/tasks/reorder", { tasks: reorderedTasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    },
    onError: (error) => {
      console.error("Lỗi khi cập nhật thứ tự task:", error);
      if (fetchedTasks) setTasks(fetchedTasks);
    },
  });

  // Mutation: Cập nhật thứ tự Lists
  const reorderListsMutation = useMutation({
    mutationFn: (reorderedLists: { _id: string; order: number }[]) => {
      return apiClient.patch("/lists/reorder", { lists: reorderedLists });
    },
    onSuccess: () => {
      toast.success("Đã cập nhật thứ tự cột");
      queryClient.invalidateQueries({ queryKey: ["lists", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi sắp xếp cột");
      if (fetchedLists) setLists(fetchedLists);
    },
  });

  // Xử lý sự kiện Kéo-Thả
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeType = active.data.current?.type;

    // --- XỬ LÝ KÉO THẢ CỘT (LIST) ---
    if (activeType === "List") {
      setLists((currentLists) => {
        const oldIndex = currentLists.findIndex((l) => l._id === activeId);
        const newIndex = currentLists.findIndex((l) => l._id === overId);
        if (oldIndex === -1 || newIndex === -1) return currentLists;

        const newLists = arrayMove(currentLists, oldIndex, newIndex);
        const listsToUpdate = newLists.map((list, index) => ({
          _id: list._id,
          order: index + 1,
        }));

        reorderListsMutation.mutate(listsToUpdate);
        return newLists;
      });
    }

    // --- XỬ LÝ KÉO THẢ TASK ---
    if (activeType === "Task") {
      setTasks((currentTasks) => {
        const activeTask = currentTasks.find((t) => t._id === activeId);
        if (!activeTask) return currentTasks;

        let overListId: string | undefined;
        const overType = over.data.current?.type;
        if (overType === "List") {
          overListId = over.id as string;
        } else if (overType === "Task") {
          overListId = over.data.current?.task?.listId;
        }
        if (!overListId) return currentTasks;

        const activeListId = activeTask.listId;
        let newTasks = [...currentTasks];
        const activeIndex = newTasks.findIndex((t) => t._id === activeId);

        if (activeListId === overListId) {
          const overIndex = newTasks.findIndex((t) => t._id === overId);
          if (overIndex === -1) return currentTasks;
          newTasks = arrayMove(newTasks, activeIndex, overIndex);
        } else {
          newTasks[activeIndex] = {
            ...newTasks[activeIndex],
            listId: overListId,
          };
          const overIndex =
            overType === "Task"
              ? newTasks.findIndex((t) => t._id === overId)
              : newTasks.length - 1;
          newTasks = arrayMove(newTasks, activeIndex, overIndex);
        }

        const affectedListIds = new Set([activeListId, overListId]);
        type TaskUpdatePayload = { _id: string; order: number; listId: string };
        const tasksToUpdate: TaskUpdatePayload[] = [];

        affectedListIds.forEach((listId) => {
          const tasksInList = newTasks.filter((task) => task.listId === listId);
          tasksInList.forEach((task, index) => {
            const newOrder = index + 1;
            const originalTask = fetchedTasks?.find((t) => t._id === task._id);
            const taskInNewTasks = newTasks.find((t) => t._id === task._id);

            if (
              taskInNewTasks &&
              (taskInNewTasks.order !== newOrder ||
                taskInNewTasks.listId !== originalTask?.listId)
            ) {
              taskInNewTasks.order = newOrder;
              tasksToUpdate.push({
                _id: task._id,
                order: newOrder,
                listId: task.listId,
              });
            }
          });
        });

        const movedTask = tasksToUpdate.find((t) => t._id === activeId);
        if (!movedTask && activeListId !== overListId) {
          tasksToUpdate.push({
            _id: activeTask._id,
            order: activeTask.order,
            listId: overListId,
          });
        }

        if (tasksToUpdate.length > 0) {
          reorderTasksMutation.mutate(tasksToUpdate);
        }
        return newTasks;
      });
    }
  };

  // Nhóm các tasks vào các cột
  const tasksByList = useMemo(() => {
    const groupedTasks = new Map<string, Task[]>();
    if (!tasks) return groupedTasks;

    for (const task of tasks) {
      if (!groupedTasks.has(task.listId)) {
        groupedTasks.set(task.listId, []);
      }
      groupedTasks.get(task.listId)!.push(task);
    }

    for (const listTasks of groupedTasks.values()) {
      listTasks.sort((a, b) => a.order - b.order);
    }

    return groupedTasks;
  }, [tasks]);

  // Xử lý trạng thái Loading
  if (isLoadingBoard || isLoadingLists || isLoadingTasks || isLoadingMembers) {
    return <BoardDetailLoading />;
  }

  if (!boardId) {
    return <div className="p-8">Board ID không hợp lệ.</div>;
  }

  // Giao diện chính
  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
      collisionDetection={closestCorners}
    >
      <div
        className="p-8 h-full flex flex-col bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1519681393784-d120267933ba?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1740&q=80')",
        }}
      >
        {/* Header của Board */}
        <div className="flex items-center justify-between mb-6 flex-shrink-0">
          <h1 className="text-3xl font-bold text-white p-2 rounded-lg bg-black/20 backdrop-blur-sm">
            {board?.name}
          </h1>

          <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
            <DialogTrigger asChild>
              <Button>Mời thành viên</Button>
            </DialogTrigger>
            {/* --- SỬA ĐỔI Ở ĐÂY --- */}
            <DialogContent className="sm:max-w-[425px] bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm">
              <DialogHeader>
                <DialogTitle>Mời thành viên vào board</DialogTitle>
              </DialogHeader>
              <InviteMemberForm
                boardId={boardId}
                onSuccess={() => setIsInviteOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Vùng chứa các cột (list) */}
        <div className="flex items-start gap-4 flex-grow overflow-x-auto pb-4">
          <SortableContext
            items={lists.map((l) => l._id)}
            strategy={horizontalListSortingStrategy}
          >
            {lists.map((list) => (
              <ListComponent
                key={list._id}
                list={list}
                tasks={tasksByList.get(list._id) || []}
                boardId={boardId}
                onTaskClick={setSelectedTaskId}
                members={members || []}
              />
            ))}
          </SortableContext>

          {boardId && (
            <div className="w-72 flex-shrink-0">
              <CreateListForm boardId={boardId} />
            </div>
          )}
        </div>
      </div>

      {/* Modal chi tiết Task (render bên ngoài) */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          isOpen={!!selectedTaskId}
          onOpenChange={(isOpen) => {
            if (!isOpen) {
              setSelectedTaskId(null);
            }
          }}
        />
      )}
    </DndContext>
  );
}

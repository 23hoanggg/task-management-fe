import type { List, Task, Member } from "@/types";
import { TaskCard } from "../tasks/TaskCard";
import { CreateTaskForm } from "../tasks/CreateTaskForm";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { useState, useRef, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { CSS } from "@dnd-kit/utilities";
import { toast } from "sonner";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ListComponentProps {
  list: List;
  tasks: Task[];
  boardId: string;
  members: Member[];
  onTaskClick: (taskId: string) => void;
}

export function ListComponent({
  list,
  tasks,
  boardId,
  members,
  onTaskClick,
}: ListComponentProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [listName, setListName] = useState(list.name);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { setNodeRef: setDroppableRef } = useDroppable({
    id: list._id,
  });

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
  } = useSortable({
    id: list._id,
    data: {
      type: "List",
      list,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const setNodeRef = (node: HTMLElement | null) => {
    setDroppableRef(node);
    setSortableRef(node);
  };

  const deleteListMutation = useMutation({
    mutationFn: () => apiClient.delete(`/boards/${boardId}/lists/${list._id}`),
    onSuccess: () => {
      toast.success(`Đã xóa cột "${list.name}"`);
      queryClient.invalidateQueries({ queryKey: ["lists", boardId] });
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi xóa cột.");
    },
  });

  const updateListMutation = useMutation({
    mutationFn: (newName: string) =>
      apiClient.patch(`/boards/${boardId}/lists/${list._id}`, {
        name: newName,
      }),
    onSuccess: () => {
      toast.success("Đã đổi tên cột!");
      queryClient.invalidateQueries({ queryKey: ["lists", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi đổi tên cột.");
    },
  });

  useEffect(() => {
    if (isEditingTitle) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditingTitle]);

  const handleTitleSubmit = () => {
    if (listName.trim() === "" || listName === list.name) {
      setIsEditingTitle(false);
      setListName(list.name);
      return;
    }
    updateListMutation.mutate(listName.trim());
    setIsEditingTitle(false);
  };

  return (
    <>
      {/* Div cha của Cột (List) */}
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        className="bg-black/20 dark:bg-black/30 backdrop-blur-sm p-2 rounded-lg w-72 flex-shrink-0"
      >
        {/* Tiêu đề cột và Menu Dropdown */}
        <div className="flex justify-between items-center p-2">
          {!isEditingTitle ? (
            <h2
              className="font-bold cursor-pointer flex-1 break-words text-white"
              onClick={() => setIsEditingTitle(true)}
              {...listeners}
            >
              {list.name}
            </h2>
          ) : (
            <Input
              ref={inputRef}
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTitleSubmit();
                if (e.key === "Escape") {
                  setIsEditingTitle(false);
                  setListName(list.name);
                }
              }}
              className="font-bold"
            />
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 text-white"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setIsEditingTitle(true)}>
                Đổi tên cột
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-red-500"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                Xóa cột này
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Vùng chứa các Task (có thể kéo-thả) */}
        <SortableContext
          items={tasks.map((t) => t._id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 mt-2 min-h-[20px]">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onClick={() => onTaskClick(task._id)}
                boardId={boardId}
                members={members}
              />
            ))}
          </div>
        </SortableContext>

        {/* Form tạo Task mới */}
        <div className="mt-2">
          <CreateTaskForm listId={list._id} boardId={boardId} />
        </div>
      </div>

      {/* Hộp thoại xác nhận Xóa Cột */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa cột "{list.name}"?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này sẽ xóa vĩnh viễn cột này và tất cả các task bên
              trong. Bạn có chắc chắn không?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteListMutation.mutate()}>
              Xóa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import type { Task, Member } from "@/types";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { toast } from "sonner";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface TaskCardProps {
  task: Task;
  boardId: string;
  members: Member[];
  onClick: () => void;
}

export function TaskCard({ task, boardId, members, onClick }: TaskCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({
      id: task._id,
      data: {
        type: "Task",
        task,
      },
    });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const deleteTaskMutation = useMutation({
    mutationFn: () => apiClient.delete(`/tasks/${task._id}`),
    onSuccess: () => {
      toast.success(`Đã xóa task "${task.title}"`);
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi xóa task.");
    },
  });

  // Tìm thông tin người được gán task
  const assignee = useMemo(() => {
    return members.find((member) => member._id === task.assigneeId);
  }, [members, task.assigneeId]);

  // Lấy tên viết tắt
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        // --- SỬA ĐỔI Ở ĐÂY ---
        // Đổi sang nền mờ, bo tròn và có hiệu ứng hover
        className="cursor-pointer group bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm rounded-md shadow-sm hover:bg-white dark:hover:bg-slate-900"
      >
        <CardContent
          className="p-3 flex justify-between items-start"
          onClick={onClick}
        >
          <div>
            <p>{task.title}</p>
            {assignee && (
              <Avatar className="h-6 w-6 mt-2">
                <AvatarFallback className="text-xs">
                  {getInitials(assignee.fullName)}
                </AvatarFallback>
              </Avatar>
            )}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem
                className="text-red-500"
                onClick={() => setIsDeleteDialogOpen(true)}
              >
                Xóa Task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardContent>
      </Card>

      {/* Hộp thoại xác nhận xóa */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bạn có chắc chắn không?</AlertDialogTitle>
            <AlertDialogDescription>
              Hành động này không thể được hoàn tác. Task sẽ bị xóa vĩnh viễn.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteTaskMutation.mutate()}>
              Tiếp tục
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

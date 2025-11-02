import { Card, CardContent } from "@/components/ui/card";
import type { Task } from "@/types";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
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

interface TaskCardProps {
  task: Task;
  boardId: string;
  onClick: () => void;
}

export function TaskCard({ task, boardId, onClick }: TaskCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const queryClient = useQueryClient();

  const {
    attributes, // <-- Biến này sẽ được sử dụng
    listeners, // <-- Biến này sẽ được sử dụng
    setNodeRef,
    transform,
    transition,
  } = useSortable({
    id: task._id,
    data: { type: "Task", task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const deleteTaskMutation = useMutation({
    mutationFn: () => apiClient.delete(`/tasks/${task._id}`),
    onSuccess: () => {
      toast.success(`Đã xóa task "${task.title}"`); // <-- THÊM TOAST
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi xóa task."); // <-- THÊM TOAST
    },
  });

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        // --- THÊM LẠI CÁC THUỘC TÍNH BỊ THIẾU Ở ĐÂY ---
        {...attributes}
        {...listeners}
        className="cursor-pointer group"
      >
        <CardContent
          className="p-3 flex justify-between items-start"
          onClick={onClick} // Sự kiện click chính để mở modal
        >
          <p>{task.title}</p>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                // Ngăn sự kiện click của nút này kích hoạt sự kiện click của CardContent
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

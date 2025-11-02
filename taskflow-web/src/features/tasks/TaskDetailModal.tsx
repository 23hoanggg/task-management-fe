import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import type { Task } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Schema validation cho form cập nhật
const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});
type FormValues = z.infer<typeof updateTaskSchema>;

// Hàm fetch chi tiết task
const fetchTaskDetails = async (taskId: string): Promise<Task> => {
  const response = await apiClient.get(`/tasks/${taskId}`);
  return response.data.data;
};

interface TaskDetailModalProps {
  taskId: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function TaskDetailModal({
  taskId,
  isOpen,
  onOpenChange,
}: TaskDetailModalProps) {
  const queryClient = useQueryClient();

  const {
    data: task,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["task", taskId],
    queryFn: () => fetchTaskDetails(taskId),
    enabled: !!taskId,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(updateTaskSchema),
  });

  // Đồng bộ dữ liệu từ API vào form khi có
  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title,
        description: task.description || "",
      });
    }
  }, [task, form]);

  const updateTaskMutation = useMutation({
    mutationFn: (data: FormValues) => apiClient.patch(`/tasks/${taskId}`, data),
    onSuccess: (updatedTaskData) => {
      // Làm mới lại dữ liệu của chính task này
      queryClient.setQueryData(["task", taskId], updatedTaskData.data.data);
      // Làm mới lại toàn bộ danh sách task trên board để card bên ngoài cũng được cập nhật
      const boardId = updatedTaskData.data.data.boardId;
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
      // Tùy chọn: Đóng modal sau khi cập nhật thành công
      // onOpenChange(false);
    },
  });

  const onSubmit = (data: FormValues) => {
    updateTaskMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {isLoading ? (
          <p>Đang tải...</p>
        ) : isError ? (
          <p>Lỗi khi tải thông tin task.</p>
        ) : task ? (
          <>
            <DialogHeader>
              {/* Tiêu đề giờ là một phần của form */}
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          className="text-2xl font-bold border-none shadow-none focus-visible:ring-0 p-0"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mô tả</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Thêm mô tả chi tiết..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end">
                  <Button type="submit" disabled={updateTaskMutation.isPending}>
                    {updateTaskMutation.isPending
                      ? "Đang lưu..."
                      : "Lưu thay đổi"}
                  </Button>
                </div>
              </form>
            </Form>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

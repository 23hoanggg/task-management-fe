import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Task } from "@/types";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// --- 1. ĐỊNH NGHĨA TYPE CHO MEMBER ---
interface Member {
  _id: string;
  fullName: string;
}

// --- 2. TẠO MỘT SCHEMA DUY NHẤT ---
const updateTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  assigneeId: z.string().optional().nullable(),
});
type FormValues = z.infer<typeof updateTaskSchema>;

// --- 3. CÁC HÀM FETCH ---
const fetchTaskDetails = async (taskId: string): Promise<Task> => {
  const response = await apiClient.get(`/tasks/${taskId}`);
  return response.data.data;
};

const fetchBoardMembers = async (boardId: string): Promise<Member[]> => {
  const response = await apiClient.get(`/boards/${boardId}/members`);
  return response.data.data;
};

// --- 4. COMPONENT ---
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

  const { data: members } = useQuery({
    queryKey: ["members", task?.boardId],
    queryFn: () => fetchBoardMembers(task!.boardId),
    enabled: !!task,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(updateTaskSchema),
  });

  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title,
        description: task.description || "",
        assigneeId: task.assigneeId || null,
      });
    }
  }, [task, form]);

  const updateTaskMutation = useMutation({
    mutationFn: (data: FormValues) => apiClient.patch(`/tasks/${taskId}`, data),
    onSuccess: (updatedTaskData) => {
      toast.success("Cập nhật task thành công!");
      queryClient.setQueryData(["task", taskId], updatedTaskData.data.data);
      const boardId = updatedTaskData.data.data.boardId;
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
    },
    onError: () => {
      toast.error("Lỗi khi cập nhật task.");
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
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                {/* --- SỬA LỖI 3 Ở ĐÂY --- */}
                <DialogHeader>
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          {/* Input sẽ là tiêu đề trực quan */}
                          <Input
                            {...field}
                            className="text-2xl font-bold border-none shadow-none focus-visible:ring-0 p-0"
                          />
                        </FormControl>
                        {/* DialogTitle ẩn để đảm bảo accessibility */}
                        <DialogTitle className="sr-only">
                          {field.value}
                        </DialogTitle>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogDescription className="sr-only">
                    Chỉnh sửa chi tiết công việc.
                  </DialogDescription>
                </DialogHeader>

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

                <FormField
                  control={form.control}
                  name="assigneeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gán cho</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || undefined}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn người thực hiện" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="null">
                            Bỏ gán (Không ai)
                          </SelectItem>
                          {members?.map((member) => (
                            <SelectItem key={member._id} value={member._id}>
                              {member.fullName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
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

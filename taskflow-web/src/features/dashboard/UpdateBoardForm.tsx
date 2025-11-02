// src/features/dashboard/UpdateBoardForm.tsx

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import type { Board } from "@/types";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Schema validation
const formSchema = z.object({
  name: z.string().min(1, { message: "Tên board không được để trống" }),
});
type FormValues = z.infer<typeof formSchema>;

interface UpdateBoardFormProps {
  board: Board;
  onSuccess: () => void;
}

export function UpdateBoardForm({ board, onSuccess }: UpdateBoardFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: board.name }, // Điền tên cũ vào form
  });

  const updateBoardMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiClient.patch(`/boards/${board._id}`, data),
    onSuccess: () => {
      toast.success("Cập nhật board thành công!");
      queryClient.invalidateQueries({ queryKey: ["boards"] });
      onSuccess(); // Đóng dialog
    },
    onError: () => {
      toast.error("Lỗi khi cập nhật board.");
    },
  });

  const onSubmit = (data: FormValues) => {
    updateBoardMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên board mới</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={updateBoardMutation.isPending}>
          {updateBoardMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </form>
    </Form>
  );
}

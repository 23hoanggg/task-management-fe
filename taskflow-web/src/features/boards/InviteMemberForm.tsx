import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { toast } from "sonner";
import { AxiosError } from "axios"; // <-- 1. IMPORT KIỂU DỮ LIỆU LỖI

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
  email: z.string().email({ message: "Email không hợp lệ" }),
});
type FormValues = z.infer<typeof formSchema>;

interface InviteMemberFormProps {
  boardId: string;
  onSuccess: () => void;
}

export function InviteMemberForm({
  boardId,
  onSuccess,
}: InviteMemberFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "" },
  });

  const inviteMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiClient.post(`/boards/${boardId}/members`, data),
    onSuccess: () => {
      toast.success("Mời thành viên thành công!");
      // Làm mới lại danh sách thành viên (quan trọng cho bước gán task)
      queryClient.invalidateQueries({ queryKey: ["members", boardId] });
      onSuccess(); // Đóng dialog
    },
    // --- 2. SỬA LỖI Ở ĐÂY: Thay `any` bằng `AxiosError` ---
    onError: (error: AxiosError) => {
      // Ép kiểu error.response.data để TypeScript hiểu
      const errorMessage =
        (error.response?.data as { message: string })?.message ||
        "Đã có lỗi xảy ra.";
      toast.error(errorMessage);
    },
  });

  const onSubmit = (data: FormValues) => {
    inviteMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email của thành viên</FormLabel>
              <FormControl>
                {/* --- SỬA ĐỔI Ở ĐÂY --- */}
                <Input
                  placeholder="example@gmail.com"
                  {...field}
                  className="bg-white/80 dark:bg-slate-800/80"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          disabled={inviteMutation.isPending}
          className="w-full"
        >
          {inviteMutation.isPending ? "Đang mời..." : "Mời"}
        </Button>
      </form>
    </Form>
  );
}

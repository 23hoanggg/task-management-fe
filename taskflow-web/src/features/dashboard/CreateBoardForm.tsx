// src/features/dashboard/CreateBoardForm.tsx

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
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

const formSchema = z.object({
  name: z.string().min(1, { message: "Tên board không được để trống" }),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateBoardForm({ onSuccess }: { onSuccess: () => void }) {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const createBoardMutation = useMutation({
    mutationFn: (data: FormValues) => apiClient.post("/boards", data),
    onSuccess: () => {
      // THAY THẾ CONSOLE.LOG
      toast.success("Tạo board thành công!");
      queryClient.invalidateQueries({ queryKey: ["boards"] });
      onSuccess();
    },
    onError: (error) => {
      // THAY THẾ CONSOLE.ERROR
      toast.error("Đã có lỗi xảy ra khi tạo board.");
      console.error("Lỗi khi tạo board:", error);
    },
  });

  const onSubmit = (data: FormValues) => {
    createBoardMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tên board</FormLabel>
              <FormControl>
                <Input placeholder="Ví dụ: Dự án Marketing Q4" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={createBoardMutation.isPending}>
          {createBoardMutation.isPending ? "Đang tạo..." : "Tạo Board"}
        </Button>
      </form>
    </Form>
  );
}

// src/features/lists/CreateListForm.tsx

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

const formSchema = z.object({
  name: z.string().min(1, { message: "Tên cột không được để trống" }),
});

type FormValues = z.infer<typeof formSchema>;

export function CreateListForm({ boardId }: { boardId: string }) {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "" },
  });

  const createListMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiClient.post(`/boards/${boardId}/lists`, data),
    onSuccess: () => {
      // Tự động refresh lại danh sách list của board này
      queryClient.invalidateQueries({ queryKey: ["lists", boardId] });
      form.reset();
    },
  });

  const onSubmit = (data: FormValues) => {
    createListMutation.mutate(data);
  };

  return (
    <Form {...form}>
      {/* --- SỬA ĐỔI Ở ĐÂY --- */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        // Thêm style nền mờ, bo tròn
        className="space-y-2 p-2 bg-black/20 dark:bg-black/30 backdrop-blur-sm rounded-lg"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="Nhập tên cột..."
                  {...field}
                  className="text-sm bg-white/90 dark:bg-slate-900/90 focus-visible:ring-blue-500 focus-visible:ring-offset-0"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          size="sm"
          className="w-full"
          disabled={createListMutation.isPending}
        >
          {createListMutation.isPending ? "Đang thêm..." : "Thêm cột mới"}
        </Button>
      </form>
    </Form>
  );
}

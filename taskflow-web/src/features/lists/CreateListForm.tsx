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
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-2 p-2 bg-gray-200 dark:bg-slate-700 rounded-lg"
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
                  className="text-sm"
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

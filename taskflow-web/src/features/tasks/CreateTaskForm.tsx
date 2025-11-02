// src/features/tasks/CreateTaskForm.tsx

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
  title: z.string().min(1, { message: "Task title is required" }),
});

type FormValues = z.infer<typeof formSchema>;

interface CreateTaskFormProps {
  listId: string;
  boardId: string;
}

export function CreateTaskForm({ listId, boardId }: CreateTaskFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "" },
  });

  const createTaskMutation = useMutation({
    mutationFn: (data: FormValues) =>
      apiClient.post(`/boards/${boardId}/lists/${listId}/tasks`, data),
    onSuccess: () => {
      console.log("Tạo task thành công!");
      // Tự động refresh lại danh sách task của board này
      queryClient.invalidateQueries({ queryKey: ["tasks", boardId] });
      // Reset lại ô input sau khi tạo
      form.reset();
    },
  });

  const onSubmit = (data: FormValues) => {
    createTaskMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="+ Add a card"
                  {...field}
                  className="text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="text-xs text-red-500 p-2">Debug: Form should be here</p>
        <Button
          type="submit"
          size="sm"
          className="w-full"
          disabled={createTaskMutation.isPending}
        >
          {createTaskMutation.isPending ? "Adding..." : "Add card"}
        </Button>
      </form>
    </Form>
  );
}

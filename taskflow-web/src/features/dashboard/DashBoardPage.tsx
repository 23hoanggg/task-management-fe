import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import type { Board } from "@/types"; // Import type
// import { Card, CardHeader, CardTitle } from "@/components/ui/card"; // Không cần nữa
// import { Link } from "react-router-dom"; // Không cần nữa
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateBoardForm } from "./CreateBoardForm";
import { BoardCard } from "./BoardCard"; // <-- 1. IMPORT COMPONENT MỚI

const fetchBoards = async (): Promise<Board[]> => {
  const response = await apiClient.get("/boards");
  return response.data.data;
};

export function DashboardPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const {
    data: boards,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["boards"],
    queryFn: fetchBoards,
  });

  if (isLoading) {
    return <div className="p-8">Đang tải danh sách board...</div>;
  }

  if (isError) {
    return (
      <div className="p-8 text-red-500">Có lỗi xảy ra khi tải dữ liệu.</div>
    );
  }

  return (
    // --- SỬA ĐỔI Ở ĐÂY ---
    <div className="p-8 bg-gray-50 dark:bg-gray-950 min-h-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Các board của bạn</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>Tạo board mới</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Tạo board mới</DialogTitle>
            </DialogHeader>
            <CreateBoardForm onSuccess={() => setIsDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {boards && boards.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {boards.map((board) => (
            <BoardCard key={board._id} board={board} />
          ))}
        </div>
      ) : (
        <p>Bạn chưa có board nào. Hãy tạo một board mới!</p>
      )}
    </div>
  );
}

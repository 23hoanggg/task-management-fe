// src/types/index.ts

// Dòng này đảm bảo file được coi là một module
export {};

declare global {
  // Thêm dòng comment này để tắt cảnh báo của ESLint cho dòng tiếp theo
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    export interface Request {
      user?: {
        userId: string;
        role: string;
      };
    }
  }
}
// Các interface cho model dữ liệu
export interface Board {
  _id: string;
  name: string;
}

export interface List {
  _id: string;
  name: string;
  order: number;
}

export interface Task {
  _id: string;
  title: string;
  listId: string;
  order: number;
  description?: string;
  boardId: string; // <-- THÊM DÒNG NÀY
  assigneeId?: string; // <-- THÊM DÒNG NÀY
}

// --- THÊM INTERFACE NÀY VÀO ---
export interface Member {
  _id: string;
  fullName: string;
}

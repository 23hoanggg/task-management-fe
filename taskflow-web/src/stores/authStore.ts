// src/stores/authStore.ts
import { create } from "zustand";

// BƯỚC 1: ĐỊNH NGHĨA MỘT INTERFACE CHO USER
// Dựa trên dữ liệu mà backend API trả về
interface User {
  _id: string;
  fullName: string;
  email: string;
  // Thêm các trường khác nếu cần, ví dụ: role, createdAt...
}

// BƯỚC 2: CẬP NHẬT LẠI AUTHSTATE ĐỂ SỬ DỤNG USER TYPE
interface AuthState {
  accessToken: string | null;
  user: User | null; // <-- Dùng User type
  setAuth: (token: string, userData: User) => void; // <-- Thay `any` bằng `User`
  logout: () => void;
}

// Tạo store (phần này giữ nguyên)
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setAuth: (token, userData) => set({ accessToken: token, user: userData }),
  logout: () => set({ accessToken: null, user: null }),
}));

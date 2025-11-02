// src/features/auth/ProtectedRoute.tsx
import { useAuthStore } from "@/stores/authStore";
import { Navigate } from "react-router-dom";
import React from "react"; // Import React để dùng React.ReactNode

// 1. Khai báo rằng component này nhận vào một prop tên là `children`
export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { accessToken } = useAuthStore();

  // 2. Nếu có token (đã đăng nhập), thì hiển thị `children`
  if (accessToken) {
    return children;
  }

  // Nếu không, chuyển hướng về trang đăng nhập
  return <Navigate to="/login" />;
};

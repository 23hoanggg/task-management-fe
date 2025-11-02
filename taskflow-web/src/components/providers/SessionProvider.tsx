import { useAuthStore } from "@/stores/authStore";
import apiClient from "@/lib/axios";
import { useState, useEffect } from "react";
import React from "react";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        // BƯỚC 1: Gọi /refresh để lấy accessToken mới.
        const refreshResponse = await apiClient.post("/auth/refresh");
        const { accessToken } = refreshResponse.data.data;

        if (!accessToken) {
          throw new Error("Không nhận được Access Token");
        }

        // BƯỚC 2: Dùng accessToken mới để gọi /me và lấy thông tin user.
        // Chúng ta truyền header vào trực tiếp để đảm bảo token mới nhất được sử dụng.
        const meResponse = await apiClient.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const user = meResponse.data.data;

        // BƯỚC 3: Cập nhật store một lần duy nhất với đầy đủ thông tin.
        if (accessToken && user) {
          setAuth(accessToken, user);
        } else {
          logout();
        }
      } catch (error) {
        logout();
        console.error("Không thể khôi phục phiên làm việc:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (!useAuthStore.getState().accessToken) {
      restoreSession();
    } else {
      setIsLoading(false);
    }
  }, [setAuth, logout]);

  if (isLoading) {
    return <div>Đang tải phiên làm việc...</div>;
  }

  return <>{children}</>;
}

// src/lib/axios.ts
import { useAuthStore } from "@/stores/authStore";
import axios, { AxiosError } from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:8080/api/v1",
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    const authStore = useAuthStore.getState();

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      originalRequest.url !== "/auth/refresh"
    ) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await apiClient.post("/auth/refresh");
        const newAccessToken = refreshResponse.data.data.accessToken;

        authStore.setAuth(newAccessToken, authStore.user!);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        authStore.logout();
        // XÓA LỆNH `window.location.href` Ở ĐÂY
        return Promise.reject(refreshError);
      }
    }

    // Nếu lỗi là từ /auth/refresh hoặc các lỗi 401 khác không thể xử lý
    if (error.response?.status === 401) {
      authStore.logout();
      // XÓA LỆNH `window.location.href` Ở ĐÂY
    }

    return Promise.reject(error);
  }
);

export default apiClient;

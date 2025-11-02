// src/features/auth/LoginPage.tsx

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// --- CÁC IMPORT MỚI ---
import { useMutation } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { useAuthStore } from "@/stores/authStore";
import { useNavigate } from "react-router-dom";

const loginSchema = z.object({
  email: z.string().email({ message: "Email không hợp lệ" }),
  password: z.string().min(1, { message: "Mật khẩu không được để trống" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  // Lấy hàm setAuth từ global store
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  // --- 1. THIẾT LẬP `useMutation` ĐỂ GỌI API ---
  const loginMutation = useMutation({
    mutationFn: (data: LoginFormValues) => {
      return apiClient.post("/auth/login", data);
    },
    onSuccess: (response) => {
      // 2. XỬ LÝ KHI THÀNH CÔNG
      console.log("Đăng nhập thành công!", response.data);

      // Lấy token và user data từ response
      const accessToken = response.data.data.accessToken;
      const user = response.data.data.user;

      // Lưu vào global store
      setAuth(accessToken, user);
      navigate("/");

      // Ở bước sau, chúng ta sẽ chuyển hướng người dùng đến trang dashboard
    },
    onError: (error) => {
      // 3. XỬ LÝ KHI THẤT BẠI
      console.error("Đăng nhập thất bại:", error);
      // Ở đây, bạn có thể hiển thị một thông báo lỗi cho người dùng
    },
  });

  // 4. GỌI MUTATION KHI SUBMIT
  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-950">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="mx-auto max-w-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Đăng nhập</CardTitle>
            <CardDescription>
              Nhập email của bạn để đăng nhập vào tài khoản
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email.message}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Mật khẩu</Label>
                <Input
                  id="password"
                  type="password"
                  {...register("password")}
                />
                {errors.password && (
                  <p className="text-sm text-red-500">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Hiển thị thông báo lỗi từ API */}
              {loginMutation.isError && (
                <p className="text-sm text-red-500">
                  Email hoặc mật khẩu không chính xác.
                </p>
              )}

              {/* 5. VÔ HIỆU HÓA NÚT BẤM KHI ĐANG TẢI */}
              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Đang đăng nhập..." : "Đăng nhập"}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Chưa có tài khoản?{" "}
              <a href="register" className="underline">
                Đăng ký
              </a>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

// src/features/auth/RegisterPage.tsx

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
import { useMutation } from "@tanstack/react-query";
import apiClient from "@/lib/axios";
import { Link, useNavigate } from "react-router-dom";

// 1. Tạo schema validation cho form đăng ký
const registerSchema = z.object({
  fullName: z.string().min(1, { message: "Họ tên không được để trống" }),
  email: z.string().email({ message: "Email không hợp lệ" }),
  password: z.string().min(6, { message: "Mật khẩu phải có ít nhất 6 ký tự" }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  // 2. Thiết lập `useMutation` để gọi API đăng ký
  const registerMutation = useMutation({
    mutationFn: (data: RegisterFormValues) => {
      return apiClient.post("/auth/register", data);
    },
    onSuccess: () => {
      console.log("Đăng ký thành công!");
      // Chuyển hướng người dùng đến trang đăng nhập sau khi đăng ký thành công
      navigate("/login");
    },
    onError: (error) => {
      console.error("Đăng ký thất bại:", error);
      // Bạn có thể thêm logic để hiển thị lỗi cụ thể, ví dụ: "Email đã tồn tại"
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-950">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="mx-auto max-w-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Đăng ký</CardTitle>
            <CardDescription>
              Nhập thông tin của bạn để tạo tài khoản
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Họ và tên</Label>
                <Input
                  id="fullName"
                  placeholder="Nguyen Van A"
                  {...register("fullName")}
                />
                {errors.fullName && (
                  <p className="text-sm text-red-500">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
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

              {registerMutation.isError && (
                <p className="text-sm text-red-500">
                  Đã có lỗi xảy ra. Có thể email đã được sử dụng.
                </p>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "Đang tạo..." : "Tạo tài khoản"}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Đã có tài khoản?{" "}
              <Link to="/login" className="underline">
                Đăng nhập
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

// src/App.tsx
import { Toaster } from "sonner";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { DashboardPage } from "./features/dashboard/DashBoardPage";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { BoardDetailPage } from "./features/boards/BoardDetailPage";

// Định nghĩa các route cho ứng dụng
const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        {" "}
        {/* <-- BỌC LẠI */}
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/boards/:boardId", // :boardId là một tham số động
    element: (
      <ProtectedRoute>
        <BoardDetailPage />
      </ProtectedRoute>
    ),
  },
]);

function App() {
  return (
    <>
      <RouterProvider router={router} />
      {/* --- 2. ĐẢM BẢO BẠN ĐÃ THÊM DÒNG NÀY --- */}
      <Toaster richColors position="top-right" />
    </>
  );
}

export default App;

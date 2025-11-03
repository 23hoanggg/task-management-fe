// src/App.tsx
import { Toaster } from "sonner";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { LoginPage } from "./features/auth/LoginPage";
import { RegisterPage } from "./features/auth/RegisterPage";
import { DashboardPage } from "./features/dashboard/DashBoardPage";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { BoardDetailPage } from "./features/boards/BoardDetailPage";
import { MainLayout } from "./components/layout/MainLayout"; // <-- 1. IMPORT

const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  // --- 2. CẤU TRÚC LẠI ROUTE ĐƯỢC BẢO VỆ ---
  {
    element: (
      <ProtectedRoute>
        <MainLayout /> {/* Layout này sẽ bọc tất cả các trang con */}
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/",
        element: <DashboardPage />,
      },
      {
        path: "/boards/:boardId",
        element: <BoardDetailPage />,
      },
    ],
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

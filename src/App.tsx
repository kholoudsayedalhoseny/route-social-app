import { lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import { GuestLayout, ProtectedLayout } from "@/components/layout/Layouts";

const LoginPage = lazy(() => import("@/pages/Login"));
const RegisterPage = lazy(() => import("@/pages/Register"));
const HomePage = lazy(() => import("@/pages/Home"));
const PostDetailsPage = lazy(() => import("@/pages/PostDetails"));
const ProfilePage = lazy(() => import("@/pages/Profile"));
const ChangePasswordPage = lazy(() => import("@/pages/ChangePassword"));
const NotFoundPage = lazy(() => import("@/pages/NotFound"));

const router = createBrowserRouter([
  {
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "posts/:postId", element: <PostDetailsPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "settings/password", element: <ChangePasswordPage /> },
    ],
  },
  {
    element: <GuestLayout />,
    children: [
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
]);

export default function App() {
  return <RouterProvider router={router} />;
}

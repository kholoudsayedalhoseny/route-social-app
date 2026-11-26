import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import { changePasswordSchema, type ChangePasswordValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { getErrorMessage } from "@/lib/utils";

export default function ChangePasswordPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({ resolver: zodResolver(changePasswordSchema), mode: "onTouched" });

  const changePassword = useMutation({
    mutationFn: authService.changePassword,
    onSuccess: ({ token }) => {
      reset();
      if (token) {
        // The API rotates the token after a password change — keep the user signed in with the new one.
        login(token);
        toast.success("Password changed successfully");
        navigate("/profile");
      } else {
        toast.success("Password changed — please log in with your new password");
        logout();
        navigate("/login", { replace: true });
      }
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't change your password")),
  });

  return (
    <div className="mx-auto max-w-lg space-y-5">
      <title>Change password · Linkup</title>
      <Link to="/profile" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300">
        <ArrowLeft className="size-4" /> Back to profile
      </Link>

      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15">
            <ShieldCheck className="size-6" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold">Change password</h1>
            <p className="text-sm text-slate-500">Use a strong password you don't use anywhere else.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit((values) => changePassword.mutate(values))} className="space-y-4" noValidate>
          <TextField label="Current password" type="password" autoComplete="current-password" icon={<Lock className="size-4" />} error={errors.password?.message} {...register("password")} />
          <TextField label="New password" type="password" autoComplete="new-password" icon={<KeyRound className="size-4" />} error={errors.newPassword?.message} {...register("newPassword")} />
          <TextField label="Confirm new password" type="password" autoComplete="new-password" icon={<KeyRound className="size-4" />} error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          <Button type="submit" size="lg" className="w-full" isLoading={changePassword.isPending}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}

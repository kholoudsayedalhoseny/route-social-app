import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import { AtSign, Lock, Mail, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import { registerSchema, type RegisterValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { getErrorMessage } from "@/lib/utils";

const today = new Date().toISOString().split("T")[0];

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema), mode: "onTouched" });

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: ({ token }) => {
      if (token) {
        login(token);
        toast.success("Account created — welcome to Linkup 🎉");
        navigate("/", { replace: true });
      } else {
        toast.success("Account created! Please log in.");
        navigate("/login", { replace: true });
      }
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't create your account")),
  });

  return (
    <div className="animate-fade-in">
      <title>Sign up · Linkup</title>
      <h1 className="text-3xl font-extrabold">Create your account</h1>
      <p className="mt-2 text-sm text-slate-500">It only takes a minute.</p>

      <form onSubmit={handleSubmit((values) => registerMutation.mutate(values))} className="mt-8 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Full name" autoComplete="name" placeholder="Ahmed Ali" icon={<UserRound className="size-4" />} error={errors.name?.message} {...register("name")} />
          <TextField label="Username" autoComplete="username" placeholder="ahmed_ali" icon={<AtSign className="size-4" />} error={errors.username?.message} {...register("username")} />
        </div>
        <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" icon={<Mail className="size-4" />} error={errors.email?.message} {...register("email")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Date of birth" type="date" max={today} error={errors.dateOfBirth?.message} {...register("dateOfBirth")} />
          <SelectField
            label="Gender"
            placeholder="Select…"
            options={[
              { value: "male", label: "Male" },
              { value: "female", label: "Female" },
            ]}
            error={errors.gender?.message}
            {...register("gender")}
          />
        </div>
        <TextField label="Password" type="password" autoComplete="new-password" placeholder="••••••••" icon={<Lock className="size-4" />} error={errors.password?.message} {...register("password")} />
        <TextField label="Confirm password" type="password" autoComplete="new-password" placeholder="••••••••" icon={<Lock className="size-4" />} error={errors.rePassword?.message} {...register("rePassword")} />

        <Button type="submit" size="lg" className="w-full" isLoading={registerMutation.isPending}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const PASSWORD_HINT = "At least 8 characters with uppercase, lowercase, a number and a symbol";

function ageFrom(dateString: string) {
  const birth = new Date(dateString);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").regex(EMAIL_REGEX, "Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Name must be at least 3 characters")
      .max(20, "Name must be at most 20 characters"),
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(20, "Username must be at most 20 characters")
      .regex(/^[a-z0-9_.]+$/, "Only lowercase letters, numbers, dots and underscores"),
    email: z.string().trim().min(1, "Email is required").regex(EMAIL_REGEX, "Enter a valid email"),
    dateOfBirth: z
      .string()
      .min(1, "Date of birth is required")
      .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date")
      .refine((value) => new Date(value) <= new Date(), "Date of birth can't be in the future")
      .refine((value) => ageFrom(value) >= 18, "You must be at least 18 years old"),
    gender: z.enum(["male", "female"], { error: "Please select your gender" }),
    password: z.string().regex(PASSWORD_REGEX, PASSWORD_HINT),
    rePassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((values) => values.password === values.rePassword, {
    message: "Passwords don't match",
    path: ["rePassword"],
  });

export const changePasswordSchema = z
  .object({
    password: z.string().min(1, "Current password is required"),
    newPassword: z.string().regex(PASSWORD_REGEX, PASSWORD_HINT),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })
  .refine((values) => values.newPassword !== values.password, {
    message: "New password must be different from the current one",
    path: ["newPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

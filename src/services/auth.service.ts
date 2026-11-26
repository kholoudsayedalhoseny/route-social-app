import { api } from "@/lib/api";
import type { ApiResponse, User } from "@/types";
import type { ChangePasswordValues, LoginValues, RegisterValues } from "@/schemas/auth.schema";

interface AuthPayload {
  token?: string;
  user?: User;
}

/** Token may come back as `data.token` (new API) or `token` (older shape). */
function extractToken(body: Partial<ApiResponse<AuthPayload>> & { token?: string }) {
  return body?.data?.token ?? body?.token;
}

export const authService = {
  async register(values: RegisterValues) {
    const payload = {
      name: values.name.trim(),
      username: values.username.trim(),
      email: values.email.trim(),
      dateOfBirth: values.dateOfBirth,
      gender: values.gender,
      password: values.password,
      rePassword: values.rePassword,
    };
    const { data } = await api.post<ApiResponse<AuthPayload>>("/users/signup", payload);
    return { message: data.message, token: extractToken(data) };
  },

  async login(values: LoginValues) {
    const { data } = await api.post<ApiResponse<AuthPayload>>("/users/signin", values);
    const token = extractToken(data);
    if (!token) throw new Error("Login succeeded but no token was returned.");
    return { token, user: data.data?.user };
  },

  async getProfile() {
    const { data } = await api.get<ApiResponse<{ user: User }>>("/users/profile-data");
    return data.data.user;
  },

  async changePassword(values: ChangePasswordValues) {
    const { data } = await api.patch<ApiResponse<AuthPayload>>("/users/change-password", {
      password: values.password,
      newPassword: values.newPassword,
    });
    return { message: data.message, token: extractToken(data) };
  },

  async uploadPhoto(file: File) {
    const formData = new FormData();
    formData.append("photo", file);
    const { data } = await api.put<ApiResponse<unknown>>("/users/upload-photo", formData);
    return data;
  },
};

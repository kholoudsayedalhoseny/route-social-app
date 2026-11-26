import axios from "axios";

export const TOKEN_KEY = "linkup_token";
export const PROFILE_QUERY_KEY = ["profile"] as const;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "https://route-posts.routemisr.com";

export const api = axios.create({ baseURL: API_BASE_URL });

/** Fired when the server rejects the token, so AuthContext can log the user out. */
export const UNAUTHORIZED_EVENT = "linkup:unauthorized";

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    // The Route Posts API accepts the token in either header.
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.token = token;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error?.config?.url ?? "";
    const isAuthCall = url.includes("/users/signin") || url.includes("/users/signup") || url.includes("change-password");
    if (error?.response?.status === 401 && !isAuthCall) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  },
);

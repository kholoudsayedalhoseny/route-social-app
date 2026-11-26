import { api } from "@/lib/api";
import type { ApiResponse, Paginated, Post } from "@/types";

export const POSTS_PAGE_SIZE = 10;

export interface PostInput {
  body: string;
  image?: File | null;
  /** When editing: drop the existing image. */
  removeImage?: boolean;
}

function toFormData({ body, image, removeImage }: PostInput) {
  const formData = new FormData();
  formData.append("body", body.trim());
  if (image) formData.append("image", image);
  else if (removeImage) formData.append("removeImage", "true");
  return formData;
}

export const postsService = {
  async getAll(page = 1): Promise<Paginated<Post>> {
    const { data } = await api.get<ApiResponse<{ posts: Post[] }>>("/posts", {
      params: { page, limit: POSTS_PAGE_SIZE, sort: "-createdAt" },
    });
    return { items: data.data.posts ?? [], pagination: data.meta?.pagination };
  },

  async getUserPosts(userId: string, page = 1): Promise<Paginated<Post>> {
    const { data } = await api.get<ApiResponse<{ posts: Post[] }>>(`/users/${userId}/posts`, {
      params: { page, limit: POSTS_PAGE_SIZE },
    });
    return { items: data.data.posts ?? [], pagination: data.meta?.pagination };
  },

  async getById(postId: string) {
    const { data } = await api.get<ApiResponse<{ post: Post }>>(`/posts/${postId}`);
    return data.data.post;
  },

  async create(input: PostInput) {
    const { data } = await api.post<ApiResponse<{ post: Post }>>("/posts", toFormData(input));
    return data;
  },

  async update(postId: string, input: PostInput) {
    const { data } = await api.put<ApiResponse<{ post: Post }>>(`/posts/${postId}`, toFormData(input));
    return data;
  },

  async remove(postId: string) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/posts/${postId}`);
    return data;
  },

  async toggleLike(postId: string) {
    const { data } = await api.put<ApiResponse<unknown>>(`/posts/${postId}/like`);
    return data;
  },
};

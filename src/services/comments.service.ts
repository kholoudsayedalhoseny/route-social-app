import { api } from "@/lib/api";
import type { ApiResponse, Comment, Paginated } from "@/types";

export const COMMENTS_PAGE_SIZE = 10;

export interface CommentInput {
  content: string;
  image?: File | null;
}

function toFormData({ content, image }: CommentInput) {
  const formData = new FormData();
  formData.append("content", content.trim());
  if (image) formData.append("image", image);
  return formData;
}

export const commentsService = {
  async getByPost(postId: string, page = 1): Promise<Paginated<Comment>> {
    const { data } = await api.get<ApiResponse<{ comments: Comment[] }>>(`/posts/${postId}/comments`, {
      params: { page, limit: COMMENTS_PAGE_SIZE },
    });
    return { items: data.data.comments ?? [], pagination: data.meta?.pagination };
  },

  async create(postId: string, input: CommentInput) {
    const { data } = await api.post<ApiResponse<{ comment: Comment }>>(`/posts/${postId}/comments`, toFormData(input));
    return data;
  },

  async update(postId: string, commentId: string, input: CommentInput) {
    const { data } = await api.put<ApiResponse<{ comment: Comment }>>(
      `/posts/${postId}/comments/${commentId}`,
      toFormData(input),
    );
    return data;
  },

  async remove(postId: string, commentId: string) {
    const { data } = await api.delete<ApiResponse<unknown>>(`/posts/${postId}/comments/${commentId}`);
    return data;
  },
};

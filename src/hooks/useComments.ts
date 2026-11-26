import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { commentsService, type CommentInput } from "@/services/comments.service";
import { getErrorMessage } from "@/lib/utils";
import { postKeys } from "./usePosts";

export const commentKeys = {
  byPost: (postId: string) => ["comments", postId] as const,
};

export function useComments(postId?: string) {
  return useInfiniteQuery({
    queryKey: commentKeys.byPost(postId ?? ""),
    queryFn: ({ pageParam }) => commentsService.getByPost(postId!, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const pagination = lastPage.pagination;
      if (pagination) {
        if (pagination.nextPage) return pagination.nextPage;
        return pagination.currentPage < pagination.numberOfPages ? pagination.currentPage + 1 : undefined;
      }
      return lastPage.items.length > 0 ? allPages.length + 1 : undefined;
    },
    enabled: Boolean(postId),
    select: (data) => ({
      comments: data.pages.flatMap((page) => page.items),
      total: data.pages[0]?.pagination?.total,
    }),
  });
}

function useRefreshAfterComment(postId: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: commentKeys.byPost(postId) });
    // comment counts / top comment live on the post objects
    queryClient.invalidateQueries({ queryKey: postKeys.all });
  };
}

export function useCreateComment(postId: string) {
  const refresh = useRefreshAfterComment(postId);
  return useMutation({
    mutationFn: (input: CommentInput) => commentsService.create(postId, input),
    onSuccess: () => {
      toast.success("Comment added");
      refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't add the comment")),
  });
}

export function useUpdateComment(postId: string) {
  const refresh = useRefreshAfterComment(postId);
  return useMutation({
    mutationFn: ({ commentId, input }: { commentId: string; input: CommentInput }) =>
      commentsService.update(postId, commentId, input),
    onSuccess: () => {
      toast.success("Comment updated");
      refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't update the comment")),
  });
}

export function useDeleteComment(postId: string) {
  const refresh = useRefreshAfterComment(postId);
  return useMutation({
    mutationFn: (commentId: string) => commentsService.remove(postId, commentId),
    onSuccess: () => {
      toast.success("Comment deleted");
      refresh();
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't delete the comment")),
  });
}

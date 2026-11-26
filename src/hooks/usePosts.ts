import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { postsService, type PostInput } from "@/services/posts.service";
import { getErrorMessage, hasLiked, likeId } from "@/lib/utils";
import type { Paginated, Post } from "@/types";

export const postKeys = {
  all: ["posts"] as const,
  feed: () => [...postKeys.all, "feed"] as const,
  user: (userId: string) => [...postKeys.all, "user", userId] as const,
  detail: (postId: string) => [...postKeys.all, "detail", postId] as const,
};

function nextPageParam(lastPage: Paginated<Post>, allPages: Paginated<Post>[]) {
  const pagination = lastPage.pagination;
  if (pagination) {
    if (pagination.nextPage) return pagination.nextPage;
    return pagination.currentPage < pagination.numberOfPages ? pagination.currentPage + 1 : undefined;
  }
  return lastPage.items.length > 0 ? allPages.length + 1 : undefined;
}

export function useFeed() {
  return useInfiniteQuery({
    queryKey: postKeys.feed(),
    queryFn: ({ pageParam }) => postsService.getAll(pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function useUserPosts(userId?: string) {
  return useInfiniteQuery({
    queryKey: postKeys.user(userId ?? ""),
    queryFn: ({ pageParam }) => postsService.getUserPosts(userId!, pageParam),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
    enabled: Boolean(userId),
    select: (data) => data.pages.flatMap((page) => page.items),
  });
}

export function usePost(postId?: string) {
  return useQuery({
    queryKey: postKeys.detail(postId ?? ""),
    queryFn: () => postsService.getById(postId!),
    enabled: Boolean(postId),
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: PostInput) => postsService.create(input),
    onSuccess: () => {
      toast.success("Post published");
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't publish the post")),
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ postId, input }: { postId: string; input: PostInput }) => postsService.update(postId, input),
    onSuccess: () => {
      toast.success("Post updated");
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't update the post")),
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => postsService.remove(postId),
    onSuccess: (_data, postId) => {
      toast.success("Post deleted");
      queryClient.removeQueries({ queryKey: postKeys.detail(postId) });
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't delete the post")),
  });
}

/** Flip the like on one post wherever it is cached (feed, profile, details). */
function applyLike(post: Post, postId: string, userId: string): Post {
  if (post._id !== postId) return post;
  const likes = post.likes ?? [];
  const liked = hasLiked(likes, userId);
  const nextLikes = liked ? likes.filter((like) => likeId(like) !== userId) : [...likes, userId];
  const currentCount = post.likesCount ?? likes.length;
  return { ...post, likes: nextLikes, likesCount: Math.max(0, currentCount + (liked ? -1 : 1)) };
}

export function useToggleLike(userId?: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => postsService.toggleLike(postId),
    onMutate: async (postId) => {
      if (!userId) return { snapshot: [] as [readonly unknown[], unknown][] };
      await queryClient.cancelQueries({ queryKey: postKeys.all });
      const snapshot = queryClient.getQueriesData({ queryKey: postKeys.all });

      queryClient.setQueriesData<InfiniteData<Paginated<Post>> | Post>({ queryKey: postKeys.all }, (old) => {
        if (!old) return old;
        if ("pages" in old) {
          return {
            ...old,
            pages: old.pages.map((page) => ({ ...page, items: page.items.map((p) => applyLike(p, postId, userId)) })),
          };
        }
        return applyLike(old, postId, userId);
      });

      return { snapshot };
    },
    onError: (error, _postId, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(getErrorMessage(error, "Couldn't update the like"));
    },
    onSettled: (_data, _error, postId) => {
      queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) });
    },
  });
}

import { FileText } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState, ErrorState, PostSkeleton } from "@/components/ui/States";
import { useInView } from "@/hooks/useMisc";
import { getErrorMessage } from "@/lib/utils";
import type { Post } from "@/types";
import { PostCard } from "./PostCard";

interface PostListProps {
  posts?: Post[];
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  refetch: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function PostList({
  posts,
  isLoading,
  isError,
  error,
  refetch,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  emptyTitle = "No posts yet",
  emptyDescription = "Be the first to share something!",
}: PostListProps) {
  const sentinelRef = useInView<HTMLDivElement>(() => {
    if (hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, hasNextPage);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (isError) return <ErrorState message={getErrorMessage(error, "Couldn't load posts")} onRetry={refetch} />;

  if (!posts?.length) return <EmptyState title={emptyTitle} description={emptyDescription} icon={<FileText className="size-6" />} />;

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
      <div ref={sentinelRef} className="flex justify-center py-4 text-brand-600">
        {isFetchingNextPage && <Spinner />}
        {!hasNextPage && <p className="text-xs text-slate-400">You're all caught up ✨</p>}
      </div>
    </div>
  );
}

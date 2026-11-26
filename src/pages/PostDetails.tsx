import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { CommentsSection } from "@/components/comments/CommentsSection";
import { PostCard } from "@/components/posts/PostCard";
import { ErrorState, PostSkeleton } from "@/components/ui/States";
import { usePost } from "@/hooks/usePosts";
import { getErrorMessage } from "@/lib/utils";

export default function PostDetailsPage() {
  const { postId } = useParams();
  const { data: post, isLoading, isError, error, refetch } = usePost(postId);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <title>{post?.user?.name ? `${post.user.name}'s post · Linkup` : "Post · Linkup"}</title>
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600 dark:text-slate-300">
        <ArrowLeft className="size-4" /> Back to feed
      </Link>

      {isLoading ? (
        <PostSkeleton />
      ) : isError || !post ? (
        <ErrorState message={getErrorMessage(error, "This post doesn't exist or was deleted.")} onRetry={() => refetch()} />
      ) : (
        <>
          <PostCard post={post} showTopComment={false} />
          <CommentsSection postId={post._id} postOwnerId={post.user?._id} />
        </>
      )}
    </div>
  );
}

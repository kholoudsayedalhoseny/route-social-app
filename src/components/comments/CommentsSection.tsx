import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { useComments, useCreateComment } from "@/hooks/useComments";
import { getErrorMessage } from "@/lib/utils";
import { CommentForm } from "./CommentForm";
import { CommentItem } from "./CommentItem";

export function CommentsSection({ postId, postOwnerId }: { postId: string; postOwnerId?: string }) {
  const { data, isLoading, isError, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useComments(postId);
  const createComment = useCreateComment(postId);
  const comments = data?.comments ?? [];

  return (
    <section className="card space-y-5 p-4 sm:p-5" aria-label="Comments">
      <h2 className="flex items-center gap-2 font-bold">
        <MessageCircle className="size-5 text-brand-600" />
        Comments {data?.total !== undefined && <span className="text-sm font-medium text-slate-500">({data.total})</span>}
      </h2>

      <CommentForm isSubmitting={createComment.isPending} onSubmit={(input) => createComment.mutateAsync(input)} />

      {isLoading ? (
        <div className="flex justify-center py-6 text-brand-600">
          <Spinner />
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error, "Couldn't load comments")} onRetry={() => refetch()} />
      ) : comments.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">No comments yet — start the conversation.</p>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => (
            <CommentItem key={comment._id} comment={comment} postId={postId} postOwnerId={postOwnerId} />
          ))}
        </ul>
      )}

      {hasNextPage && (
        <Button variant="secondary" className="w-full" isLoading={isFetchingNextPage} onClick={() => fetchNextPage()}>
          Load more comments
        </Button>
      )}
    </section>
  );
}

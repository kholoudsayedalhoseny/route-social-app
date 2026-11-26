import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { DropdownMenu, type MenuItem } from "@/components/ui/DropdownMenu";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useDeleteComment, useUpdateComment } from "@/hooks/useComments";
import { timeAgo } from "@/lib/utils";
import type { Comment } from "@/types";
import { CommentForm } from "./CommentForm";

interface CommentItemProps {
  comment: Comment;
  postId: string;
  postOwnerId?: string;
}

export function CommentItem({ comment, postId, postOwnerId }: CommentItemProps) {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const updateComment = useUpdateComment(postId);
  const deleteComment = useDeleteComment(postId);

  const isAuthor = Boolean(user?._id) && user?._id === comment.commentCreator?._id;
  // The API lets both the comment author and the post owner delete a comment.
  const canDelete = isAuthor || (Boolean(user?._id) && user?._id === postOwnerId);

  const menuItems: MenuItem[] = [];
  if (isAuthor) menuItems.push({ label: "Edit comment", icon: <Pencil className="size-4" />, onClick: () => setIsEditing(true) });
  if (canDelete) menuItems.push({ label: "Delete comment", icon: <Trash2 className="size-4" />, danger: true, onClick: () => setIsDeleting(true) });

  return (
    <li className="flex animate-fade-in gap-3">
      <Avatar src={comment.commentCreator?.photo} name={comment.commentCreator?.name} size="sm" className="mt-1" />
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <CommentForm
            compact
            initialContent={comment.content}
            submitLabel="Save"
            isSubmitting={updateComment.isPending}
            onCancel={() => setIsEditing(false)}
            onSubmit={async (input) => {
              await updateComment.mutateAsync({ commentId: comment._id, input });
              setIsEditing(false);
            }}
          />
        ) : (
          <div className="flex items-start gap-1">
            <div className="min-w-0 rounded-2xl bg-slate-100 px-3.5 py-2 dark:bg-slate-800">
              <p className="text-sm font-semibold">{comment.commentCreator?.name ?? "Unknown user"}</p>
              {comment.content && <p className="whitespace-pre-wrap break-words text-sm text-slate-700 dark:text-slate-200">{comment.content}</p>}
              {comment.image && <img src={comment.image} alt="Comment attachment" loading="lazy" className="mt-2 max-h-60 rounded-xl object-cover" />}
            </div>
            {menuItems.length > 0 && (
              <DropdownMenu
                label="Comment options"
                trigger={
                  <span className="block rounded-full p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <MoreHorizontal className="size-4" />
                  </span>
                }
                items={menuItems}
              />
            )}
          </div>
        )}
        <time dateTime={comment.createdAt} className="ml-3 mt-1 block text-xs text-slate-500">
          {timeAgo(comment.createdAt)}
        </time>
      </div>

      <ConfirmDialog
        open={isDeleting}
        title="Delete comment?"
        description="This comment will be permanently removed."
        isLoading={deleteComment.isPending}
        onClose={() => setIsDeleting(false)}
        onConfirm={() => deleteComment.mutate(comment._id, { onSuccess: () => setIsDeleting(false) })}
      />
    </li>
  );
}

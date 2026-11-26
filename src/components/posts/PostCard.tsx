import { memo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Heart, MessageCircle, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { useAuth } from "@/context/AuthContext";
import { useDeletePost, useToggleLike, useUpdatePost } from "@/hooks/usePosts";
import { cn, hasLiked, timeAgo } from "@/lib/utils";
import type { Post } from "@/types";
import { PostForm } from "./PostForm";

interface PostCardProps {
  post: Post;
  /** On the details page we show all comments below instead of the top comment. */
  showTopComment?: boolean;
}

function PostCardBase({ post, showTopComment = true }: PostCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const toggleLike = useToggleLike(user?._id);
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const isOwner = Boolean(user?._id) && user?._id === post.user?._id;
  const liked = hasLiked(post.likes, user?._id);
  const likesCount = post.likesCount ?? post.likes?.length ?? 0;
  const commentsCount = post.commentsCount ?? 0;
  const detailsPath = `/posts/${post._id}`;

  return (
    <article className="card animate-fade-in overflow-hidden">
      <header className="flex items-start justify-between gap-3 p-4 pb-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar src={post.user?.photo} name={post.user?.name} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{post.user?.name ?? "Unknown user"}</p>
            <p className="truncate text-xs text-slate-500">
              {post.user?.username && <span>@{post.user.username} · </span>}
              <Link to={detailsPath} className="hover:underline">
                <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
              </Link>
            </p>
          </div>
        </div>

        {isOwner && (
          <DropdownMenu
            label="Post options"
            trigger={
              <span className="block rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                <MoreHorizontal className="size-5" />
              </span>
            }
            items={[
              { label: "Edit post", icon: <Pencil className="size-4" />, onClick: () => setIsEditing(true) },
              { label: "Delete post", icon: <Trash2 className="size-4" />, danger: true, onClick: () => setIsDeleting(true) },
            ]}
          />
        )}
      </header>

      {post.body && <p className="whitespace-pre-wrap break-words px-4 pb-3 text-[15px] leading-relaxed sm:px-5">{post.body}</p>}

      {post.image && (
        <Link to={detailsPath} className="block bg-slate-100 dark:bg-slate-800">
          <img
            src={post.image}
            alt="Post attachment"
            loading="lazy"
            className="max-h-[520px] w-full object-cover"
            onError={(event) => event.currentTarget.parentElement?.classList.add("hidden")}
          />
        </Link>
      )}

      <div className="flex items-center justify-between px-4 py-2.5 text-xs text-slate-500 sm:px-5">
        <span>
          {likesCount} {likesCount === 1 ? "like" : "likes"}
        </span>
        <Link to={detailsPath} className="hover:underline">
          {commentsCount} {commentsCount === 1 ? "comment" : "comments"}
        </Link>
      </div>

      <div className="mx-4 grid grid-cols-2 gap-1 border-t border-slate-100 py-1.5 sm:mx-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => toggleLike.mutate(post._id)}
          aria-pressed={liked}
          className={cn(
            "flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition hover:bg-slate-100 dark:hover:bg-slate-800",
            liked ? "text-rose-600" : "text-slate-600 dark:text-slate-300",
          )}
        >
          <Heart className={cn("size-5", liked && "animate-pop fill-current")} />
          Like
        </button>
        <button
          type="button"
          onClick={() => navigate(detailsPath)}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <MessageCircle className="size-5" />
          Comment
        </button>
      </div>

      {showTopComment && post.topComment && (
        <Link
          to={detailsPath}
          className="mx-4 mb-4 flex gap-2.5 rounded-xl bg-slate-50 p-3 transition hover:bg-slate-100 sm:mx-5 dark:bg-slate-800/60 dark:hover:bg-slate-800"
        >
          <Avatar src={post.topComment.commentCreator?.photo} name={post.topComment.commentCreator?.name} size="sm" />
          <div className="min-w-0 text-sm">
            <p className="font-semibold">{post.topComment.commentCreator?.name}</p>
            <p className="line-clamp-2 text-slate-600 dark:text-slate-300">{post.topComment.content}</p>
            {commentsCount > 1 && <p className="mt-1 text-xs font-medium text-brand-600">View all {commentsCount} comments</p>}
          </div>
        </Link>
      )}

      <Modal open={isEditing} onClose={() => setIsEditing(false)} title="Edit post">
        <PostForm
          autoFocus
          initialBody={post.body}
          initialImage={post.image}
          submitLabel="Save changes"
          isSubmitting={updatePost.isPending}
          onCancel={() => setIsEditing(false)}
          onSubmit={async (input) => {
            await updatePost.mutateAsync({ postId: post._id, input });
            setIsEditing(false);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={isDeleting}
        title="Delete post?"
        description="This post and its comments will be permanently removed."
        isLoading={deletePost.isPending}
        onClose={() => setIsDeleting(false)}
        onConfirm={() =>
          deletePost.mutate(post._id, {
            onSuccess: () => {
              setIsDeleting(false);
              if (window.location.pathname === detailsPath) navigate("/", { replace: true });
            },
          })
        }
      />
    </article>
  );
}

export const PostCard = memo(PostCardBase);

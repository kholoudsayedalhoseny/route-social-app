import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { useCreatePost } from "@/hooks/usePosts";
import { PostForm } from "./PostForm";

export function CreatePost() {
  const { user } = useAuth();
  const createPost = useCreatePost();

  return (
    <section className="card p-4 sm:p-5" aria-label="Create a post">
      <div className="flex gap-3">
        <Avatar src={user?.photo} name={user?.name} />
        <div className="min-w-0 flex-1">
          <PostForm
            submitLabel="Post"
            isSubmitting={createPost.isPending}
            placeholder={`What's on your mind, ${user?.name?.split(" ")[0] ?? "friend"}?`}
            onSubmit={(input) => createPost.mutateAsync(input)}
          />
        </div>
      </div>
    </section>
  );
}

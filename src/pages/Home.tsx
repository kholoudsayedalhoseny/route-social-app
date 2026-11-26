import { Link } from "react-router";
import { KeyRound, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { CreatePost } from "@/components/posts/CreatePost";
import { PostList } from "@/components/posts/PostList";
import { useAuth } from "@/context/AuthContext";
import { useFeed } from "@/hooks/usePosts";

function ProfileSidebar() {
  const { user } = useAuth();
  return (
    <aside className="hidden lg:block">
      <div className="card sticky top-24 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-brand-500 to-fuchsia-500" />
        <div className="-mt-10 flex flex-col items-center px-5 pb-5 text-center">
          <Avatar src={user?.photo} name={user?.name} size="lg" className="ring-4" />
          <p className="mt-3 font-bold">{user?.name ?? "…"}</p>
          {user?.username && <p className="text-sm text-slate-500">@{user.username}</p>}
          <div className="mt-5 w-full space-y-1 text-left">
            <Link to="/profile" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              <UserRound className="size-4 text-brand-600" /> My profile
            </Link>
            <Link to="/settings/password" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
              <KeyRound className="size-4 text-brand-600" /> Change password
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function HomePage() {
  const feed = useFeed();

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <title>Home · Linkup</title>
      <ProfileSidebar />
      <div className="mx-auto w-full max-w-2xl space-y-5">
        <CreatePost />
        <PostList
          posts={feed.data}
          isLoading={feed.isLoading}
          isError={feed.isError}
          error={feed.error}
          refetch={() => feed.refetch()}
          hasNextPage={feed.hasNextPage}
          isFetchingNextPage={feed.isFetchingNextPage}
          fetchNextPage={() => feed.fetchNextPage()}
        />
      </div>
    </div>
  );
}

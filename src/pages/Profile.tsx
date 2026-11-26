import { useRef } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Camera, Cake, KeyRound, Mail, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner, FullPageLoader } from "@/components/ui/Spinner";
import { CreatePost } from "@/components/posts/CreatePost";
import { PostList } from "@/components/posts/PostList";
import { useAuth } from "@/context/AuthContext";
import { PROFILE_QUERY_KEY } from "@/lib/api";
import { postKeys, useUserPosts } from "@/hooks/usePosts";
import { authService } from "@/services/auth.service";
import { formatDate, getErrorMessage, validateImage } from "@/lib/utils";

function Stat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="text-center">
      <p className="text-lg font-bold">{value ?? 0}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

export default function ProfilePage() {
  const { user, isUserLoading } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const posts = useUserPosts(user?._id);

  const uploadPhoto = useMutation({
    mutationFn: authService.uploadPhoto,
    onSuccess: () => {
      toast.success("Profile photo updated");
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: postKeys.all });
    },
    onError: (error) => toast.error(getErrorMessage(error, "Couldn't upload the photo")),
  });

  if (isUserLoading || !user) return <FullPageLoader />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <title>{`${user.name} · Linkup`}</title>

      <section className="card overflow-hidden">
        <div
          className="h-40 bg-gradient-to-r from-brand-500 via-violet-500 to-fuchsia-500 bg-cover bg-center sm:h-52"
          style={user.cover ? { backgroundImage: `url(${user.cover})` } : undefined}
        />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative">
              <Avatar src={user.photo} name={user.name} size="xl" className="ring-4" />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  const error = validateImage(file);
                  if (error) toast.error(error);
                  else uploadPhoto.mutate(file);
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadPhoto.isPending}
                aria-label="Change profile photo"
                className="absolute bottom-1 right-1 grid size-9 cursor-pointer place-items-center rounded-full bg-brand-600 text-white shadow-lg ring-4 ring-white transition hover:bg-brand-700 dark:ring-slate-900"
              >
                {uploadPhoto.isPending ? <Spinner className="size-4 border-2" /> : <Camera className="size-4" />}
              </button>
            </div>
            <div className="flex gap-8 sm:pb-2">
              <Stat label="Followers" value={user.followersCount} />
              <Stat label="Following" value={user.followingCount} />
              <Stat label="Saved" value={user.bookmarksCount} />
            </div>
          </div>

          <div className="mt-4 text-center sm:text-left">
            <h1 className="text-2xl font-extrabold">{user.name}</h1>
            {user.username && <p className="text-slate-500">@{user.username}</p>}
          </div>

          <ul className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2 dark:text-slate-300">
            {user.email && (
              <li className="flex items-center gap-2"><Mail className="size-4 text-brand-600" /> {user.email}</li>
            )}
            {user.gender && (
              <li className="flex items-center gap-2 capitalize"><UserRound className="size-4 text-brand-600" /> {user.gender}</li>
            )}
            {user.dateOfBirth && (
              <li className="flex items-center gap-2"><Cake className="size-4 text-brand-600" /> Born {formatDate(user.dateOfBirth)}</li>
            )}
            {user.createdAt && (
              <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand-600" /> Joined {formatDate(user.createdAt)}</li>
            )}
          </ul>

          <Link
            to="/settings/password"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold transition hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <KeyRound className="size-4" /> Change password
          </Link>
        </div>
      </section>

      <CreatePost />

      <h2 className="text-lg font-bold">My posts</h2>
      <PostList
        posts={posts.data}
        isLoading={posts.isLoading}
        isError={posts.isError}
        error={posts.error}
        refetch={() => posts.refetch()}
        hasNextPage={posts.hasNextPage}
        isFetchingNextPage={posts.isFetchingNextPage}
        fetchNextPage={() => posts.fetchNextPage()}
        emptyTitle="You haven't posted yet"
        emptyDescription="Share your first post — it will show up here."
      />
    </div>
  );
}

import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { WifiOff } from "lucide-react";
import { FullPageLoader } from "@/components/ui/Spinner";
import { useAuth } from "@/context/AuthContext";
import { useOnlineStatus } from "@/hooks/useMisc";
import { Logo, Navbar, ThemeToggle } from "./Navbar";

const CURRENT_YEAR = new Date().getFullYear();

function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-sm font-semibold text-white">
      <WifiOff className="size-4" />
      You're offline — some actions won't work until you reconnect.
    </div>
  );
}

/** Pages for logged-in users only. */
export function ProtectedLayout() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <div className="min-h-screen">
      <OfflineBanner />
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Suspense fallback={<FullPageLoader />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

/** Login / register — logged-in users are sent home. */
export function GuestLayout() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-fuchsia-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <span className="relative text-2xl font-extrabold">Linkup</span>
        <div className="relative space-y-4">
          <h1 className="text-4xl font-extrabold leading-tight">
            Share moments.
            <br />
            Start conversations.
          </h1>
          <p className="max-w-md text-brand-100">
            Post your thoughts and photos, react to what your friends share, and keep every conversation in one place.
          </p>
        </div>
        <p className="relative text-sm text-brand-200">© {CURRENT_YEAR} Linkup · Route Academy project</p>
      </aside>

      <section className="flex flex-col">
        <OfflineBanner />
        <div className="flex items-center justify-between p-4 lg:justify-end">
          <span className="lg:hidden">
            <Logo />
          </span>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-10">
          <div className="w-full max-w-md">
            <Suspense fallback={<FullPageLoader />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}

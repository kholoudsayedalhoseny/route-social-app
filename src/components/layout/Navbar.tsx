import { Link, NavLink, useNavigate } from "react-router";
import { Home, KeyRound, LogOut, Moon, Sun, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-fuchsia-500 text-white shadow-md shadow-brand-500/30">
        L
      </span>
      <span>
        Link<span className="text-brand-600">up</span>
      </span>
    </Link>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="cursor-pointer rounded-full p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      {theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition",
    isActive
      ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"
      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
  );

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-900/80">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        <div className="flex items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="size-5" />
            <span className="hidden sm:inline">Home</span>
          </NavLink>
          <NavLink to="/profile" className={navLinkClass}>
            <UserRound className="size-5" />
            <span className="hidden sm:inline">Profile</span>
          </NavLink>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <DropdownMenu
            label="Account menu"
            trigger={<Avatar src={user?.photo} name={user?.name} size="sm" />}
            items={[
              { label: "My profile", icon: <UserRound className="size-4" />, onClick: () => navigate("/profile") },
              { label: "Change password", icon: <KeyRound className="size-4" />, onClick: () => navigate("/settings/password") },
              {
                label: "Log out",
                icon: <LogOut className="size-4" />,
                danger: true,
                onClick: () => {
                  logout();
                  navigate("/login", { replace: true });
                },
              },
            ]}
          />
        </div>
      </nav>
    </header>
  );
}

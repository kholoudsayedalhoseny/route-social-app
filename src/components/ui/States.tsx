import type { ReactNode } from "react";
import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "./Button";

export function EmptyState({ title, description, icon }: { title: string; description?: string; icon?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="mb-1 rounded-full bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/10">{icon ?? <Inbox className="size-6" />}</span>
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-slate-500">{description}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <span className="rounded-full bg-rose-50 p-3 text-rose-600 dark:bg-rose-500/10">
        <AlertTriangle className="size-6" />
      </span>
      <p className="text-sm text-slate-600 dark:text-slate-400">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function PostSkeleton() {
  return (
    <div className="card animate-pulse space-y-4 p-5">
      <div className="flex items-center gap-3">
        <div className="size-11 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="space-y-2">
          <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-52 rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={cn("inline-block size-6 animate-spin rounded-full border-[3px] border-current border-t-transparent", className)}
    />
  );
}

export function FullPageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-brand-600">
      <Spinner className="size-10" />
    </div>
  );
}

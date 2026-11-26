import { useState } from "react";
import { cn, initials } from "@/lib/utils";

const sizes = {
  sm: "size-8 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
  xl: "size-28 text-3xl",
};

interface AvatarProps {
  src?: string;
  name?: string;
  size?: keyof typeof sizes;
  className?: string;
}

export function Avatar({ src, name, size = "md", className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-400 to-fuchsia-500 font-bold text-white ring-2 ring-white dark:ring-slate-900",
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt={name ?? "User"} className="size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        initials(name)
      )}
    </span>
  );
}

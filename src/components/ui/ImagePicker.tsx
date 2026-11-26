import { useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "react-toastify";
import { ALLOWED_IMAGE_TYPES, validateImage } from "@/lib/utils";


/** Hidden file input + trigger button. Validates type/size before handing the file up. */
export function ImagePickerButton({ onPick, label = "Photo" }: { onPick: (file: File) => void; label?: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          const error = validateImage(file);
          if (error) toast.error(error);
          else onPick(file);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-emerald-600 transition hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
      >
        <ImagePlus className="size-4" />
        {label}
      </button>
    </>
  );
}

export function ImagePreview({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <img src={src} alt="Selected" className="max-h-72 w-full object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove image"
        className="absolute right-2 top-2 cursor-pointer rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

import { useForm, useWatch } from "react-hook-form";
import { SendHorizontal } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ImagePickerButton, ImagePreview } from "@/components/ui/ImagePicker";
import { useAuth } from "@/context/AuthContext";
import { useImageAttachment } from "@/hooks/useMisc";
import type { CommentInput } from "@/services/comments.service";

interface CommentFormProps {
  initialContent?: string;
  submitLabel?: string;
  isSubmitting: boolean;
  onSubmit: (input: CommentInput) => Promise<unknown>;
  onCancel?: () => void;
  /** Edit mode renders a compact form without the avatar. */
  compact?: boolean;
}

export function CommentForm({ initialContent = "", submitLabel = "Comment", isSubmitting, onSubmit, onCancel, compact }: CommentFormProps) {
  const { user } = useAuth();
  const { file: image, preview, pick: setImage } = useImageAttachment();
  const { register, handleSubmit, reset, control } = useForm<{ content: string }>({
    defaultValues: { content: initialContent },
  });

  const content = useWatch({ control, name: "content" }) ?? "";
  const isEmpty = content.trim().length === 0 && !image;

  const submit = handleSubmit(async ({ content }) => {
    if (content.trim().length === 0 && !image) return;
    try {
      await onSubmit({ content, image });
      if (!compact) {
        reset({ content: "" });
        setImage(null);
      }
    } catch {
      // handled by mutation toast
    }
  });

  return (
    <form onSubmit={submit} className="flex gap-3">
      {!compact && <Avatar src={user?.photo} name={user?.name} size="sm" className="mt-1" />}
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-slate-100 px-3 py-2 focus-within:ring-2 focus-within:ring-brand-500/30 dark:bg-slate-800">
          <textarea
            {...register("content", { maxLength: 500 })}
            rows={compact ? 2 : 1}
            maxLength={500}
            placeholder="Write a comment…"
            className="w-full resize-none bg-transparent text-sm outline-none placeholder:text-slate-400"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          {preview && <ImagePreview src={preview} onRemove={() => setImage(null)} />}
          <div className="flex items-center justify-between">
            {!compact ? <ImagePickerButton onPick={setImage} label="" /> : <span />}
            <div className="flex gap-2">
              {onCancel && (
                <Button variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
                  Cancel
                </Button>
              )}
              <Button type="submit" size="sm" isLoading={isSubmitting} disabled={isEmpty} aria-label={submitLabel}>
                {!isSubmitting && <SendHorizontal className="size-4" />}
                {submitLabel}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}

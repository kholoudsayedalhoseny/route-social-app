import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { ImagePickerButton, ImagePreview } from "@/components/ui/ImagePicker";
import { useImageAttachment } from "@/hooks/useMisc";
import type { PostInput } from "@/services/posts.service";

const MAX_LENGTH = 1000;

interface PostFormProps {
  initialBody?: string;
  initialImage?: string;
  submitLabel: string;
  isSubmitting: boolean;
  placeholder?: string;
  onSubmit: (input: PostInput) => Promise<unknown>;
  onCancel?: () => void;
  autoFocus?: boolean;
}

export function PostForm({
  initialBody = "",
  initialImage,
  submitLabel,
  isSubmitting,
  placeholder = "What's on your mind?",
  onSubmit,
  onCancel,
  autoFocus,
}: PostFormProps) {
  const { file: image, preview, pick: setImage } = useImageAttachment();
  const [keepExistingImage, setKeepExistingImage] = useState(Boolean(initialImage));

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = useForm<{ body: string }>({ defaultValues: { body: initialBody } });

  const body = useWatch({ control, name: "body" }) ?? "";
  const hasImage = Boolean(image) || keepExistingImage;
  const isEmpty = body.trim().length === 0 && !hasImage;

  const submit = handleSubmit(async ({ body }) => {
    if (body.trim().length === 0 && !hasImage) {
      setError("body", { message: "Write something or add a photo" });
      return;
    }
    try {
      await onSubmit({
        body,
        image,
        removeImage: Boolean(initialImage) && !keepExistingImage && !image,
      });
      if (!initialBody && !initialImage) {
        reset({ body: "" });
        setImage(null);
      }
    } catch {
      // errors are surfaced by the mutation's toast
    }
  });

  const shownImage = preview ?? (keepExistingImage ? initialImage : undefined);

  return (
    <form onSubmit={submit}>
      <textarea
        {...register("body", { maxLength: { value: MAX_LENGTH, message: `Max ${MAX_LENGTH} characters` } })}
        rows={3}
        autoFocus={autoFocus}
        placeholder={placeholder}
        className="w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-slate-400"
      />
      {shownImage && (
        <ImagePreview
          src={shownImage}
          onRemove={() => {
            setImage(null);
            setKeepExistingImage(false);
          }}
        />
      )}
      {errors.body && <p className="mt-1 text-xs font-medium text-rose-600">{errors.body.message}</p>}

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <ImagePickerButton
            onPick={(file) => {
              setImage(file);
              setKeepExistingImage(false);
            }}
          />
          <span className={body.length > MAX_LENGTH ? "text-xs text-rose-600" : "text-xs text-slate-400"}>
            {body.length}/{MAX_LENGTH}
          </span>
        </div>
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" isLoading={isSubmitting} disabled={isEmpty}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}

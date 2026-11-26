import { forwardRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FieldShellProps {
  label: string;
  error?: string;
  htmlFor: string;
  children: ReactNode;
}

function FieldShell({ label, error, htmlFor, children }: FieldShellProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="animate-fade-in text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: ReactNode;
}

export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField(
  { label, error, icon, id, name, type = "text", className, ...props },
  ref,
) {
  const [showPassword, setShowPassword] = useState(false);
  const fieldId = id ?? name ?? label;
  const isPassword = type === "password";

  return (
    <FieldShell label={label} error={error} htmlFor={fieldId}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">{icon}</span>}
        <input
          ref={ref}
          id={fieldId}
          name={name}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={Boolean(error)}
          className={cn(
            "input-base",
            icon && "pl-10",
            isPassword && "pr-11",
            error && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
            className,
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-3 flex cursor-pointer items-center text-slate-400 hover:text-slate-600"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
    </FieldShell>
  );
});

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { label, error, options, placeholder, id, name, className, ...props },
  ref,
) {
  const fieldId = id ?? name ?? label;
  return (
    <FieldShell label={label} error={error} htmlFor={fieldId}>
      <select
        ref={ref}
        id={fieldId}
        name={name}
        aria-invalid={Boolean(error)}
        className={cn("input-base cursor-pointer", error && "border-rose-400", className)}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
});

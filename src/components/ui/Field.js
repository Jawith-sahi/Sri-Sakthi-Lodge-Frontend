"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { FieldError } from "@/components/ui/FieldError";

const CONTROL =
  "block w-full rounded-xl border bg-white dark:bg-[#101C30] px-3.5 min-h-11 text-base text-[#102B50] dark:text-white placeholder:text-muted/70 " +
  "transition-colors focus:border-[#C6A052] focus:outline-none focus:ring-2 focus:ring-[#C6A052]/20 " +
  "disabled:bg-surface disabled:text-muted";

function describedBy(id, error, hint) {
  return [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
}

/** Label + control + hint + error. `name` is used for the id so error summaries can link to the field. */
export function Field({ name, label, hint, error, required, optionalText, className, children }) {
  const id = `field-${name}`;
  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold tracking-wide text-[#102B50] dark:text-[#E4C987]">
          {label}
          {required ? <span className="ml-0.5 text-danger-600" aria-hidden="true">*</span> : null}
          {optionalText ? <span className="ml-1 font-normal text-muted">({optionalText})</span> : null}
        </label>
      ) : null}
      {children(id, describedBy(id, error, hint))}
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function Input({ name, label, hint, error, required, optionalText, className, wrapperClassName, type = "text", ref, ...props }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const actualType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <Field name={name} label={label} hint={hint} error={error} required={required} optionalText={optionalText} className={wrapperClassName}>
      {(id, describe) => (
        <div className="relative w-full">
          <input
            id={id}
            name={name}
            ref={ref}
            type={actualType}
            suppressHydrationWarning
            aria-invalid={error ? true : undefined}
            aria-describedby={describe}
            aria-required={required || undefined}
            className={cn(CONTROL, isPassword ? "pr-11" : "", error ? "border-danger-600" : "border-line", className)}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-[#102B50] dark:hover:text-white transition-colors rounded-lg focus:outline-none"
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>
      )}
    </Field>
  );
}

export function PasswordInput(props) {
  return <Input type="password" {...props} />;
}

export function Textarea({ name, label, hint, error, required, optionalText, className, wrapperClassName, rows = 4, ref, ...props }) {
  return (
    <Field name={name} label={label} hint={hint} error={error} required={required} optionalText={optionalText} className={wrapperClassName}>
      {(id, describe) => (
        <textarea
          id={id}
          name={name}
          ref={ref}
          rows={rows}
          suppressHydrationWarning
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          aria-required={required || undefined}
          className={cn(CONTROL, "py-2.5", error ? "border-danger-600" : "border-line", className)}
          {...props}
        />
      )}
    </Field>
  );
}

export function Select({ name, label, hint, error, required, optionalText, className, wrapperClassName, children, ref, ...props }) {
  return (
    <Field name={name} label={label} hint={hint} error={error} required={required} optionalText={optionalText} className={wrapperClassName}>
      {(id, describe) => (
        <select
          id={id}
          name={name}
          ref={ref}
          suppressHydrationWarning
          aria-invalid={error ? true : undefined}
          aria-describedby={describe}
          aria-required={required || undefined}
          className={cn(CONTROL, "pr-9", error ? "border-danger-600" : "border-line", className)}
          {...props}
        >
          {children}
        </select>
      )}
    </Field>
  );
}

export function Checkbox({ name, label, error, className, ref, children, ...props }) {
  const id = `field-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-ink">
        <input
          id={id}
          name={name}
          ref={ref}
          type="checkbox"
          suppressHydrationWarning
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 rounded border-line text-primary accent-[#C6A052]"
          {...props}
        />
        <span>{label || children}</span>
      </label>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

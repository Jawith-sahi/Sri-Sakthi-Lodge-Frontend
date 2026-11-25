import { AlertTriangle, Inbox } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function EmptyState({ title, body, action, icon: Icon = Inbox, className }) {
  return (
    <div className={cn("rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center shadow-sm", className)}>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-500/10 text-accent-600 ring-1 ring-accent-300/30">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-serif text-xl font-bold text-primary-900">{title}</h3>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-muted leading-relaxed">{body}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ title, body, action, className }) {
  return (
    <div
      role="alert"
      className={cn("rounded-2xl border border-danger-600/25 bg-danger-50/70 px-6 py-10 text-center shadow-sm", className)}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-600/10 text-danger-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-3.5 font-serif text-xl font-bold text-danger-700">{title}</h3>
      {body ? <p className="mx-auto mt-2 max-w-md text-sm text-danger-700/90 leading-relaxed">{body}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}

/** Small inline notice (info / success / warning / error). */
export function Notice({ tone = "info", title, children, className }) {
  const tones = {
    info: "border-primary-200 bg-primary-50 text-primary-900",
    success: "border-success-600/30 bg-success-50 text-success-700",
    warning: "border-warning-600/30 bg-warning-50 text-warning-700",
    error: "border-danger-600/30 bg-danger-50 text-danger-700",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("rounded-xl border px-4.5 py-3.5 text-sm leading-relaxed", tones[tone], className)}
    >
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <div className={title ? "mt-1" : undefined}>{children}</div> : null}
    </div>
  );
}

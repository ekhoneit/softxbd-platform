"use client";

import { useEffect } from "react";
import { X, Loader2 } from "lucide-react";

const cx = (...c) => c.filter(Boolean).join(" ");

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div className="min-w-0">
        {eyebrow && <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-brand">{eyebrow}</p>}
        <h1 className="mt-1 text-[26px] leading-tight font-semibold text-ink">{title}</h1>
        {description && <p className="mt-1.5 text-[15px] text-muted max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Card({ className, children, ...rest }) {
  return (
    <div className={cx("rounded-lg border border-line bg-surface", className)} {...rest}>
      {children}
    </div>
  );
}

const BUTTON = {
  primary: "bg-brand text-white hover:bg-brand-strong border border-transparent",
  secondary: "bg-surface text-ink border border-line-strong hover:border-ink/40",
  ghost: "text-muted hover:text-ink hover:bg-surface-2 border border-transparent",
  danger: "bg-danger text-white hover:opacity-90 border border-transparent",
};

export function Button({ variant = "primary", size = "md", loading, className, children, ...rest }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-[14px]",
        BUTTON[variant],
        className
      )}
      disabled={loading || rest.disabled}
      {...rest}
    >
      {loading && <Loader2 size={15} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Label({ children, hint, htmlFor, required }) {
  return (
    <label htmlFor={htmlFor} className="block mb-1.5">
      <span className="text-[13px] font-medium text-ink">
        {children}
        {required && <span className="text-danger ml-0.5">*</span>}
      </span>
      {hint && <span className="block text-[12px] text-muted font-normal mt-0.5">{hint}</span>}
    </label>
  );
}

const INPUT =
  "w-full rounded-md border border-line-strong bg-surface px-3 text-[14px] text-ink placeholder:text-muted/70 focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-colors";

export function Input({ className, ...rest }) {
  return <input className={cx(INPUT, "h-10", className)} {...rest} />;
}

export function Textarea({ className, rows = 4, ...rest }) {
  return <textarea rows={rows} className={cx(INPUT, "py-2.5 leading-relaxed resize-y", className)} {...rest} />;
}

export function Select({ className, children, ...rest }) {
  return (
    <select className={cx(INPUT, "h-10 cursor-pointer", className)} {...rest}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full transition-colors cursor-pointer disabled:opacity-50",
        checked ? "bg-brand" : "bg-line-strong"
      )}
    >
      <span
        className={cx(
          "inline-block h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-[21px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}

const BADGE = {
  neutral: "bg-surface-2 text-muted border-line",
  brand: "bg-brand-soft text-brand border-brand/20",
  success: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  danger: "bg-danger/10 text-danger border-danger/25",
};

export function Badge({ tone = "neutral", children, className }) {
  return (
    <span className={cx("inline-flex items-center gap-1 h-6 px-2 rounded-md border text-[12px] font-medium whitespace-nowrap", BADGE[tone], className)}>
      {children}
    </span>
  );
}

/** Right-side panel for forms (full screen on phones). */
export function Drawer({ open, onClose, title, subtitle, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-[#050912]/60 backdrop-blur-[2px]" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 w-full sm:w-[520px] bg-surface border-l border-line flex flex-col shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-line">
          <div className="min-w-0">
            <h2 className="text-[18px] font-semibold text-ink">{title}</h2>
            {subtitle && <p className="text-[13px] text-muted mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 -mr-1.5 rounded-md text-muted hover:text-ink hover:bg-surface-2 cursor-pointer" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-line bg-surface-2 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="alertdialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#050912]/60" onClick={onCancel} />
      <div className="relative w-full max-w-sm rounded-lg border border-line bg-surface p-5 shadow-2xl">
        <h3 className="text-[16px] font-semibold text-ink">{title}</h3>
        {message && <p className="mt-1.5 text-[14px] text-muted">{message}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <div className="sx-grid absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="relative">
        {Icon && (
          <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
            <Icon size={20} />
          </span>
        )}
        <p className="text-[15px] font-semibold text-ink">{title}</p>
        {text && <p className="mt-1 text-[14px] text-muted max-w-sm mx-auto">{text}</p>}
        {action && <div className="mt-4 flex justify-center">{action}</div>}
      </div>
    </div>
  );
}

/** fetch wrapper for the admin API: JSON in/out, readable errors */
export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Please sign in again");
  }
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

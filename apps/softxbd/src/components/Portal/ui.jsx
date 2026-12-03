// Small shared pieces for the portal (server-safe, no hooks)
import { ORDER_STATUS, TICKET_STATUS } from "@/lib/portal-status";

const TONES = {
  amber: "bg-amber-500/10 text-amber-600 border-amber-500/25 dark:text-amber-400",
  blue: "bg-brand-soft text-brand border-brand/25",
  violet: "bg-violet-500/10 text-violet-600 border-violet-500/25 dark:text-violet-400",
  green: "bg-emerald-500/10 text-emerald-600 border-emerald-500/25 dark:text-emerald-400",
  slate: "bg-mist text-muted border-line",
  red: "bg-red-500/10 text-red-600 border-red-500/25",
};

export function Badge({ tone = "slate", children }) {
  return <span className={`inline-flex items-center h-6 px-2 rounded-[4px] border text-[13px] font-medium whitespace-nowrap ${TONES[tone]}`}>{children}</span>;
}

export function OrderStatus({ status }) {
  const s = ORDER_STATUS[status] || ORDER_STATUS.pending;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function TicketStatus({ status }) {
  const s = TICKET_STATUS[status] || TICKET_STATUS.open;
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`rounded-[6px] border border-line bg-surface ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line">
          {title && <h2 className="text-[17px] font-semibold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ children }) {
  return <p className="px-5 py-10 text-center text-[15px] text-muted">{children}</p>;
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h1 className="text-[26px] sm:text-[30px] font-semibold text-ink leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

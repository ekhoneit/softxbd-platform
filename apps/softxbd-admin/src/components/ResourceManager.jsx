"use client";

import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, GripVertical, ArrowUp, ArrowDown, ExternalLink, Lock, Tag, MonitorPlay, PlayCircle, Star, LayoutGrid, Briefcase, Building2 } from "lucide-react";

// server pages pass the empty-state icon by name (components cannot cross to the client)
const EMPTY_ICONS = { Tag, MonitorPlay, PlayCircle, Star, LayoutGrid, Briefcase, Building2 };
import toast from "react-hot-toast";
import { RESOURCES } from "@/lib/resources";
import { Button, Badge, Drawer, ConfirmDialog, EmptyState, Toggle, api } from "./ui";
import { Field, Stars } from "./fields";
import Icon from "./Icon";

const emptyRecord = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.default ?? (f.type === "list" ? [] : f.type === "toggle" ? false : "")]));

/**
 * List + editor for one resource (plans, demos, tutorials, testimonials, items).
 * Every change is shown at once and rolled back if the server refuses it.
 */
export default function ResourceManager({ resource, initialRows, group, fieldsOverride, richText, emptyIcon, emptyText, addLabel }) {
  const def = RESOURCES[resource];
  const fields = useMemo(() => {
    const list = fieldsOverride ? def.fields.filter((f) => fieldsOverride.includes(f.name) || f.name === "active") : def.fields;
    // some homepage groups (FAQ) use the rich text editor for their text
    return richText ? list.map((f) => (richText.includes(f.name) ? { ...f, type: "richtext" } : f)) : list;
  }, [def, fieldsOverride, richText]);
  const [rows, setRows] = useState(initialRows);
  const [editing, setEditing] = useState(null); // record being edited (id null = new)
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [dragId, setDragId] = useState(null);

  const openNew = () => setEditing({ id: null, ...emptyRecord(fields) });
  const openEdit = (row) => setEditing({ ...row });

  const save = async () => {
    const isNew = editing.id === null;
    const payload = Object.fromEntries(fields.map((f) => [f.name, editing[f.name]]));
    if (group) payload.group = group;
    setSaving(true);
    try {
      const { data } = await api(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${editing.id}`, {
        method: isNew ? "POST" : "PATCH",
        body: payload,
      });
      setRows((prev) => (isNew ? [...prev, data] : prev.map((r) => (r.id === data.id ? data : r))));
      setEditing(null);
      toast.success(isNew ? `${def.label} added` : "Saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row) => {
    const before = rows;
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, active: !r.active } : r)));
    try {
      await api(`/api/admin/${resource}/${row.id}`, { method: "PATCH", body: { active: !row.active } });
      toast.success(!row.active ? "Now showing on the website" : "Hidden from the website");
    } catch (e) {
      setRows(before);
      toast.error(e.message);
    }
  };

  const persistOrder = async (next, before) => {
    setRows(next);
    try {
      await api("/api/admin/reorder", { method: "POST", body: { resource, ids: next.map((r) => r.id) } });
    } catch (e) {
      setRows(before);
      toast.error(e.message);
    }
  };

  const move = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    persistOrder(next, rows);
  };

  const onDrop = (targetId) => {
    if (!dragId || dragId === targetId) return;
    const from = rows.findIndex((r) => r.id === dragId);
    const to = rows.findIndex((r) => r.id === targetId);
    const next = [...rows];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setDragId(null);
    persistOrder(next, rows);
  };

  const remove = async () => {
    const row = toDelete;
    setDeleting(true);
    try {
      await api(`/api/admin/${resource}/${row.id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      toast.success("Deleted");
      setToDelete(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setDeleting(false);
    }
  };

  const titleOf = (row) => row.title || row.name || row.brandName || "Untitled";

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="text-[13px] text-muted">
          {rows.length} {rows.length === 1 ? "item" : "items"} · drag or use the arrows to change the order on the website
        </p>
        <Button onClick={openNew}>
          <Plus size={16} /> {addLabel || `Add ${def.label.toLowerCase()}`}
        </Button>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={EMPTY_ICONS[emptyIcon] || LayoutGrid} title={`No ${def.plural.toLowerCase()} yet`} text={emptyText} action={<Button onClick={openNew}><Plus size={16} /> {addLabel || `Add ${def.label.toLowerCase()}`}</Button>} />
      ) : (
        <ul className="rounded-lg border border-line bg-surface divide-y divide-line overflow-hidden">
          {rows.map((row, i) => (
            <li
              key={row.id}
              draggable
              onDragStart={() => setDragId(row.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(row.id)}
              onDragEnd={() => setDragId(null)}
              className={`group flex items-center gap-3 px-3 sm:px-4 py-3 transition-colors ${dragId === row.id ? "opacity-50" : ""} ${row.active === false ? "bg-surface-2" : ""}`}
            >
              <span className="hidden sm:flex text-muted/60 cursor-grab active:cursor-grabbing" aria-hidden="true">
                <GripVertical size={16} />
              </span>

              {row.image || row.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.image || row.thumbnail} alt="" className="h-11 w-11 shrink-0 rounded-md object-cover border border-line" />
              ) : row.icon ? (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                  <Icon name={row.icon} size={18} />
                </span>
              ) : resource === "items" && group === "steps" ? (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-line font-mono text-[13px] text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
              ) : null}

              <button type="button" onClick={() => openEdit(row)} className="min-w-0 flex-1 text-left cursor-pointer">
                <p className={`truncate text-[15px] font-medium ${row.active === false ? "text-muted" : "text-ink"}`}>{titleOf(row)}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
                  {resource === "plans" && <span className="font-medium text-ink/80">{row.price}{row.period ? ` · ${row.period}` : ""}</span>}
                  {resource === "plans" && row.popular && <Badge tone="brand">Most popular</Badge>}
                  {resource === "demos" && (row.status === "live" ? <Badge tone="success">Live</Badge> : <Badge><Lock size={11} /> Coming soon</Badge>)}
                  {resource === "demos" && row.name && <span className="truncate">{row.name}</span>}
                  {resource === "testimonials" && <Stars value={row.rating} />}
                  {resource === "testimonials" && (row.company || row.role) && <span className="truncate">{[row.role, row.company].filter(Boolean).join(", ")}</span>}
                  {resource === "tutorials" && (
                    <>
                      {row.category && <span>{row.category}</span>}
                      {row.duration && <span>{row.duration}</span>}
                      {row.youtubeUrl ? <Badge tone="success">Video added</Badge> : <Badge tone="warning">No video link</Badge>}
                    </>
                  )}
                  {resource === "projects" && (
                    <>
                      {row.category && <span>{row.category}</span>}
                      {row.url && <span className="truncate font-mono text-[12px]">{row.url.replace(/^https?:\/\//, "")}</span>}
                    </>
                  )}
                  {resource === "logos" && (row.image ? <Badge tone="success">Logo added</Badge> : <Badge tone="warning">No logo, name shown</Badge>)}
                  {resource === "items" && row.description && <span className="truncate max-w-[520px]">{String(row.description).replace(/<[^>]+>/g, " ")}</span>}
                </div>
              </button>

              {(resource === "projects" || resource === "logos") && row.url && (
                <a href={row.url} target="_blank" rel="noopener noreferrer" className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:text-ink hover:bg-surface-2" title="Open website">
                  <ExternalLink size={15} />
                </a>
              )}
              {resource === "demos" && row.storefrontUrl && (
                <a href={row.storefrontUrl} target="_blank" rel="noopener noreferrer" className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-md text-muted hover:text-ink hover:bg-surface-2" title="Open storefront">
                  <ExternalLink size={15} />
                </a>
              )}

              <div className="flex items-center gap-1 shrink-0">
                <Toggle checked={row.active !== false} onChange={() => toggleActive(row)} label={`Show ${titleOf(row)} on website`} />
                <div className="hidden sm:flex flex-col ml-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="h-4 w-6 flex items-center justify-center text-muted hover:text-ink disabled:opacity-30 cursor-pointer" aria-label="Move up">
                    <ArrowUp size={13} />
                  </button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="h-4 w-6 flex items-center justify-center text-muted hover:text-ink disabled:opacity-30 cursor-pointer" aria-label="Move down">
                    <ArrowDown size={13} />
                  </button>
                </div>
                <button type="button" onClick={() => openEdit(row)} className="h-8 w-8 flex items-center justify-center rounded-md text-muted hover:text-ink hover:bg-surface-2 cursor-pointer" aria-label="Edit">
                  <Pencil size={15} />
                </button>
                <button type="button" onClick={() => setToDelete(row)} className="h-8 w-8 flex items-center justify-center rounded-md text-muted hover:text-danger hover:bg-danger/5 cursor-pointer" aria-label="Delete">
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Drawer
        open={Boolean(editing)}
        onClose={() => !saving && setEditing(null)}
        title={editing?.id === null ? `New ${def.label.toLowerCase()}` : `Edit ${def.label.toLowerCase()}`}
        subtitle="Saved changes appear on ekhoneit.com right away"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)} disabled={saving}>Cancel</Button>
            <Button onClick={save} loading={saving}>{editing?.id === null ? "Add" : "Save changes"}</Button>
          </>
        }
      >
        {editing && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            {fields.map((f) => (
              <Field key={f.name} field={f} value={editing[f.name]} onChange={(v) => setEditing((cur) => ({ ...cur, [f.name]: v }))} />
            ))}
            <button type="submit" className="hidden" />
          </form>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={`Delete "${toDelete ? titleOf(toDelete) : ""}"?`}
        message="It will be removed from the website. To hide it for now, turn it off instead."
        onCancel={() => setToDelete(null)}
        onConfirm={remove}
        loading={deleting}
      />
    </div>
  );
}

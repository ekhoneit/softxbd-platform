"use client";

import { useRef, useState } from "react";
import { Star, Upload, ImageIcon, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Input, Textarea, Select, Toggle, Label } from "./ui";
import Icon, { ICON_MAP } from "./Icon";
import dynamic from "next/dynamic";

const RichTextEditor = dynamic(() => import("./RichTextEditor"), { ssr: false });

const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export function RatingInput({ value = 5, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = (hover || value) >= n;
        return (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="p-0.5 cursor-pointer"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
          >
            <Star size={24} className={on ? "fill-amber-400 text-amber-400" : "text-line-strong"} />
          </button>
        );
      })}
      <span className="ml-2 text-[13px] text-muted">{value} / 5</span>
    </div>
  );
}

export function Stars({ value = 5, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? "fill-amber-400 text-amber-400" : "text-line-strong"} />
      ))}
    </span>
  );
}

export function IconPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5">
      {Object.keys(ICON_MAP).map((name) => (
        <button
          key={name}
          type="button"
          title={name}
          onClick={() => onChange(value === name ? null : name)}
          className={`h-9 flex items-center justify-center rounded-md border cursor-pointer transition-colors ${
            value === name ? "border-brand bg-brand-soft text-brand" : "border-line text-muted hover:text-ink hover:border-line-strong"
          }`}
          aria-pressed={value === name}
        >
          <Icon name={name} size={16} />
        </button>
      ))}
    </div>
  );
}

/** Image: paste a link, or upload to Cloudinary when it is configured. */
export function ImageField({ value, onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const canUpload = Boolean(CLOUD && PRESET);

  const upload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("upload_preset", PRESET);
      form.append("folder", "softxbd");
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || "Upload failed");
      onChange(data.secure_url);
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex gap-3">
      <div className="h-[74px] w-[74px] shrink-0 overflow-hidden rounded-md border border-line bg-surface-2 flex items-center justify-center">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageIcon size={20} className="text-muted" />
        )}
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="relative">
          <Input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="https://..." className="pr-9" />
          {value && (
            <button type="button" onClick={() => onChange("")} className="absolute right-1 top-1 h-8 w-8 flex items-center justify-center text-muted hover:text-ink cursor-pointer" aria-label="Remove image">
              <X size={15} />
            </button>
          )}
        </div>
        {canUpload ? (
          <>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-line-strong text-[13px] font-medium text-ink hover:border-ink/40 cursor-pointer disabled:opacity-50"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? "Uploading..." : "Upload image"}
            </button>
          </>
        ) : (
          <p className="text-[12px] text-muted">Paste an image link. Upload turns on once Cloudinary is set up.</p>
        )}
      </div>
    </div>
  );
}

/** Render one field from a resource definition. */
export function Field({ field, value, onChange }) {
  const id = `f-${field.name}`;
  let control;
  switch (field.type) {
    case "textarea":
      control = <Textarea id={id} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} rows={field.name === "text" ? 6 : 4} />;
      break;
    case "richtext":
      control = <RichTextEditor id={id} value={value} onChange={onChange} />;
      break;
    case "list":
      control = (
        <Textarea
          id={id}
          value={Array.isArray(value) ? value.join("\n") : value || ""}
          onChange={(e) => onChange(e.target.value.split("\n"))}
          placeholder={field.placeholder}
          rows={5}
        />
      );
      break;
    case "toggle":
      return (
        <div className="flex items-center justify-between gap-4 rounded-md border border-line px-3 py-2.5">
          <span className="text-[14px] text-ink">{field.label}</span>
          <Toggle checked={Boolean(value)} onChange={onChange} label={field.label} />
        </div>
      );
    case "select":
      control = (
        <Select id={id} value={value ?? field.default} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Select>
      );
      break;
    case "rating":
      control = <RatingInput value={value || 5} onChange={onChange} />;
      break;
    case "image":
      control = <ImageField value={value} onChange={onChange} />;
      break;
    case "icon":
      control = <IconPicker value={value} onChange={onChange} />;
      break;
    default:
      control = <Input id={id} type={field.type === "url" ? "url" : "text"} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} />;
  }
  return (
    <div>
      <Label htmlFor={id} required={field.required} hint={field.type === "list" ? "One per line" : undefined}>
        {field.label}
      </Label>
      {control}
    </div>
  );
}

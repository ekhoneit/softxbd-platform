"use client";

import { useEffect, useState } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { Textarea } from "./ui";

const API_KEY = process.env.NEXT_PUBLIC_TINYMCE_API_KEY;

/** TinyMCE with a short toolbar. Falls back to a plain textarea without a key. */
export default function RichTextEditor({ id, value, onChange }) {
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  if (!API_KEY) {
    return <Textarea id={id} value={value || ""} onChange={(e) => onChange(e.target.value)} rows={6} />;
  }
  return (
    <div className="rounded-md border border-line-strong overflow-hidden min-h-[260px]">
      {!ready && <div className="h-[260px] animate-pulse bg-surface-2" aria-hidden="true" />}
      <Editor
        key={dark ? "dark" : "light"}
        id={id}
        apiKey={API_KEY}
        value={value || ""}
        onEditorChange={(html) => onChange(html)}
        onInit={() => setReady(true)}
        init={{
          height: 260,
          menubar: false,
          statusbar: false,
          branding: false,
          promotion: false,
          plugins: "lists link autolink",
          toolbar: "bold italic underline | bullist numlist | link | removeformat",
          link_default_target: "_blank",
          skin: dark ? "oxide-dark" : "oxide",
          content_css: dark ? "dark" : "default",
          content_style:
            "@import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;600&display=swap'); @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600&text=%E0%A7%A6%E0%A7%A7%E0%A7%A8%E0%A7%A9%E0%A7%AA%E0%A7%AB%E0%A7%AC%E0%A7%AD%E0%A7%AE%E0%A7%AF%E0%A7%B3&display=swap'); body { font-family: 'Noto Sans Bengali', 'Hind Siliguri', sans-serif; font-size: 15px; line-height: 1.7; }",
        }}
      />
    </div>
  );
}

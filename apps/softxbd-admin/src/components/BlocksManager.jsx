"use client";

import { useState } from "react";

import { ITEM_GROUPS } from "@/lib/resources";
import ResourceManager from "./ResourceManager";

export default function BlocksManager({ itemsByGroup }) {
  const groups = Object.entries(ITEM_GROUPS);
  const [active, setActive] = useState(groups[0][0]);
  const meta = ITEM_GROUPS[active];
  return (
    <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
      <nav aria-label="Homepage sections" className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible -mx-1 px-1 pb-1">
        {groups.map(([key, g]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActive(key)}
            className={`shrink-0 flex items-center justify-between gap-3 h-10 px-3 rounded-md text-left text-[14px] cursor-pointer transition-colors ${
              active === key ? "bg-surface border border-line text-ink font-medium" : "text-muted hover:text-ink border border-transparent"
            }`}
          >
            <span className="whitespace-nowrap">{g.label}</span>
            <span className="text-[12px] text-muted font-mono">{(itemsByGroup[key] || []).length}</span>
          </button>
        ))}
      </nav>
      <section>
        <div className="mb-4">
          <h2 className="text-[17px] font-semibold text-ink">{meta.label}</h2>
          <p className="text-[14px] text-muted">{meta.hint}</p>
        </div>
        <ResourceManager
          key={active}
          resource="items"
          group={active}
          fieldsOverride={meta.fields}
          richText={meta.richText}
          initialRows={itemsByGroup[active] || []}
          emptyIcon="LayoutGrid"
          addLabel={active === "faq" ? "Add question" : "Add block"}
          emptyText={active === "faq" ? "Add a question and answer. The FAQ section appears on the website when there is at least one." : "Add the first block for this section."}
        />
      </section>
    </div>
  );
}

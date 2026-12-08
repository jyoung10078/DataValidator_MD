"use client";

import { useState, useRef, KeyboardEvent } from "react";
import type { useSchemaConfig } from "@/hooks/useSchemaConfig";

type SchemaConfigHook = ReturnType<typeof useSchemaConfig>;

interface Props {
  hook: SchemaConfigHook;
  open: boolean;
  onClose: () => void;
}

function TagInput({
  label,
  hint,
  items,
  onAdd,
  onRemove,
}: {
  label: string;
  hint: string;
  items: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function commit() {
    const val = draft.trim();
    if (val) {
      onAdd(val);
      setDraft("");
    }
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && draft === "" && items.length > 0) {
      onRemove(items[items.length - 1]);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <p className="text-xs text-gray-400 mb-2">{hint}</p>
      <div
        className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-gray-200 bg-white min-h-[42px] cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {items.map((item) => (
          <span
            key={item}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-medium"
          >
            {item}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(item);
              }}
              className="text-blue-500 hover:text-blue-800 leading-none"
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          onBlur={commit}
          className="flex-1 min-w-[120px] text-sm outline-none bg-transparent"
          placeholder={items.length === 0 ? "Type and press Enter…" : ""}
        />
      </div>
    </div>
  );
}

export function SchemaConfigPanel({ hook, open, onClose }: Props) {
  const { config, addRequiredField, removeRequiredField, addDatePattern, removeDatePattern, resetConfig } = hook;

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/20 z-30"
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className="fixed top-0 right-0 h-full w-96 bg-white shadow-2xl z-40 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900">Schema Config</h2>
            <p className="text-xs text-gray-400 mt-0.5">Persisted in your browser</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          <TagInput
            label="Required fields"
            hint="Only these fields will be checked for empty values. Leave blank to check all fields."
            items={config.requiredFields}
            onAdd={addRequiredField}
            onRemove={removeRequiredField}
          />
          <TagInput
            label="Date field patterns"
            hint="Column names containing these substrings will be checked for date format. Leave blank to use defaults (date, dob, dos, discharge, admit)."
            items={config.dateFieldPatterns}
            onAdd={addDatePattern}
            onRemove={removeDatePattern}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <button
            onClick={resetConfig}
            className="text-sm text-gray-400 hover:text-red-600 transition-colors"
          >
            Reset to defaults
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-700 transition-colors"
          >
            Done
          </button>
        </div>
      </aside>
    </>
  );
}

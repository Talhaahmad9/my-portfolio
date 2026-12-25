"use client";

import { flushSync } from "react-dom";
import { newRowId, type CaseStudyForm } from "@/lib/admin/project-form";
import { LOOP_KEYS, type LoopKey } from "@/lib/cms/loop-keys";

const INPUT =
  "mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm font-normal text-neutral-200 focus:border-amber-500 focus:outline-none";
// Inputs inherit their font, so this styles the words and not the box.
const LABEL = "block text-xs font-semibold text-neutral-400";
const ROW_BUTTON =
  "rounded-md border border-neutral-700 px-2 py-1 text-xs text-neutral-300 hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500 disabled:opacity-40";

interface RowField<R> {
  key: Exclude<keyof R & string, "id">;
  label: string;
  multiline?: boolean;
}

interface RowListProps<R> {
  title: string;
  noun: string;
  fields: RowField<R>[];
  rows: R[];
  onChange: (rows: R[]) => void;
}

// The rows are redrawn first, so the button or box being focused is in its new place.
function changeThenFocus(change: () => void, selector: string): void {
  flushSync(change);
  document.querySelector<HTMLElement>(selector)?.focus();
}

function RowList<R extends { id: string }>({ title, noun, fields, rows, onChange }: RowListProps<R>) {
  const addId = `add-${noun}`;

  const add = () => {
    const id = newRowId();
    const empty = Object.fromEntries(fields.map((f) => [f.key, ""]));
    changeThenFocus(() => onChange([...rows, { id, ...empty } as unknown as R]), `[data-row="${id}"] input`);
  };

  const move = (index: number, step: -1 | 1) => {
    const next = [...rows];
    const [row] = next.splice(index, 1);
    next.splice(index + step, 0, row);
    // Stay on the same button. At either end it is disabled, so use the other one.
    const own = step === -1 ? "up" : "down";
    const other = step === -1 ? "down" : "up";
    const atEnd = index + step === 0 || index + step === next.length - 1;
    changeThenFocus(() => onChange(next), `[data-row="${row.id}"] [data-move="${atEnd ? other : own}"]`);
  };

  return (
    <fieldset className="space-y-3">
      <legend className="text-xs font-bold uppercase tracking-wider text-neutral-200">{title}</legend>

      {rows.map((row, index) => {
        const name = `${noun} ${index + 1}`;
        return (
          <div key={row.id} data-row={row.id} role="group" aria-label={name} className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold capitalize text-neutral-300">{name}</span>
              <div className="flex gap-2">
                <button type="button" data-move="up" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${name} up`} className={ROW_BUTTON}>
                  Up
                </button>
                <button type="button" data-move="down" disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${name} down`} className={ROW_BUTTON}>
                  Down
                </button>
                <button
                  type="button"
                  onClick={() => changeThenFocus(() => onChange(rows.filter((other) => other.id !== row.id)), `#${addId}`)}
                  aria-label={`Remove ${name}`}
                  className={ROW_BUTTON}
                >
                  Remove
                </button>
              </div>
            </div>

            {fields.map((field) => {
              const props = {
                value: row[field.key] as string,
                "aria-label": `${name} ${field.label.toLowerCase()}`,
                className: INPUT,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                  onChange(rows.map((other) => (other.id === row.id ? { ...other, [field.key]: e.target.value } : other))),
              };
              return (
                <label key={field.key} className="block">
                  <span className={LABEL}>{field.label}</span>
                  {field.multiline ? <textarea rows={3} {...props} /> : <input type="text" {...props} />}
                </label>
              );
            })}
          </div>
        );
      })}

      <button id={addId} type="button" onClick={add} className={ROW_BUTTON}>
        + Add {noun}
      </button>
    </fieldset>
  );
}

interface CaseStudyTabProps {
  value: CaseStudyForm;
  loopKey: LoopKey | "";
  onChange: (value: CaseStudyForm) => void;
  onLoopKeyChange: (loopKey: LoopKey | "") => void;
}

export default function CaseStudyTab({ value, loopKey, onChange, onLoopKeyChange }: CaseStudyTabProps) {
  return (
    <div className="space-y-6 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6">
      <label className="block">
        <span className={LABEL}>Loop</span>
        <select aria-label="Loop" value={loopKey} onChange={(e) => onLoopKeyChange(e.target.value as LoopKey | "")} className={INPUT}>
          <option value="">None: use the uploaded picture</option>
          {LOOP_KEYS.map((key) => (
            <option key={key} value={key}>
              {key}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className={LABEL}>Lead</span>
        <textarea aria-label="Lead" rows={3} value={value.lead} onChange={(e) => onChange({ ...value, lead: e.target.value })} className={INPUT} />
      </label>

      <RowList
        title="Steps"
        noun="step"
        fields={[{ key: "title", label: "Title" }, { key: "text", label: "Text", multiline: true }]}
        rows={value.steps}
        onChange={(steps) => onChange({ ...value, steps })}
      />
      <RowList
        title="Sections"
        noun="section"
        fields={[{ key: "heading", label: "Heading" }, { key: "text", label: "Text", multiline: true }]}
        rows={value.sections}
        onChange={(sections) => onChange({ ...value, sections })}
      />
      <RowList
        title="Facts"
        noun="fact"
        fields={[{ key: "label", label: "Label" }, { key: "value", label: "Value" }]}
        rows={value.facts}
        onChange={(facts) => onChange({ ...value, facts })}
      />
    </div>
  );
}

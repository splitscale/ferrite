"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { useEditable } from "@/registry/ferrite/hooks/use-editable";
import { EditableContext } from "@/registry/ferrite/lib/contexts/editable";
import { cn } from "@/registry/ferrite/lib/utils";

export interface EditableProps extends Omit<ComponentProps<"div">, "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onValueCommit?: (value: string) => void;
  onCancel?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function Editable({
  className,
  value,
  defaultValue = "",
  onValueChange,
  onValueCommit,
  onCancel,
  placeholder = "Click to edit",
  disabled = false,
  ...props
}: EditableProps) {
  const [committedInner, setCommittedInner] = useState(defaultValue);
  const [draft, setDraft] = useState(defaultValue);
  const [editing, setEditing] = useState(false);
  const committed = value ?? committedInner;

  const start = () => {
    if (disabled) return;
    setDraft(committed);
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    setCommittedInner(draft);
    onValueChange?.(draft);
    onValueCommit?.(draft);
  };

  const cancel = () => {
    setEditing(false);
    onCancel?.(committed);
  };

  return (
    <EditableContext
      value={{
        value: editing ? draft : committed,
        editing,
        placeholder,
        disabled,
        start,
        commit,
        cancel,
        setDraft,
      }}
    >
      <div
        data-slot="editable"
        data-editing={editing ? "" : undefined}
        className={cn("inline-flex max-w-full", className)}
        {...props}
      />
    </EditableContext>
  );
}

export function EditablePreview({ className, ...props }: ComponentProps<"span">) {
  const { value, editing, placeholder, disabled, start } = useEditable();
  if (editing) return null;
  return (
    <span
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      data-slot="editable-preview"
      onClick={start}
      onFocus={start}
      className={cn(
        "inline-block max-w-full cursor-text truncate rounded-sm px-1 text-body outline-none transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
        value ? "text-fg" : "text-fg-muted",
        disabled && "cursor-not-allowed text-fg-disabled hover:bg-transparent",
        className,
      )}
      {...props}
    >
      {value || placeholder}
    </span>
  );
}

export function EditableInput({ className, ...props }: ComponentProps<"input">) {
  const { value, editing, placeholder, commit, cancel, setDraft } = useEditable();
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) field.current?.focus();
  }, [editing]);

  if (!editing) return null;
  return (
    <input
      ref={field}
      type="text"
      data-slot="editable-input"
      value={value}
      placeholder={placeholder}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "Escape") {
          event.preventDefault();
          cancel();
        }
      }}
      className={cn(
        "min-w-0 rounded-sm border border-border-strong bg-surface-raised px-1 text-body text-fg outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}

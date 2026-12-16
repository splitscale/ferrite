import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import {
  createContext,
  use,
  useState,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
} from "react";
import { cn } from "@/registry/ferrite/lib/cn";

const DEFAULT_SEPARATOR = /[,\n\r]/;

interface TagsInputContextValue {
  values: readonly string[];
  disabled: boolean;
  separator: RegExp;
  addOnBlur: boolean;
  addOnPaste: boolean;
  add: (items: readonly string[]) => void;
  remove: (index: number) => void;
}

const TagsInputContext = createContext<TagsInputContextValue | null>(null);

function useTagsInput() {
  const context = use(TagsInputContext);
  if (!context) throw new Error("TagsInput parts must be rendered inside TagsInput");
  return context;
}

export const tagsInputVariants = cva(
  "flex min-h-[var(--frte-control-height-md)] w-full min-w-0 items-center rounded-sm border bg-surface-raised px-1 py-0.5 text-body text-fg transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  {
    variants: {
      intent: {
        none: "border-border-strong",
        primary: "border-primary",
        success: "border-success",
        warning: "border-warning",
        danger: "border-danger",
      },
    },
    defaultVariants: { intent: "none" },
  },
);

export interface TagsInputProps
  extends Omit<ComponentProps<"div">, "onChange" | "defaultValue">,
    VariantProps<typeof tagsInputVariants> {
  values?: readonly string[];
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  separator?: RegExp;
  addOnBlur?: boolean;
  addOnPaste?: boolean;
  disabled?: boolean;
}

export function TagsInput({
  className,
  intent,
  values,
  defaultValues = [],
  onValuesChange,
  separator = DEFAULT_SEPARATOR,
  addOnBlur = false,
  addOnPaste = true,
  disabled = false,
  ...props
}: TagsInputProps) {
  const [inner, setInner] = useState<readonly string[]>(defaultValues);
  const current = values ?? inner;

  const update = (next: string[]) => {
    setInner(next);
    onValuesChange?.(next);
  };

  return (
    <TagsInputContext
      value={{
        values: current,
        disabled,
        separator,
        addOnBlur,
        addOnPaste,
        add: (items) => items.length > 0 && update([...current, ...items]),
        remove: (index) => update(current.filter((_, position) => position !== index)),
      }}
    >
      <div
        data-slot="tags-input"
        aria-disabled={disabled || undefined}
        className={cn(tagsInputVariants({ intent }), className)}
        {...props}
      />
    </TagsInputContext>
  );
}

export function TagsInputList({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="tags-input-list"
      className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-1", className)}
      {...props}
    />
  );
}

export function TagsInputItem({
  className,
  value,
  index,
  children,
  ...props
}: Omit<ComponentProps<"span">, "value"> & { value: string; index: number }) {
  const { disabled, remove } = useTagsInput();
  return (
    <span
      data-slot="tags-input-item"
      className={cn(
        "inline-flex items-center gap-1 rounded-xs bg-surface-active px-1.5 text-body-sm text-fg",
        className,
      )}
      {...props}
    >
      {children ?? value}
      <button
        type="button"
        data-slot="tags-input-item-remove"
        disabled={disabled}
        aria-label={`Remove ${value}`}
        onClick={() => remove(index)}
        className="inline-flex cursor-pointer items-center rounded-xs text-fg-muted outline-none hover:text-fg focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    </span>
  );
}

export function TagsInputInput({ className, ...props }: ComponentProps<"input">) {
  const { values, disabled, separator, addOnBlur, addOnPaste, add, remove } = useTagsInput();
  const [draft, setDraft] = useState("");

  const split = (text: string) =>
    text
      .split(separator)
      .map((part) => part.trim())
      .filter(Boolean);

  const flush = () => {
    add(split(draft));
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      flush();
    } else if (event.key === "Backspace" && draft === "" && values.length > 0) {
      remove(values.length - 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (addOnPaste && separator.test(text)) {
      event.preventDefault();
      add(split(text));
    }
  };

  return (
    <input
      data-slot="tags-input-input"
      value={draft}
      disabled={disabled}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onBlur={() => addOnBlur && flush()}
      className={cn(
        "h-5 min-w-16 flex-1 bg-transparent px-1 text-body text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import {
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useTagsInput } from "@/registry/ferrite/hooks/use-tags-input";
import { useTagsInputState } from "@/registry/ferrite/hooks/use-tags-input-state";
import { DEFAULT_SEPARATOR, NO_TAG, nextActiveTag, splitDraft, splitTags } from "@/registry/ferrite/lib/helpers/tags-input";
import { TagsInputContext } from "@/registry/ferrite/lib/contexts/tags-input";
import { cn } from "@/registry/ferrite/lib/utils";

export const tagsInputVariants = cva(
  "flex min-h-[var(--frte-control-height-md)] w-full min-w-0 cursor-text flex-wrap items-center gap-0.5 rounded-sm border bg-surface-raised p-px text-body text-fg transition-colors duration-[var(--frte-duration-fast)] ease-[var(--frte-ease)] has-[input:focus]:outline-2 has-[input:focus]:outline-offset-1 has-[input:focus]:outline-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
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
  allowDuplicates?: boolean;
  disabled?: boolean;
}

export function TagsInput({
  className,
  intent,
  values,
  defaultValues = [],
  onValuesChange,
  separator = DEFAULT_SEPARATOR,
  addOnBlur = true,
  addOnPaste = true,
  allowDuplicates = false,
  disabled = false,
  children,
  onPointerDown,
  ...props
}: TagsInputProps) {
  const { context, announcement } = useTagsInputState({
    values,
    defaultValues,
    onValuesChange,
    separator,
    addOnBlur,
    addOnPaste,
    allowDuplicates,
    disabled,
  });

  const focusInput = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || target.closest("input, button, a")) return;
    event.preventDefault();
    context.inputRef.current?.focus();
  };

  return (
    <TagsInputContext value={context}>
      <div
        data-slot="tags-input"
        role="group"
        aria-disabled={disabled || undefined}
        className={cn(tagsInputVariants({ intent }), className)}
        onPointerDown={focusInput}
        {...props}
      >
        {children}
        <span role="status" className="sr-only">
          {announcement}
        </span>
      </div>
    </TagsInputContext>
  );
}

export function TagsInputList({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="tags-input-list" className={cn("contents", className)} {...props} />;
}

export function TagsInputItem({
  className,
  value,
  index,
  children,
  ...props
}: Omit<ComponentProps<"span">, "value"> & { value: string; index: number }) {
  const { activeIndex, duplicateIndex, disabled, remove, setActiveIndex } = useTagsInput();
  return (
    <span
      data-slot="tags-input-item"
      data-active={activeIndex === index || undefined}
      data-duplicate={duplicateIndex === index || undefined}
      title={value}
      onPointerDown={() => setActiveIndex(index)}
      className={cn(
        "inline-flex h-6 min-w-0 max-w-full cursor-default items-center rounded-xs bg-surface-active pl-2 text-body-sm text-fg transition-colors duration-[var(--frte-duration-fast)] data-[active]:bg-primary data-[active]:text-on-intent data-[duplicate]:bg-warning data-[duplicate]:text-on-warning",
        className,
      )}
      {...props}
    >
      <span className="truncate">{children ?? value}</span>
      <button
        type="button"
        data-slot="tags-input-item-remove"
        tabIndex={-1}
        disabled={disabled}
        aria-label={`Remove ${value}`}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => remove(index)}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-xs opacity-70 outline-none hover:bg-surface-active hover:opacity-100 disabled:cursor-not-allowed"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  );
}

export function TagsInputInput({ className, placeholder, onKeyDown, ...props }: Omit<ComponentProps<"input">, "ref">) {
  const { values, activeIndex, disabled, separator, addOnBlur, addOnPaste, inputRef, add, remove, setActiveIndex } =
    useTagsInput();
  const [draft, setDraft] = useState("");

  const commit = () => {
    add(splitTags({ text: draft, separator }));
    setDraft("");
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { complete, rest } = splitDraft({ text: event.target.value, separator });
    if (complete.length > 0) add(complete);
    setDraft(rest);
    setActiveIndex(NO_TAG);
  };

  const moveBetweenTags = (event: KeyboardEvent<HTMLInputElement>) => {
    const isInTags = activeIndex !== NO_TAG;
    const isAtStart = event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === 0;
    const canEnterTags = event.key === "ArrowLeft" && isAtStart && values.length > 0;
    if (!isInTags && !canEnterTags) return;
    event.preventDefault();
    setActiveIndex(nextActiveTag({ key: event.key, activeIndex, count: values.length }));
  };

  const deleteTag = (event: KeyboardEvent<HTMLInputElement>) => {
    if (activeIndex !== NO_TAG) {
      event.preventDefault();
      remove(activeIndex);
    } else if (event.key === "Backspace" && draft === "" && values.length > 0) {
      setActiveIndex(values.length - 1);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    if (event.key === "Enter" && draft.trim() !== "") {
      event.preventDefault();
      commit();
    }
    if (event.key === "Escape" && activeIndex !== NO_TAG) setActiveIndex(NO_TAG);
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) moveBetweenTags(event);
    if (event.key === "Backspace" || event.key === "Delete") deleteTag(event);
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const text = event.clipboardData.getData("text");
    if (!addOnPaste || text.search(separator) === NO_TAG) return;
    event.preventDefault();
    add(splitTags({ text: draft + text, separator }));
    setDraft("");
  };

  const handleBlur = () => {
    setActiveIndex(NO_TAG);
    if (addOnBlur && draft.trim() !== "") commit();
  };

  return (
    <input
      data-slot="tags-input-input"
      ref={inputRef}
      value={draft}
      disabled={disabled}
      autoComplete="off"
      enterKeyHint="done"
      placeholder={values.length === 0 ? placeholder : undefined}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      onBlur={handleBlur}
      className={cn(
        "h-6 min-w-12 max-w-full flex-1 [field-sizing:content] bg-transparent px-1.5 text-body text-fg outline-none placeholder:text-fg-muted disabled:cursor-not-allowed",
        activeIndex !== NO_TAG && "caret-transparent",
        className,
      )}
      {...props}
    />
  );
}

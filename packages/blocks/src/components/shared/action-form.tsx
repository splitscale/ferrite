import { Check, X } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { Button, cn } from "@splitscale/ferrite";
import type { ActionCheck } from "@/lib/types/workspace";

export type ActionFormProps = {
  target: string;
  submitLabel: string;
  checks: readonly ActionCheck[];
  onSubmit: () => void;
  children?: ReactNode;
};

export function ActionForm({ target, submitLabel, checks, onSubmit, children }: ActionFormProps) {
  const canSubmit = checks.every(({ isMet }) => isMet);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) onSubmit();
  };
  return (
    <form data-slot="action-form" onSubmit={submit} className="flex flex-col gap-2">
      {children}
      <ul aria-label="Checks" className="flex flex-col gap-1 text-body-sm">
        {checks.map(({ label, isMet }) => (
          <li key={label} className={cn("flex items-start gap-1.5", isMet ? "text-fg-muted" : "text-danger-text")}>
            {isMet ? (
              <Check aria-label="Met" className="mt-0.5 size-3 shrink-0" />
            ) : (
              <X aria-label="Not met" className="mt-0.5 size-3 shrink-0" />
            )}
            {label}
          </li>
        ))}
      </ul>
      <Button type="submit" intent="primary" disabled={!canSubmit}>
        {submitLabel}
      </Button>
      <p className="text-2xs text-fg-muted">Writes to {target}</p>
    </form>
  );
}

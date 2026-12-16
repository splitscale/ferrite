import { ChevronLeft } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/registry/ferrite/lib/cn";

const MIN_STACK_SIZE = 1;
const BACK_LABEL = "Back";

export interface PanelActions {
  openPanel: (panel: Panel) => void;
  closePanel: () => void;
}

export interface Panel {
  title?: ReactNode;
  renderPanel: (actions: PanelActions) => ReactNode;
}

export interface PanelStackProps {
  stack?: ReadonlyArray<Panel>;
  initialPanel?: Panel;
  onOpen?: (panel: Panel) => void;
  onClose?: (panel: Panel) => void;
  renderActivePanelOnly?: boolean;
  showPanelHeader?: boolean;
  className?: string;
}

type SlideOrigin = "right" | "left" | "none";

function resolveOrigin({ previous, current }: { previous: number; current: number }): SlideOrigin {
  if (current === previous) return "none";
  return current > previous ? "right" : "left";
}

function usePanelStack({ stack, initialPanel }: Pick<PanelStackProps, "stack" | "initialPanel">) {
  const [internalStack, setInternalStack] = useState<ReadonlyArray<Panel>>(
    initialPanel ? [initialPanel] : [],
  );
  const panels = stack ?? internalStack;
  const previousLength = useRef(panels.length);
  const origin = resolveOrigin({ previous: previousLength.current, current: panels.length });

  useEffect(() => {
    previousLength.current = panels.length;
  }, [panels.length]);

  return { panels, origin, setInternalStack, isControlled: stack !== undefined };
}

function PanelLayer({
  origin,
  state,
  children,
}: {
  origin: SlideOrigin;
  state: "active" | "behind";
  children: ReactNode;
}) {
  const [entered, setEntered] = useState(origin === "none");

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const offscreen = origin === "right" ? "translate-x-full" : "-translate-x-full";

  return (
    <div
      data-slot="panel-stack-panel"
      aria-hidden={state === "behind"}
      inert={state === "behind"}
      className={cn(
        "absolute inset-0 flex flex-col bg-surface transition-transform duration-[var(--frte-duration-overlay)] ease-[var(--frte-ease)]",
        state === "behind" && "-translate-x-full",
        state === "active" && !entered && offscreen,
      )}
    >
      {children}
    </div>
  );
}

function PanelHeader({
  title,
  previousTitle,
  onBack,
}: {
  title: ReactNode;
  previousTitle: ReactNode;
  onBack?: () => void;
}) {
  return (
    <div
      data-slot="panel-stack-header"
      className="grid min-h-[var(--frte-control-height-lg)] shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-border bg-surface-raised px-2"
    >
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex max-w-full cursor-pointer items-center gap-1 justify-self-start rounded-sm px-1 py-0.5 text-body text-fg outline-none hover:bg-surface-hover active:bg-surface-active focus-visible:outline-2 focus-visible:outline-focus"
        >
          <ChevronLeft size={16} />
          <span className="truncate">{previousTitle ?? BACK_LABEL}</span>
        </button>
      ) : (
        <span />
      )}
      <span className="truncate text-body font-semibold text-fg">{title}</span>
      <span />
    </div>
  );
}

function PanelStack({
  stack,
  initialPanel,
  onOpen,
  onClose,
  renderActivePanelOnly = true,
  showPanelHeader = true,
  className,
}: PanelStackProps) {
  const { panels, origin, setInternalStack, isControlled } = usePanelStack({
    stack,
    initialPanel,
  });

  const openPanel = (panel: Panel) => {
    if (!isControlled) setInternalStack((current) => [...current, panel]);
    onOpen?.(panel);
  };

  const closePanel = () => {
    const top = panels.at(-1);
    if (!top || panels.length <= MIN_STACK_SIZE) return;
    if (!isControlled) setInternalStack((current) => current.slice(0, -1));
    onClose?.(top);
  };

  const actions: PanelActions = { openPanel, closePanel };
  const activeIndex = panels.length - 1;
  const visible = panels
    .map((panel, index) => ({ panel, index }))
    .filter(({ index }) => !renderActivePanelOnly || index === activeIndex);

  return (
    <div data-slot="panel-stack" className={cn("relative size-full overflow-hidden", className)}>
      {visible.map(({ panel, index }) => (
        <PanelLayer
          key={index}
          origin={index === activeIndex ? origin : "none"}
          state={index === activeIndex ? "active" : "behind"}
        >
          {showPanelHeader ? (
            <PanelHeader
              title={panel.title}
              previousTitle={panels[index - 1]?.title}
              onBack={index > 0 ? closePanel : undefined}
            />
          ) : null}
          <div className="min-h-0 flex-1 overflow-auto">{panel.renderPanel(actions)}</div>
        </PanelLayer>
      ))}
    </div>
  );
}

export { PanelStack };

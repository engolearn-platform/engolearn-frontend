import { ChevronDown, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export const accountActionClass = "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-on-surface hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary";

interface AccountDisclosureProps {
  name?: string;
  description?: string;
  children: (close: () => void) => ReactNode;
}

export function AccountDisclosure({ name, description, children }: AccountDisclosureProps) {
  const [open, setOpen] = useState(false);
  const account = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !account.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  return (
    <div
      ref={account}
      className="relative w-fit"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open || event.key !== "Escape") return;
        event.stopPropagation();
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={name ? `Tài khoản ${name}` : "Tài khoản"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-12 items-center gap-2 rounded-full px-2 text-sm font-semibold text-on-surface hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-primary aria-expanded:bg-learning-mint"
      >
        {description && (
          <span className="hidden min-w-0 max-w-56 flex-col text-right md:flex">
            <span className="truncate text-label-lg">{name}</span>
            <span className="text-label-sm text-on-surface-variant">{description}</span>
          </span>
        )}
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
          <UserRound className="size-4" aria-hidden="true" />
        </span>
        <ChevronDown aria-hidden="true" className={open ? "size-4 rotate-180" : "size-4"} />
      </button>
      <div id={panelId} hidden={!open} className="absolute end-0 top-full z-30 mt-2 w-56 rounded-xl border border-outline-variant bg-surface-container-lowest p-2 shadow-lg motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-150">
        {open && children(() => setOpen(false))}
      </div>
    </div>
  );
}

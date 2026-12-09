import * as React from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@shared/utils";
import LearningNavContent from "./LearningNavContent";
import BrandImage from "@shared/components/BrandImage";

const SIDEBAR_PREFERENCE_KEY = "engolearn:learner-sidebar-compact";

function readPreference(): boolean | null {
  try {
    const value = window.localStorage.getItem(SIDEBAR_PREFERENCE_KEY);
    return value === "compact" ? true : value === "expanded" ? false : null;
  } catch {
    return null;
  }
}

function useDefaultExpanded(): boolean {
  const [expanded, setExpanded] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 48rem)");
    const update = () => setExpanded(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return expanded;
}

interface LearningSidebarProps {
  isAuthenticated: boolean;
}

export default function LearningSidebar({
  isAuthenticated,
}: LearningSidebarProps) {
  const [compactOverride, setCompactOverride] = React.useState<boolean | null>(
    readPreference,
  );
  const defaultExpanded = useDefaultExpanded();
  const compact = compactOverride ?? !defaultExpanded;

  const toggleCompact = () => {
    const nextCompact = !compact;
    setCompactOverride(nextCompact);
    try {
      window.localStorage.setItem(
        SIDEBAR_PREFERENCE_KEY,
        nextCompact ? "compact" : "expanded",
      );
    } catch {
      // The shell remains usable when browser storage is unavailable.
    }
  };

  return (
    <aside
      aria-label="Thanh điều hướng học tập"
      className={cn(
        "relative z-30 hidden h-dvh shrink-0 flex-col border-r border-app-shell-divider bg-surface-container-lowest transition-[width] duration-200 md:flex",
        compact ? "w-18" : "w-64",
      )}
    >
      <div
        className={cn(
          "flex h-16 shrink-0 items-center",
          compact ? "justify-center" : "gap-2 px-4",
        )}
      >
        {!compact && <Link
          to="/"
          aria-label="EngoLearn, trang chủ"
          className="flex min-w-0 flex-1 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
        >
          <BrandImage className="h-auto w-36 max-w-full object-contain" />
        </Link>}
        <button
          id="learning-sidebar-toggle"
          type="button"
          aria-label={
            compact ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"
          }
          aria-expanded={!compact}
          title={compact ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
          onClick={toggleCompact}
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
        >
          {compact ? <PanelLeftOpen className="size-5" aria-hidden="true" /> : <PanelLeftClose className="size-5" aria-hidden="true" />}
        </button>
      </div>

      <LearningNavContent
        compact={compact}
        isAuthenticated={isAuthenticated}
        showAccount={false}
      />
    </aside>
  );
}

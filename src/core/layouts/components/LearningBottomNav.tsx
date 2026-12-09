import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/core/components/shadcn/dialog";
import type { RefObject } from "react";
import LearningNavContent from "./LearningNavContent";
import BrandImage from "@shared/components/BrandImage";

interface LearningBottomNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  isAuthenticated: boolean;
}

export default function LearningBottomNav({
  open,
  onOpenChange,
  triggerRef,
  isAuthenticated,
}: LearningBottomNavProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (triggerRef.current?.offsetParent !== null) triggerRef.current?.focus();
        }}
        className="!fixed !left-0 !top-0 !h-dvh !w-[min(16rem,calc(100vw-2rem))] !max-w-none !translate-x-0 !translate-y-0 !rounded-none !border-0 !border-r !border-app-shell-divider !p-0 !duration-200 data-[state=open]:!slide-in-from-left data-[state=closed]:!slide-out-to-left"
      >
        <div className="flex h-full min-h-0 flex-col bg-surface-container-lowest">
          <div className="flex h-16 shrink-0 flex-col justify-center px-4 pr-14">
            <DialogTitle><span className="sr-only">EngoLearn</span><BrandImage className="h-auto w-36 object-contain" /></DialogTitle>
            <DialogDescription className="sr-only">Điều hướng học tập</DialogDescription>
          </div>
          <LearningNavContent
            isAuthenticated={isAuthenticated}
            showAccount={false}
            onNavigate={() => onOpenChange(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

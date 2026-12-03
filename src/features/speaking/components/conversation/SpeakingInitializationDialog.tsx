import { Content } from "@radix-ui/react-dialog";
import { LoaderCircle, Mic } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/core/components/shadcn/button";
import { Dialog, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle } from "@/core/components/shadcn/dialog";

type Props = {
  status: string;
  error: string;
  preparationPath: string;
  onRetry: () => void;
};

export default function SpeakingInitializationDialog({ status, error, preparationPath, onRetry }: Props) {
  return (
    <Dialog open>
      <DialogPortal>
        {/* The learning navigation can render fixed flyouts and tooltips at z-100. */}
        <DialogOverlay className="z-110 bg-black/65 backdrop-blur-sm" />
        <Content
          className="fixed top-1/2 left-1/2 z-120 grid max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto overscroll-contain rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-lg sm:p-6"
          onEscapeKeyDown={event => event.preventDefault()}
          onInteractOutside={event => event.preventDefault()}
        >
          <div className="relative mx-auto grid size-14 place-items-center rounded-full bg-learning-mint text-primary" aria-hidden="true">
            <Mic className="size-6" />
            {!error && <LoaderCircle className="absolute inset-0 size-full motion-safe:animate-spin" strokeWidth={1} />}
          </div>
          <DialogHeader className="sm:text-center">
            <DialogTitle className="text-headline-md leading-snug">Đang chuẩn bị phiên luyện nói</DialogTitle>
            <DialogDescription className="text-base leading-6">
              AI đang chuẩn bị cuộc trò chuyện với bạn. Bạn có thể bắt đầu nói khi hệ thống sẵn sàng.
            </DialogDescription>
          </DialogHeader>
          {error
            ? <p role="alert" className="rounded-xl bg-error/5 p-3 text-center text-sm text-error">{error}</p>
            : <p role="status" className="text-center text-sm font-semibold text-primary">{status}</p>}
          {error && (
            <DialogFooter className="flex-col-reverse sm:justify-center">
              <Button asChild variant="outline" className="min-h-12">
                <Link to={preparationPath} replace>Quay lại trang chuẩn bị</Link>
              </Button>
              <Button className="min-h-12" onClick={onRetry}>Thử lại</Button>
            </DialogFooter>
          )}
        </Content>
      </DialogPortal>
    </Dialog>
  );
}

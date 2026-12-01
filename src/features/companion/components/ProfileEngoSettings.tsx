import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { Button } from "@/core/components/shadcn/button";
import { Card } from "@shared/components/Card";
import { useCompanion } from "@features/companion/state/CompanionProvider";
import { useEngoMotionPreference } from "@features/companion/hooks/useEngoMotionPreference";
import type { EngoMotionPreference } from "@features/companion/hooks/useEngoMotionPreference";

export function ProfileEngoSettings() {
  const { state, loadMemorySettings, setAutomaticMemoryEnabled } = useCompanion();
  const motion = useEngoMotionPreference();
  const [motionError, setMotionError] = useState("");
  useEffect(() => { void loadMemorySettings(); }, [loadMemorySettings]);
  const memoryReady = state.memorySettingsReady;
  const memoryBusy = state.memorySettingsLoading;
  return (
    <Card className="space-y-4 rounded-2xl border-learning-outline bg-white p-5 md:p-6">
      <h2 className="flex items-center gap-3 text-headline-md font-semibold">
        <span className="rounded-xl bg-learning-mint p-2 text-primary"><Settings aria-hidden="true" className="size-5" /></span>
        Cài đặt cá nhân
      </h2>
      <h3 className="text-body-md font-semibold text-on-surface-variant">Bạn đồng hành Engo</h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <p id="profile-engo-memory-label" className="text-body-md font-semibold">Bộ nhớ tự động</p>
            <p id="profile-engo-memory-description" className="text-body-md text-on-surface-variant">Cho phép Engo tự động ghi nhớ thông tin phù hợp từ cuộc trò chuyện.</p>
          </div>
          {memoryReady ? (
            <Button type="button" role="switch" aria-checked={state.automaticMemoryEnabled}
              aria-labelledby="profile-engo-memory-label" aria-describedby="profile-engo-memory-description profile-engo-memory-note"
              disabled={memoryBusy} variant="ghost" size="icon"
              className="h-12 w-14 shrink-0 rounded-xl p-0 hover:bg-transparent"
              onClick={() => void setAutomaticMemoryEnabled(!state.automaticMemoryEnabled)}>
              <span aria-hidden="true" className={`relative block h-7 w-12 rounded-full border transition-colors motion-reduce:transition-none ${state.automaticMemoryEnabled ? "border-primary bg-primary" : "border-outline-variant bg-surface-dim"}`}>
                <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${state.automaticMemoryEnabled ? "translate-x-6" : "translate-x-0.5"} left-0`} />
              </span>
            </Button>
          ) : <span className="flex h-12 w-14 shrink-0 items-center justify-center" aria-hidden="true"><span className="h-7 w-12 rounded-full bg-surface-dim" /></span>}
        </div>
        <p id="profile-engo-memory-note" className="text-label-sm text-on-surface-variant">Tắt bộ nhớ tự động không xóa thông tin đã lưu. Bạn vẫn có thể yêu cầu Engo ghi nhớ hoặc quên thông tin và sử dụng thông tin đã lưu.</p>
        {memoryBusy || (!memoryReady && !state.memorySettingsError) ? <p role="status" className="text-label-sm text-on-surface-variant">{memoryReady ? "Đang lưu…" : "Đang tải cài đặt…"}</p> : null}
        {state.memorySettingsError && <div className="space-y-2"><p role="alert" className="text-body-md text-error">{state.memorySettingsError}</p><Button type="button" variant="outline" disabled={memoryBusy} className="min-h-12" onClick={() => void loadMemorySettings()}>Tải lại cài đặt</Button></div>}
      </div>
      <div className="flex flex-col gap-3 border-t border-learning-outline pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <label htmlFor="profile-engo-motion" className="text-body-md font-semibold">Chuyển động Engo</label>
          <p id="profile-engo-motion-description" className="text-body-md text-on-surface-variant">Điều chỉnh chuyển động của Engo trên trình duyệt này.</p>
        </div>
        <select id="profile-engo-motion" aria-describedby="profile-engo-motion-description" value={motion.preference}
          className="min-h-12 w-full rounded-md border border-learning-outline bg-white px-3 text-body-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary sm:w-auto"
          onChange={event => { setMotionError(motion.savePreference(event.currentTarget.value as EngoMotionPreference) ? "" : "Không thể lưu lựa chọn trên trình duyệt này."); }}>
          <option value="system">Theo hệ thống</option>
          <option value="on">Bật chuyển động</option>
          <option value="off">Tắt chuyển động</option>
        </select>
      </div>
      {motionError && <p role="alert" className="text-body-md text-error">{motionError}</p>}
    </Card>
  );
}

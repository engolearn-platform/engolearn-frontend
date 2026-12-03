import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowRight, BookOpen, Clock3, Mic2, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/core/components/shadcn/button";
import { speakingV2Service, SpeakingV2ApiError } from "@features/speaking/services/speaking-v2.service";
import type { SpeakingAvailability, SpeakingHistorySessionSummary, SpeakingScope, SpeakingSession } from "@features/speaking/types/speaking-v2.types";
import { speakingEntryPath, speakingHistoryUrl } from "@features/speaking/utils/speaking-history-navigation";

const accessMessages: Record<string, string> = {
  LEVEL_TOO_HIGH: "Chủ đề này yêu cầu trình độ cao hơn cấp độ hiện tại của bạn.",
  ITEM_LOCKED: "Hãy hoàn thành mục học trước đó để mở phần luyện nói này.",
  PROFILE_DISABLED: "Chủ đề chưa có hồ sơ Speaking đang hoạt động.",
  PROFILE_RESOURCES_STALE: "Tài nguyên của hồ sơ Speaking cần được cập nhật trước khi bạn có thể luyện nói.",
  CONTEXT_BUDGET_EXCEEDED: "Ngữ cảnh của hồ sơ Speaking vượt giới hạn. Hãy thử lại sau khi hồ sơ được cập nhật.",
  SCOPE_FORBIDDEN: "Bạn chưa thể truy cập phần luyện nói này.",
  DAILY_QUOTA_REACHED: "Bạn đã dùng hết thời lượng luyện nói hôm nay.",
  QUOTA_UNAVAILABLE: "Chưa thể kiểm tra hạn mức luyện nói. Thử lại.",
  QUOTA_NOT_CONFIGURED: "Hạn mức luyện nói chưa được cấu hình.",
};
const sessionSteps = [
  { icon: MessageCircle, title: "Bắt đầu trò chuyện", description: "AI mở lời theo tình huống và vai trò." },
  { icon: Mic2, title: "Thực hành hội thoại", description: "Nói tiếng Anh và xem gợi ý, sửa câu khi có." },
  { icon: Sparkles, title: "Xem kết quả", description: "Xem đánh giá và góp ý sau phiên luyện." },
];
const recentSessionDate = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });
function availabilityReason(reason: string | null) {
  return reason ? accessMessages[reason] ?? "Hiện chưa thể bắt đầu phiên luyện nói mới." : "Chủ đề chưa có hồ sơ Speaking được xuất bản.";
}
function operationError(cause: unknown, fallback: string) {
  if (cause instanceof SpeakingV2ApiError && accessMessages[cause.code]) return accessMessages[cause.code];
  return cause instanceof Error ? cause.message : fallback;
}
function durationLabel(milliseconds: number) {
  const secondsLabel = (value: number) => `${(value / 1000).toFixed(3).replace(/\.?(0+)$/, "")} giây`;
  if (milliseconds < 60_000) return secondsLabel(milliseconds);
  const minutes = Math.floor(milliseconds / 60_000);
  const remainder = milliseconds % 60_000;
  return remainder ? `${minutes} phút ${secondsLabel(remainder)}` : `${minutes} phút`;
}
function scopeMatches(a: SpeakingScope, b: SpeakingScope) {
  return a.type === b.type && a.topicId === b.topicId && a.topicItemId === b.topicItemId;
}
function EntryHistoryRow({ session, returnTo }: { session: SpeakingHistorySessionSummary; returnTo: string }) {
  const statuses: Record<SpeakingSession["assessmentStatus"], string> = {
    PENDING: "Đang chờ đánh giá", FINALIZING: "Đang hoàn tất đánh giá", READY: "Đánh giá đầy đủ", PARTIAL: "Đánh giá một phần", UNAVAILABLE: "Chưa có đánh giá",
  };
  const lifecycle: Record<SpeakingSession["status"], string> = { INITIALIZING: "Đang chuẩn bị", ACTIVE: "Đang diễn ra", CLOSING: "Đang kết thúc", ENDED: "Đã kết thúc" };
  return <article className="flex min-w-0 flex-col gap-2 border-t border-outline-variant py-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><h3 className="truncate font-semibold text-on-surface">{session.context.title}</h3>
      <p className="mt-1 flex flex-wrap gap-x-3 text-sm leading-6 text-on-surface-variant">
        <time dateTime={session.createdAt}>{recentSessionDate.format(new Date(session.createdAt))}</time>
        <span>{session.committedTurnCount} lượt</span><span>{durationLabel(session.speechDurationMs)} nói</span><span>{lifecycle[session.status]}</span><span>{statuses[session.assessmentStatus]}</span>
      </p>
    </div>
    <Link className="inline-flex min-h-11 shrink-0 items-center gap-1 font-semibold text-primary hover:underline" to={`/speaking/sessions/${encodeURIComponent(session.sessionId)}/result`} state={{ returnTo }}>Xem phiên <ArrowRight size={16} aria-hidden="true" /></Link>
  </article>;
}

export function TopicSpeakingEntry() {
  const { topicId = "" } = useParams();
  return <SpeakingEntry key={`TOPIC:${topicId}`} scope={{ type: "TOPIC", topicId, topicItemId: null }} />;
}

export function ItemSpeakingEntry() {
  const { topicId = "", itemId = "" } = useParams();
  return <SpeakingEntry key={`TOPIC_ITEM:${topicId}:${itemId}`} scope={{ type: "TOPIC_ITEM", topicId, topicItemId: itemId }} />;
}

export function SpeakingEntry({ scope: scopeInput }: { scope: SpeakingScope }) {
  const { type, topicId, topicItemId } = scopeInput;
  const scope = useMemo(() => ({ type, topicId, topicItemId }), [type, topicId, topicItemId]);
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [availability, setAvailability] = useState<SpeakingAvailability | null>(null);
  const [active, setActive] = useState<SpeakingSession | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityError, setAvailabilityError] = useState("");
  const [history, setHistory] = useState<SpeakingHistorySessionSummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [busy, setBusy] = useState(false);
  const [operationErrorText, setOperationErrorText] = useState("");
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const [historyRetry, setHistoryRetry] = useState(0);
  const mounted = useRef(true);
  const rawReturnTo = search.get("from");
  const returnTo = rawReturnTo?.startsWith("/") && !rawReturnTo.startsWith("//")
    ? rawReturnTo : `/topics/${encodeURIComponent(scope.topicId)}`;
  const entryPath = speakingEntryPath(scope);
  const preparationPath = rawReturnTo === returnTo
    ? `${entryPath}?${new URLSearchParams({ from: returnTo })}`
    : entryPath;
  const historyLink = speakingHistoryUrl({ kind: "exact", scope, page: 0, origin: entryPath });
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const load = useCallback(() => {
    const controller = new AbortController();
    let current = true;
    setAvailabilityLoading(true); setAvailabilityError(""); setAvailability(null); setActive(null);
    void (async () => {
      try {
        const next = await speakingV2Service.availability(scope, controller.signal);
        if (!current || controller.signal.aborted) return;
        setAvailability(next);
        if (next.activeSession) {
          const session = await speakingV2Service.get(next.activeSession.sessionId, controller.signal);
          if (current && !controller.signal.aborted) setActive(session);
        } else setActive(null);
      } catch (cause) {
        if (current && !controller.signal.aborted) setAvailabilityError(
          cause instanceof SpeakingV2ApiError && accessMessages[cause.code] ? accessMessages[cause.code] : "Không thể tải điều kiện luyện nói. Hãy thử lại.",
        );
      } finally { if (current) setAvailabilityLoading(false); }
    })();
    return () => { current = false; controller.abort(); };
  }, [scope]);
  useEffect(() => load(), [load, availabilityRetry]);
  useEffect(() => {
    const controller = new AbortController(); let current = true;
    setHistoryLoading(true); setHistoryError("");
    void speakingV2Service.history(scope, 0, 3, controller.signal).then(page => {
      if (current) setHistory(page.items);
    }).catch(() => {
      if (current && !controller.signal.aborted) setHistoryError("Không tải được lịch sử phiên. Hãy thử lại.");
    }).finally(() => { if (current) setHistoryLoading(false); });
    return () => { current = false; controller.abort(); };
  }, [scope, historyRetry]);

  async function preflightMicrophone() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Trình duyệt này không hỗ trợ micro. Hãy dùng trình duyệt khác.");
    const probe = await navigator.mediaDevices.getUserMedia({ audio: true });
    probe.getTracks().forEach(track => track.stop());
  }
  async function create() {
    if (busy || !availability?.available || availabilityError || availability.activeSession) return;
    setBusy(true); setOperationErrorText("");
    try {
      await preflightMicrophone();
      if (!mounted.current) return;
      const session = await speakingV2Service.create(scope);
      if (!mounted.current) return;
      navigate(`/speaking/sessions/${encodeURIComponent(session.sessionId)}`, { state: { returnTo, preparationPath } });
    } catch (cause) {
      if (!mounted.current) return;
      if (cause instanceof SpeakingV2ApiError && cause.code === "ACTIVE_SESSION_EXISTS" && cause.activeSessionId) {
        setOperationErrorText("Bạn đã có phiên luyện đang mở. Đang tải lại trạng thái phiên để hiển thị lựa chọn phù hợp.");
        setAvailabilityRetry(value => value + 1);
      } else setOperationErrorText(operationError(cause, "Không bắt đầu được phiên."));
    } finally { if (mounted.current) setBusy(false); }
  }
  async function resume() {
    if (!active || busy) return;
    setBusy(true); setOperationErrorText("");
    try {
      const session = await speakingV2Service.resume(active);
      if (!mounted.current) return;
      navigate(`/speaking/sessions/${encodeURIComponent(session.sessionId)}`, { state: { returnTo, preparationPath } });
    } catch (cause) { if (mounted.current) setOperationErrorText(cause instanceof Error ? cause.message : "Không tiếp tục được phiên."); }
    finally { if (mounted.current) setBusy(false); }
  }
  async function replace() {
    if (!active || busy || !availability?.available || availabilityError || !availability.activeSession
      || !window.confirm("Kết thúc phiên đang mở và bắt đầu phiên mới? Nội dung phiên cũ sẽ vẫn có trong lịch sử.")) return;
    setBusy(true); setOperationErrorText("");
    try {
      await preflightMicrophone();
      if (!mounted.current) return;
      const result = await speakingV2Service.replace(scope, active.sessionId, active.controllerEpoch);
      if (!mounted.current) return;
      if ("sessionId" in result && result.status === "REPLACING") {
        setOperationErrorText("Phiên cũ đang kết thúc. Tải lại sau ít giây để bắt đầu phiên mới."); return;
      }
      navigate(`/speaking/sessions/${encodeURIComponent(result.sessionId)}`, { state: { returnTo, preparationPath } });
    } catch (cause) {
      if (!mounted.current) return;
      setOperationErrorText(cause instanceof SpeakingV2ApiError && cause.activeSessionId
        ? "Bạn đang có một phiên khác. Tiếp tục phiên đó hoặc thử lại sau khi kết thúc." : operationError(cause, "Không thay phiên được."));
    } finally { if (mounted.current) setBusy(false); }
  }

  const preview = availability?.preview;
  const suggestedTopics = preview?.suggestedTopics.filter(Boolean) ?? [];
  const scopedActive = active && scopeMatches(active.scope, scope);
  const activeTitle = active?.context.title;
  const maxSession = availability?.limits?.maxSessionMs;
  return <main className="mx-auto grid w-full max-w-7xl content-start gap-5 px-5 py-6 sm:gap-6 sm:py-8">
    <nav aria-label="Đường dẫn trang" className="text-sm text-on-surface-variant">
      <Link to="/" className="hover:text-primary">Trang chủ</Link><span aria-hidden="true"> / </span>
      <Link to={returnTo} className="hover:text-primary">{preview?.topicTitle || "Chủ đề"}</Link>
      {scope.type === "TOPIC_ITEM" && <><span aria-hidden="true"> / </span><span>{preview?.topicItemTitle || preview?.title || "Mục học"}</span></>}
      <span aria-hidden="true"> / </span><span aria-current="page" className="text-on-surface">Speaking</span>
    </nav>
    <header className="grid gap-2">
      <p className="text-label-md font-semibold tracking-wide text-primary">SPEAKING · {scope.type === "TOPIC_ITEM" ? "MỤC HỌC" : "CHỦ ĐỀ"}</p>
      <h1 className="text-headline-lg font-bold text-on-surface">Sẵn sàng trò chuyện?</h1>
      <p className="max-w-2xl text-body-md leading-6 text-on-surface-variant">Luyện hội thoại tiếng Anh theo tình huống, với gợi ý và sửa câu trong từng lượt nói.</p>
    </header>

    {preview && <section aria-labelledby="scenario-title" className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest">
      <div className="p-5 sm:p-6">
        <div className="flex gap-4"><div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-learning-mint text-primary"><MessageCircle size={24} aria-hidden="true" /></div>
          <div className="min-w-0"><div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-primary"><span>{preview.level}</span><span aria-hidden="true">·</span><span>{scope.type === "TOPIC_ITEM" ? "Luyện theo mục học" : "Luyện theo chủ đề"}</span></div>
            <h2 id="scenario-title" className="mt-1 break-words text-headline-md font-bold text-on-surface">{preview.title}</h2>
            {scope.type === "TOPIC_ITEM" && <p className="mt-1 break-words text-sm text-on-surface-variant">{preview.topicTitle}</p>}
            <p className="mt-2 max-w-3xl break-words leading-6 text-on-surface-variant">{preview.description}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 border-t border-outline-variant">
        <div className="bg-learning-mint/60 p-3 sm:p-4"><p className="text-xs font-semibold uppercase tracking-wide text-primary">Bạn sẽ là</p><p className="mt-1 break-words font-semibold leading-6 text-on-surface">{preview.learnerRole}</p></div>
        <div className="border-l border-outline-variant bg-surface p-3 sm:p-4"><p className="text-xs font-semibold uppercase tracking-wide text-primary">AI sẽ là</p><p className="mt-1 break-words font-semibold leading-6 text-on-surface">{preview.aiRole}</p></div>
      </div>
      {!!suggestedTopics.length && <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant px-5 py-4"><span className="mr-1 text-sm font-semibold text-on-surface">Bạn có thể nói về</span>{suggestedTopics.map(topic => <span key={topic} className="rounded-full bg-learning-mint px-3 py-1.5 text-sm text-primary">{topic}</span>)}</div>}
    </section>}
    {!preview && <section aria-label="Tình huống Speaking" className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
      {availabilityLoading ? <div role="status" className="grid animate-pulse gap-3"><span className="h-5 w-24 rounded bg-surface"/><span className="h-8 max-w-md rounded bg-surface"/><span className="h-5 max-w-2xl rounded bg-surface"/></div>
        : <><h2 className="text-headline-md font-semibold">Tình huống chưa có thông tin xem trước</h2><p className="mt-2 leading-6 text-on-surface-variant">{availabilityError ? "Không tải được thông tin tình huống. Hãy thử tải lại." : "Thông tin tình huống hiện không khả dụng cho phạm vi này."}</p></>}
    </section>}

    <div className="grid items-stretch gap-5 md:grid-cols-[minmax(0,3fr)_minmax(17rem,2fr)]">
      <section aria-labelledby="steps-title" className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
        <h2 id="steps-title" className="text-headline-md font-semibold">Cách luyện nói</h2>
        <ol className="mt-4 grid gap-3">
          {sessionSteps.map(({ icon: StepIcon, title, description }) => (
            <li key={title} className="flex gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-learning-mint text-primary"><StepIcon size={18} aria-hidden="true" /></span>
              <div><h3 className="font-semibold text-on-surface">{title}</h3><p className="text-sm leading-6 text-on-surface-variant">{description}</p></div>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="prepare-title" className="grid gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:p-6">
        <h2 id="prepare-title" className="text-headline-md font-semibold">Chuẩn bị</h2>
        <p className="leading-6 text-on-surface-variant">Chọn nơi yên tĩnh và cho phép sử dụng micro khi bạn bắt đầu. Bạn có thể kết thúc phiên bất cứ lúc nào.</p>
        {maxSession !== undefined && <p className="flex items-center gap-2 rounded-xl bg-surface px-4 py-3 text-sm text-on-surface-variant"><Clock3 size={18} aria-hidden="true" /><span>Thời lượng tối đa: <strong className="text-on-surface">{durationLabel(maxSession)}</strong></span></p>}
        {availabilityError && <div role="alert" className="rounded-xl border border-error/30 bg-error/5 p-3 text-sm leading-6">{availabilityError}<Button variant="outline" className="mt-2 min-h-11" onClick={() => setAvailabilityRetry(value => value + 1)}>Thử lại</Button></div>}
        {operationErrorText && <p role="alert" className="rounded-xl border border-error/30 bg-error/5 p-3 text-sm leading-6">{operationErrorText}</p>}
        {availabilityLoading && <p role="status" className="text-sm text-on-surface-variant">Đang kiểm tra điều kiện luyện nói…</p>}
        {availability && !availability.available && <p role="status" className="rounded-xl bg-learning-note px-4 py-3 text-sm leading-6">{availabilityReason(availability.reason)}</p>}
        {scopedActive && <div className="rounded-xl bg-learning-mint px-4 py-3"><p className="font-semibold text-primary">Bạn có phiên đang mở</p><p className="mt-1 text-sm leading-6 text-on-surface-variant">{activeTitle}. Tiếp tục phiên hoặc xác nhận thay thế để bắt đầu mới.</p></div>}
        {active && !scopedActive && <div role="status" className="rounded-xl bg-learning-note px-4 py-3 text-sm leading-6"><strong>Phiên đang mở thuộc phạm vi khác.</strong> Bạn có thể tiếp tục phiên này: {activeTitle}.</div>}
        <div className="grid gap-2">
          {scopedActive && <Button className="min-h-12 w-full" disabled={busy || availabilityLoading} onClick={() => void resume()}>Tiếp tục phiên</Button>}
          {active && !scopedActive && <Button className="min-h-12 w-full" disabled={busy} onClick={() => void resume()}>Tiếp tục phiên đang mở</Button>}
          {availability?.available && !availability.activeSession && <Button variant="default" className="min-h-12 w-full" disabled={busy || availabilityLoading} onClick={() => void create()}>{busy ? "Đang chuẩn bị…" : "Bắt đầu luyện nói"}</Button>}
          {availability?.available && availability.activeSession && active && <Button variant="outline" className="min-h-12 w-full" disabled={busy || availabilityLoading} onClick={() => void replace()}>{busy ? "Đang chuẩn bị…" : "Thay bằng phiên mới"}</Button>}
          {availability?.available && availability.activeSession && !active && !availabilityLoading && <p role="status" className="text-sm leading-6 text-on-surface-variant">Đang tải thông tin phiên đang mở…</p>}
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-semibold text-primary hover:bg-learning-mint" to={returnTo}><BookOpen size={18} aria-hidden="true" />Quay lại bài học</Link>
        </div>
      </section>
    </div>

    <section aria-labelledby="recent-title" className="rounded-2xl border border-outline-variant bg-surface-container-lowest px-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 py-4"><div><h2 id="recent-title" className="text-headline-md font-semibold">Phiên luyện gần đây</h2><p className="mt-1 text-sm text-on-surface-variant">Lịch sử của phạm vi hiện tại.</p></div><Link className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline md:mr-24 lg:mr-0" to={historyLink}>Xem tất cả <ArrowRight size={16} aria-hidden="true" /></Link></div>
      {historyLoading ? <div role="status" className="grid gap-2 border-t border-outline-variant py-4">
        <span className="sr-only">Đang tải lịch sử…</span>
        <span aria-hidden="true" className="h-4 w-40 max-w-full rounded bg-surface motion-safe:animate-pulse" />
        <span aria-hidden="true" className="h-4 w-64 max-w-full rounded bg-surface motion-safe:animate-pulse" />
      </div>
          : historyError ? <div role="alert" className="border-t border-outline-variant py-4 text-sm text-error">{historyError}<Button variant="outline" className="ml-3 min-h-10" onClick={() => setHistoryRetry(value => value + 1)}>Thử lại</Button></div>
          : history.length ? history.map(session => <EntryHistoryRow key={session.sessionId} session={session} returnTo={entryPath} />)
            : <div className="border-t border-outline-variant py-5"><p className="font-semibold">Chưa có phiên luyện nào</p><p className="mt-1 text-sm leading-6 text-on-surface-variant">Các phiên hoàn thành ở đây sẽ giúp bạn xem lại hội thoại và nhận xét.</p></div>}
    </section>
  </main>;
}

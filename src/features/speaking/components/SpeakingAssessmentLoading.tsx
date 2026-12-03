import { LoaderCircle, Mic } from "lucide-react";

type Props = {
  retrying: boolean;
  takingLonger: boolean;
};

export default function SpeakingAssessmentLoading({ retrying, takingLonger }: Props) {
  return (
    <section aria-labelledby="speaking-assessment-loading-title" className="grid justify-items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest px-5 py-8 text-center sm:py-10">
      <div className="relative grid size-14 place-items-center rounded-full bg-learning-mint text-primary" aria-hidden="true">
        <Mic className="size-6" />
        <LoaderCircle className="absolute inset-0 size-full motion-safe:animate-spin" strokeWidth={1} />
      </div>
      <h2 id="speaking-assessment-loading-title" className="text-headline-md font-semibold leading-snug">Đang hoàn tất đánh giá</h2>
      <p role="status" className="max-w-lg text-base leading-6 text-on-surface-variant">
        Hệ thống đang tổng hợp điểm và nhận xét từ phiên luyện nói của bạn.
        {takingLonger && !retrying && " Quá trình này đang mất nhiều thời gian hơn dự kiến. Kết quả sẽ tự cập nhật khi có."}
      </p>
      {retrying && <p role="alert" className="max-w-lg rounded-xl bg-error/5 px-4 py-3 text-sm leading-6 text-error">
        Chưa thể cập nhật kết quả đánh giá. Hệ thống sẽ tự thử lại. Bạn vẫn có thể xem hội thoại đã lưu.
      </p>}
    </section>
  );
}

import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { useLaunch } from "@/components/use-launch";
import { formatExam, formatScore } from "@/game/engine";
import { useGame } from "@/game/store";
import { MODES, QUESTION_FILTERS } from "@/game/types";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/history")({ component: HistoryPage });

function HistoryPage() {
  const records = useGame((s) => s.records);
  const clearHistory = useGame((s) => s.clearHistory);
  const launch = useLaunch();
  const [ask, setAsk] = useState(false);

  return (
    <Shell>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold">Lưu trên máy này</p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold text-white sm:text-4xl">
            Lịch sử chơi
          </h1>
        </div>
        {records.length > 0 &&
          (ask ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-muted hover:text-white"
                onClick={() => setAsk(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="rounded-lg bg-stamp px-3 py-1.5 text-xs font-bold text-white"
                onClick={() => {
                  clearHistory();
                  setAsk(false);
                }}
              >
                Xác nhận xóa hết
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-muted transition hover:border-stamp/40 hover:text-stamp"
              onClick={() => setAsk(true)}
            >
              Xóa lịch sử
            </button>
          ))}
      </div>

      {records.length === 0 ? (
        <div className="panel mt-6 p-10 text-center">
          <p className="text-base font-bold text-white">Chưa có ván nào được lưu</p>
          <p className="mt-1 text-xs text-muted">Hoàn thành một bộ đề để theo dõi tiến độ và điểm số tại đây.</p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center justify-center rounded-xl bg-paper px-4 py-2 text-xs font-extrabold text-ink hover:opacity-90"
          >
            Bắt đầu chơi ngay →
          </Link>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3">
          {records.map((record) => {
            const mode = MODES.find((item) => item.id === record.mode);
            const filterMeta = record.questionFilter
              ? QUESTION_FILTERS.find((item) => item.id === record.questionFilter)
              : null;
            const pct = Math.round(record.accuracy * 100);
            const tone =
              pct >= 80
                ? "bg-emerald-500/15 text-emerald-700"
                : pct >= 50
                  ? "bg-amber-500/15 text-amber-700"
                  : "bg-rose-500/15 text-rose-700";

            return (
              <li
                key={record.id}
                className="sheet hover-lift flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-ink-soft">
                    <span className="rounded-md bg-stamp/10 px-2 py-0.5 text-stamp">
                      {mode?.name}
                    </span>
                    {filterMeta && (
                      <span className="rounded-md bg-teal-500/15 px-2 py-0.5 text-teal-700">
                        {filterMeta.shortLabel}
                      </span>
                    )}
                    <span className={cn("rounded-md px-2 py-0.5 tabular", tone)}>{pct}% đúng</span>
                    {record.newRecord && (
                      <span className="rounded-md bg-gold px-2 py-0.5 text-[10px] font-extrabold text-gold-ink">
                        Kỷ lục
                      </span>
                    )}
                    <span className="text-[11px] font-medium">
                      {new Date(record.at).toLocaleString("vi-VN")}
                    </span>
                  </div>
                  <p className="mt-1.5 font-serif text-base font-extrabold text-ink sm:text-lg">
                    {record.quizTitle}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-ink-soft">
                    {record.correct}/{record.correct + record.wrong} câu đúng · Chuỗi {record.bestStreak}x
                    {record.mode === "classic" && record.examMax > 0
                      ? ` · Điểm đề ${formatExam(record.exam)}/${formatExam(record.examMax)}`
                      : ""}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="tabular font-serif text-xl font-extrabold text-ink">
                    {formatScore(record.score)}
                  </span>
                  <button
                    type="button"
                    onClick={() => launch(record.quizId, record.mode, record.questionLimit, record.questionFilter)}
                    className="rounded-xl bg-paper-2 px-3.5 py-2 text-xs font-extrabold text-ink transition hover:bg-ink hover:text-white"
                  >
                    Chơi lại
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Shell>
  );
}

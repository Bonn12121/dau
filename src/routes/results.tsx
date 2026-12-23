import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/shell";
import { useLaunch } from "@/components/use-launch";
import { formatClock, formatExam, formatScore, summaryLine } from "@/game/engine";
import { MODES, QUESTION_FILTERS } from "@/game/types";
import { useGame } from "@/game/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/results")({ component: Results });

function Results() {
  const record = useGame((s) => s.lastRun);
  const launch = useLaunch();
  const [open, setOpen] = useState(false);

  if (!record) {
    return (
      <Shell>
        <div className="panel p-8 text-center">
          <h1 className="font-serif text-2xl font-extrabold text-white">Chưa có kết quả ván nào</h1>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-xl bg-paper px-4 py-2 text-xs font-extrabold text-ink"
          >
            Về bàn chơi →
          </Link>
        </div>
      </Shell>
    );
  }

  const mode = MODES.find((item) => item.id === record.mode);
  const filterMeta = record.questionFilter
    ? QUESTION_FILTERS.find((item) => item.id === record.questionFilter)
    : null;
  const answered = record.correct + record.wrong + record.polls;
  const pct = Math.round(record.accuracy * 100);
  const scaledTen = (record.accuracy * 10).toFixed(1);

  return (
    <Shell>
      <div className="sheet fade-up overflow-hidden">
        <div
          className={cn(
            "h-1.5 w-full",
            pct >= 80 ? "bg-[#218838]" : pct >= 50 ? "bg-[#d89e00]" : "bg-[#e21b3c]",
          )}
        />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-ink-soft">
            <span>
              {mode?.name} · {record.quizTitle}
              {filterMeta ? ` · ${filterMeta.shortLabel}` : ""}
            </span>
            {record.newRecord && (
              <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-extrabold text-gold-ink">
                Kỷ lục mới
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h1 className="font-serif text-4xl font-extrabold text-ink sm:text-5xl">
                {scaledTen} <span className="text-xl font-bold text-ink-soft">/ 10 điểm</span>
              </h1>
              <p className="mt-1 text-sm font-medium text-ink-soft">{summaryLine(record.accuracy)}</p>
            </div>
            <div className="rounded-xl bg-paper-2 px-4 py-2.5 text-right">
              <span className="block text-[11px] font-bold uppercase text-ink-soft">Điểm nhịp</span>
              <span className="tabular font-serif text-2xl font-extrabold text-stamp">
                {formatScore(record.score)}
              </span>
            </div>
          </div>

          {/* Accuracy Bar */}
          <div className="mt-6">
            <div className="flex justify-between text-xs font-bold text-ink-soft">
              <span className="text-[#218838]">Đúng {record.correct}</span>
              <span>Chính xác {pct}%</span>
              <span className="text-[#e21b3c]">Sai {record.wrong}</span>
            </div>
            <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[#e21b3c]/20">
              <div
                className="h-full rounded-full bg-[#218838] transition-[width] duration-700 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Stats Grid */}
          <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Stat label="Chuỗi dài nhất" value={`${record.bestStreak}x`} />
            <Stat label="Thời gian" value={formatClock(record.duration / 1000)} />
            <Stat label="TB mỗi câu" value={`${record.avgTime.toFixed(1)}s`} />
            <Stat
              label={record.mode === "classic" && record.examMax > 0 ? "Điểm trọng số" : "Số câu đã làm"}
              value={
                record.mode === "classic" && record.examMax > 0
                  ? `${formatExam(record.exam)}/${formatExam(record.examMax)}`
                  : `${answered} câu`
              }
            />
          </dl>

          {/* Actions */}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => launch(record.quizId, record.mode, record.questionLimit, record.questionFilter)}
              className="tile-btn kahoot-3 min-h-11 rounded-xl text-sm font-extrabold text-white"
            >
              Chơi lại
            </button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="min-h-11 rounded-xl bg-paper-2 text-sm font-bold text-ink transition hover:bg-ink/10"
            >
              {open ? "Ẩn đáp án" : `Xem lại (${record.logs.length} câu)`}
            </button>
            <Link
              to="/"
              className="grid min-h-11 place-items-center rounded-xl bg-ink text-sm font-bold text-white transition hover:opacity-90"
            >
              Về trang chủ
            </Link>
          </div>
        </div>
      </div>

      {open && (
        <ol className="mt-5 grid gap-3">
          {record.logs.map((log, index) => {
            const isCorrect = log.outcome === "correct";
            return (
              <li
                key={`${log.questionId}-${index}`}
                className={cn(
                  "sheet border-l-4 p-4",
                  isCorrect ? "border-l-[#218838]" : "border-l-[#e21b3c]",
                )}
              >
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                  <span className={isCorrect ? "text-[#218838]" : "text-[#e21b3c]"}>
                    {log.kicker ?? `Câu ${index + 1}`} · {isCorrect ? "Đúng" : "Sai"}
                  </span>
                  <span className="tabular text-ink-soft">+{formatScore(log.gained)}</span>
                </div>
                <p className="mt-1.5 whitespace-pre-line font-serif text-base font-bold text-ink">
                  {log.prompt}
                </p>
                <div className="mt-2 space-y-1 text-xs">
                  <p className="text-ink-soft">
                    Bạn chọn: <span className="font-semibold text-ink">{log.given}</span>
                  </p>
                  {!isCorrect && log.outcome !== "neutral" && (
                    <p className="font-bold text-[#218838]">Đáp án đúng: {log.answer}</p>
                  )}
                  {log.explanation && (
                    <p className="mt-1.5 rounded-lg bg-paper-2 px-3 py-2 text-xs leading-relaxed text-ink-soft">
                      {log.explanation}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-paper-2 p-3">
      <dt className="text-[11px] font-semibold text-ink-soft">{label}</dt>
      <dd className="tabular mt-1 font-serif text-lg font-extrabold text-ink">{value}</dd>
    </div>
  );
}

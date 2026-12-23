import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DauIcon } from "@/components/marks";
import { NamePromptModal } from "@/components/name-prompt-modal";
import { Shell } from "@/components/shell";
import { useLaunch } from "@/components/use-launch";
import { filterQuestions, formatScore } from "@/game/engine";
import { BUILTINS } from "@/game/quizzes";
import { bestScore, useGame } from "@/game/store";
import {
  COUNT_OPTIONS,
  DIFFICULTY_LABEL,
  MODES,
  QUESTION_FILTERS,
  type Mode,
  type QuestionFilter,
} from "@/game/types";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/")({ component: Home });

const MODE_COLORS: Record<Mode, string> = {
  classic: "bg-[#1368ce]",
  time: "bg-[#e21b3c]",
  survival: "bg-[#218838]",
  endless: "bg-[#d89e00]",
  admin: "bg-[#7c3aed]",
};

const MODE_BAR: Record<Mode, string> = {
  classic: "from-[#1368ce] to-[#38bdf8]",
  time: "from-[#e21b3c] to-[#fb7185]",
  survival: "from-[#218838] to-[#34d399]",
  endless: "from-[#d89e00] to-[#facc15]",
  admin: "from-[#7c3aed] to-[#c084fc]",
};

const CATEGORY_DOT: Record<string, string> = {
  KHTN: "bg-teal-400",
  "Tin học": "bg-sky-400",
  "Tiếng Anh": "bg-rose-400",
  "Lịch sử": "bg-amber-400",
  "Địa lí": "bg-emerald-400",
  GDCD: "bg-violet-400",
};

function Home() {
  const [mode, setMode] = useState<Mode>("classic");
  const [selectedQuizId, setSelectedQuizId] = useState<string>(BUILTINS[0]!.id);
  const [typeFilter, setTypeFilter] = useState<QuestionFilter>("all");
  const [customCount, setCustomCount] = useState<number | null>(null);
  const [showNameModal, setShowNameModal] = useState(false);
  const records = useGame((s) => s.records);
  const launch = useLaunch();

  const featured = BUILTINS.find((q) => q.id === selectedQuizId) ?? BUILTINS[0]!;
  const modeMeta = MODES.find((item) => item.id === mode)!;
  const totalQ = featured.questions.length;
  const filterCounts: Record<QuestionFilter, number> = {
    all: totalQ,
    mc: filterQuestions(featured.questions, "mc").length,
    tf: filterQuestions(featured.questions, "tf").length,
    short: filterQuestions(featured.questions, "short").length,
  };
  const activeFilter: QuestionFilter = filterCounts[typeFilter] > 0 ? typeFilter : "all";
  const availableQ = filterCounts[activeFilter];
  const hasMultipleTypes =
    [filterCounts.mc, filterCounts.tf, filterCounts.short].filter((n) => n > 0).length >= 2;
  const countOptions: (number | null)[] = [...COUNT_OPTIONS, null];
  const quickQuizzes = BUILTINS.slice(0, 8);
  const activeFilterMeta = QUESTION_FILTERS.find((item) => item.id === activeFilter)!;

  function handleSelectQuiz(quizId: string) {
    const next = BUILTINS.find((q) => q.id === quizId);
    setSelectedQuizId(quizId);
    if (!next) return;
    const nextFiltered = filterQuestions(next.questions, typeFilter).length;
    const nextFilter: QuestionFilter = nextFiltered > 0 ? typeFilter : "all";
    if (nextFilter !== typeFilter) setTypeFilter(nextFilter);
    const nextAvail = nextFilter === "all" ? next.questions.length : nextFiltered;
    if (customCount && customCount >= nextAvail) {
      setCustomCount(null);
    }
  }

  function handleSelectFilter(nextFilter: QuestionFilter) {
    setTypeFilter(nextFilter);
    const nextAvail = filterCounts[nextFilter];
    if (customCount && customCount >= nextAvail) {
      setCustomCount(null);
    }
  }

  function handleStart() {
    setShowNameModal(true);
  }

  function handleConfirmName() {
    setShowNameModal(false);
    launch(featured.id, mode, customCount ?? undefined, activeFilter);
  }

  return (
    <Shell wide>
      <div className="grid items-start gap-7 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Left column: Hero + Quiz Picker + Compact Mode Bar */}
        <div className="space-y-6">
          <div className="fade-up">
            <button
              type="button"
              onClick={() => {
                setSelectedQuizId(BUILTINS[0]!.id);
                setTypeFilter("all");
                setCustomCount(null);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-teal-400/25 bg-teal-400/10 px-3 py-1 text-xs font-bold text-teal-300 transition hover:bg-teal-400/20"
            >
              <span className="size-1.5 rounded-full bg-teal-400" />
              Mới cập nhật · KHTN 9 Cuối kì I (125 câu / 185 lệnh hỏi)
            </button>

            <h1 className="mt-3 font-serif text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              Ôn đề gọn gàng.
              <span className="block bg-gradient-to-r from-gold via-amber-300 to-orange-400 bg-clip-text text-transparent">
                Vào ván ngay.
              </span>
            </h1>
            <p className="mt-2 max-w-lg text-sm text-muted">
              Chọn bộ đề, chọn nhịp chơi và luyện tập liền mạch. Tự động chuyển câu, tính điểm theo tốc độ và chuỗi đúng.
            </p>
          </div>

          {/* Quiz Picker */}
          <section className="panel fade-up p-4" style={{ animationDelay: "50ms" }}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                Chọn bộ đề ({quickQuizzes.length})
              </h2>
              <Link to="/library" className="text-xs font-bold text-gold hover:underline">
                Mở toàn bộ tủ đề →
              </Link>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {quickQuizzes.map((q) => {
                const isSelected = q.id === featured.id;
                const isNew = q.id === "khtn-9-ck1";
                const dot = CATEGORY_DOT[q.category] ?? "bg-muted";
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => handleSelectQuiz(q.id)}
                    className={cn(
                      "group flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all",
                      isSelected
                        ? "border-paper bg-paper text-ink shadow-md"
                        : "border-white/[0.06] bg-white/[0.03] text-white/85 hover:border-white/15 hover:bg-white/[0.07]",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("size-2 shrink-0 rounded-full", dot)} />
                        <span className="truncate text-sm font-bold">{q.title}</span>
                        {isNew && (
                          <span
                            className={cn(
                              "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-extrabold uppercase",
                              isSelected ? "bg-stamp text-white" : "bg-sky-400/20 text-sky-300",
                            )}
                          >
                            Mới
                          </span>
                        )}
                      </div>
                      <span
                        className={cn(
                          "mt-0.5 block text-[11px] font-medium",
                          isSelected ? "text-ink-soft" : "text-muted",
                        )}
                      >
                        {q.category} · {q.questions.length} câu
                      </span>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-xs font-bold transition-transform",
                        isSelected ? "text-ink translate-x-0.5" : "text-muted/50 group-hover:text-white",
                      )}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Compact 5-Mode Selector */}
          <section className="panel fade-up p-4" style={{ animationDelay: "90ms" }}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Chế độ chơi</h2>
              <span className="text-xs font-semibold text-gold">{modeMeta.name}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {MODES.map((item) => {
                const active = mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-all",
                      active
                        ? "border-gold/80 bg-white/[0.1] text-white shadow-sm"
                        : "border-white/[0.06] bg-white/[0.02] text-muted hover:border-white/15 hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 place-items-center rounded-lg text-white shadow-sm",
                        MODE_COLORS[item.id],
                      )}
                    >
                      <DauIcon name={item.id} className="size-4" />
                    </span>
                    <span className="text-xs font-bold leading-tight">{item.name}</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 rounded-lg bg-white/[0.03] px-3 py-2 text-xs text-muted">
              <span className="font-bold text-white">{modeMeta.name}:</span> {modeMeta.blurb}
            </p>
          </section>
        </div>

        {/* Right column: Sticky Launch Sheet */}
        <article
          className="sheet fade-up overflow-hidden lg:sticky lg:top-20"
          style={{ animationDelay: "120ms" }}
        >
          <div className={cn("h-1.5 w-full bg-gradient-to-r", MODE_BAR[mode])} />

          <div className="p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-stamp/10 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-stamp">
                {featured.category}
              </span>
              <span className="rounded-full bg-paper-2 px-2.5 py-0.5 text-[11px] font-bold text-ink-soft">
                {DIFFICULTY_LABEL[featured.difficulty]}
              </span>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-extrabold leading-snug text-ink sm:text-3xl">
              {featured.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{featured.description}</p>

            {/* Question Type Filter */}
            {hasMultipleTypes && (
              <div className="mt-5 rounded-xl bg-paper-2 p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
                  <span>Bộ lọc dạng câu</span>
                  <span className="text-ink">{activeFilterMeta.label}</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {QUESTION_FILTERS.map((item) => {
                    const count = filterCounts[item.id];
                    if (item.id !== "all" && count === 0) return null;
                    const isSelected = activeFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectFilter(item.id)}
                        className={cn(
                          "rounded-lg px-2.5 py-1.5 text-xs font-bold transition",
                          isSelected
                            ? "bg-ink text-white shadow-sm"
                            : "bg-white text-ink hover:bg-ink/10",
                        )}
                      >
                        {item.shortLabel} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Question Count Selector */}
            <div className={cn("rounded-xl bg-paper-2 p-3.5", hasMultipleTypes ? "mt-3" : "mt-5")}>
              <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
                <span>Số lượng câu hỏi</span>
                <span className="text-ink">
                  {customCount === null
                    ? `Trọn bộ (${availableQ} câu)`
                    : `${customCount} câu ngẫu nhiên`}
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {countOptions.map((count) => {
                  if (count !== null && count >= availableQ) return null;
                  const isSelected = customCount === count;
                  return (
                    <button
                      key={count ?? "all"}
                      type="button"
                      onClick={() => setCustomCount(count)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                        isSelected
                          ? "bg-ink text-white shadow-sm"
                          : "bg-white text-ink hover:bg-ink/10",
                      )}
                    >
                      {count === null ? `Tất cả (${availableQ})` : `${count}`}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={handleStart}
              className="tile-btn kahoot-3 mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-extrabold text-white"
            >
              <span>Bắt đầu · {modeMeta.name}</span>
              <span className="opacity-85">
                (
                {activeFilter !== "all" ? `${activeFilterMeta.shortLabel} · ` : ""}
                {customCount ? `${customCount} câu` : `${availableQ} câu`})
              </span>
            </button>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-ink/10 pt-3.5 text-xs">
              <div className="rounded-lg bg-paper-2 px-3 py-2">
                <span className="block text-[11px] font-semibold text-ink-soft">
                  {activeFilter === "all" ? "Ngân hàng đề" : activeFilterMeta.label}
                </span>
                <span className="tabular font-extrabold text-ink">{availableQ} câu hỏi</span>
              </div>
              <div className="rounded-lg bg-paper-2 px-3 py-2">
                <span className="block text-[11px] font-semibold text-ink-soft">Kỷ lục chế độ này</span>
                <span className="tabular font-extrabold text-ink">
                  {formatScore(bestScore(records, featured.id, mode))}
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>

      <NamePromptModal
        open={showNameModal}
        quizId={featured.id}
        onConfirm={handleConfirmName}
        onCancel={() => setShowNameModal(false)}
      />
    </Shell>
  );
}

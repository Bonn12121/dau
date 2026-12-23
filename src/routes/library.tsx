import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Shell } from "@/components/shell";
import { useLaunch } from "@/components/use-launch";
import { filterQuestions, formatScore } from "@/game/engine";
import { allQuizzes } from "@/game/quizzes";
import { parseBundle } from "@/game/schema";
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

export const Route = createFileRoute("/library")({ component: Library });

const ACCENTS = [
  "border-t-[#0ea5e9]",
  "border-t-[#e21b3c]",
  "border-t-[#1368ce]",
  "border-t-[#218838]",
  "border-t-[#d89e00]",
  "border-t-[#7c3aed]",
];

function Library() {
  const custom = useGame((s) => s.custom);
  const records = useGame((s) => s.records);
  const importQuizzes = useGame((s) => s.importQuizzes);
  const deleteQuiz = useGame((s) => s.deleteQuiz);
  const launch = useLaunch();
  const [mode, setMode] = useState<Mode>("classic");
  const [typeFilter, setTypeFilter] = useState<QuestionFilter>("all");
  const [customCount, setCustomCount] = useState<number | null>(null);
  const [cat, setCat] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const quizzes = allQuizzes(custom);
  const cats = useMemo(
    () => ["Tất cả", ...Array.from(new Set(quizzes.map((quiz) => quiz.category)))],
    [quizzes],
  );
  const shown = quizzes.filter((quiz) => {
    if (cat !== "Tất cả" && quiz.category !== cat) return false;
    if (typeFilter !== "all" && filterQuestions(quiz.questions, typeFilter).length === 0) return false;
    if (!q.trim()) return true;
    const term = q.trim().toLowerCase();
    return (
      quiz.title.toLowerCase().includes(term) ||
      quiz.category.toLowerCase().includes(term) ||
      quiz.description.toLowerCase().includes(term)
    );
  });

  return (
    <Shell wide>
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-gold">Tủ đề ôn tập</p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold text-white sm:text-4xl">
            Tất cả bộ đề
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="grid min-h-9 cursor-pointer place-items-center rounded-xl border border-white/10 bg-white/[0.05] px-3.5 text-xs font-bold text-white transition hover:bg-white/[0.12]">
            Nhập JSON
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                try {
                  const parsed = parseBundle(JSON.parse(await file.text()));
                  if ("error" in parsed) setError(parsed.error);
                  else {
                    setError("");
                    importQuizzes(parsed.quizzes);
                  }
                } catch {
                  setError("Tệp không phải JSON.");
                }
              }}
            />
          </label>
          <Link
            to="/studio"
            search={{ id: "" }}
            className="grid min-h-9 place-items-center rounded-xl bg-paper px-3.5 text-xs font-extrabold text-ink transition hover:opacity-90"
          >
            + Soạn đề mới
          </Link>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-stamp/30 bg-stamp/10 px-3.5 py-2 text-xs font-semibold text-stamp">
          {error}
        </p>
      )}

      {/* Unified Compact Toolbar */}
      <div className="panel mt-5 space-y-3 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white/[0.04] p-1">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                  mode === item.id ? "bg-paper text-ink shadow-sm" : "text-muted hover:text-white",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>

          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Tìm theo tên môn hoặc chủ đề..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-white outline-none transition placeholder:text-muted focus:border-gold sm:w-64"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="mr-1 font-semibold text-muted">Dạng câu:</span>
            {QUESTION_FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(item.id)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-bold transition",
                  typeFilter === item.id
                    ? "bg-teal-400 text-ink"
                    : "bg-white/[0.05] text-muted hover:text-white",
                )}
              >
                {item.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 text-xs">
            <span className="mr-1 font-semibold text-muted">Số câu (random):</span>
            {[null, ...COUNT_OPTIONS].map((count) => (
              <button
                key={count ?? "all"}
                type="button"
                onClick={() => setCustomCount(count)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-bold transition",
                  customCount === count
                    ? "bg-gold text-gold-ink"
                    : "bg-white/[0.05] text-muted hover:text-white",
                )}
              >
                {count === null ? "Tất cả" : count}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3">
          {cats.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCat(item)}
              className={cn(
                "rounded-lg px-2.5 py-1 text-xs font-bold transition",
                cat === item
                  ? "bg-gold/15 text-gold ring-1 ring-gold/40"
                  : "text-muted hover:bg-white/[0.05] hover:text-white",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz Grid */}
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((quiz, idx) => {
          const isNew = quiz.id === "khtn-9-ck1";
          const matchedCount = filterQuestions(quiz.questions, typeFilter).length;
          const activeFilterLabel = QUESTION_FILTERS.find((item) => item.id === typeFilter)?.shortLabel;
          return (
            <article
              key={quiz.id}
              style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}
              className={cn(
                "sheet hover-lift fade-up flex flex-col justify-between border-t-4 p-5",
                ACCENTS[idx % ACCENTS.length],
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-paper-2 px-2 py-0.5 text-ink">
                      {quiz.category}
                    </span>
                    {isNew && (
                      <span className="rounded-full bg-stamp px-2 py-0.5 text-[10px] font-extrabold text-white">
                        Mới
                      </span>
                    )}
                  </div>
                  <span className="text-ink-soft">{DIFFICULTY_LABEL[quiz.difficulty]}</span>
                </div>
                <h2 className="mt-2.5 font-serif text-lg font-extrabold leading-snug text-ink">
                  {quiz.title}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                  {quiz.description}
                </p>
              </div>

              <div className="mt-4 border-t border-ink/10 pt-3">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-ink-soft">
                  <span className="tabular font-bold text-ink">
                    {matchedCount} câu
                    {typeFilter !== "all" ? ` · ${activeFilterLabel}` : ""}
                  </span>
                  <span className="tabular">
                    Kỷ lục: {formatScore(bestScore(records, quiz.id, mode))}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => launch(quiz.id, mode, customCount ?? undefined, typeFilter)}
                    className="tile-btn kahoot-3 min-h-9 flex-1 rounded-xl px-3 text-xs font-extrabold text-white"
                  >
                    Chơi ngay{" "}
                    {customCount && customCount < matchedCount ? `(${customCount} câu)` : ""}
                  </button>
                  {!quiz.builtin && (
                    <>
                      <Link
                        to="/studio"
                        search={{ id: quiz.id }}
                        className="grid min-h-9 place-items-center rounded-xl bg-paper-2 px-3 text-xs font-bold text-ink hover:bg-ink/10"
                      >
                        Sửa
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteQuiz(quiz.id)}
                        className="grid min-h-9 place-items-center rounded-xl bg-paper-2 px-3 text-xs font-bold text-stamp hover:bg-stamp/10"
                      >
                        Xóa
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {shown.length === 0 && (
        <div className="panel mt-6 p-8 text-center">
          <p className="text-sm font-semibold text-white">Không tìm thấy bộ đề phù hợp.</p>
          <button
            type="button"
            onClick={() => {
              setCat("Tất cả");
              setTypeFilter("all");
              setQ("");
            }}
            className="mt-3 rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-gold hover:bg-white/15"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      )}
    </Shell>
  );
}

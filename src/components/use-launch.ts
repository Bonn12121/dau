import { useNavigate } from "@tanstack/react-router";
import { findQuiz } from "@/game/quizzes";
import { useGame } from "@/game/store";
import type { Mode, QuestionFilter } from "@/game/types";

export function useLaunch() {
  const navigate = useNavigate();
  return (quizId: string, mode: Mode, limit?: number, filter?: QuestionFilter) => {
    const quiz = findQuiz(useGame.getState().custom, quizId);
    if (!quiz) return;
    const cleanFilter = filter && filter !== "all" ? filter : undefined;
    useGame.getState().startRun(quiz, mode, limit, cleanFilter);
    void navigate({
      to: "/play",
      search: {
        quiz: quizId,
        mode,
        ...(limit && limit > 0 ? { limit } : {}),
        ...(cleanFilter ? { filter: cleanFilter } : {}),
      },
    });
  };
}

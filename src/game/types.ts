export type Mode = "classic" | "time" | "survival" | "endless" | "admin";

export type Difficulty = "easy" | "medium" | "hard" | "insane";

export type QType =
  | "mc"
  | "tf"
  | "fill"
  | "order"
  | "match"
  | "sort"
  | "image"
  | "hotspot"
  | "poll"
  | "rubric"
  | "essay"
  | "table";

export type QuestionFilter = "all" | "mc" | "tf" | "short";

export const QUESTION_FILTERS: { id: QuestionFilter; label: string; shortLabel: string }[] = [
  { id: "all", label: "Tất cả dạng", shortLabel: "Tất cả" },
  { id: "mc", label: "Chỉ Trắc nghiệm", shortLabel: "Trắc nghiệm" },
  { id: "tf", label: "Chỉ Đúng / Sai", shortLabel: "Đúng / Sai" },
  { id: "short", label: "Chỉ Trả lời ngắn", shortLabel: "Trả lời ngắn" },
];

export const COUNT_OPTIONS = [10, 20, 25, 50, 100, 125] as const;

/** One keyword "idea": any of the synonyms counts (accent/case-insensitive). */
export interface KeyIdea {
  label: string;
  any: string[];
}

/** Table cell: plain text, or a blank the player fills from the chip bank. */
export type TableCell = string | { blank: string };

export interface TableSpec {
  headers: string[];
  rows: TableCell[][];
  /** Answer per blank id. */
  answers: Record<string, string>;
  /** Extra wrong chips. */
  decoys?: string[];
}

export type MarkName = "seal" | "book" | "compass" | "flame" | "leaf" | "pin" | "bolt" | "drop";

export interface Choice {
  id: string;
  text: string;
  mark?: MarkName;
}

export interface Item {
  id: string;
  text: string;
}

export interface Pair {
  id: string;
  left: string;
  right: string;
}

export interface Bin {
  id: string;
  label: string;
  itemIds: string[];
}

export interface Hotspot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}

export interface Question {
  id: string;
  type: QType;
  prompt: string;
  passage?: string;
  kicker?: string;
  explanation?: string;
  hint?: string;
  image?: string;
  timeLimit: number;
  points: number;
  examWeight?: number;
  keepOrder?: boolean;
  choices?: Choice[];
  correctIds?: string[];
  tf?: boolean;
  accepted?: string[];
  caseSensitive?: boolean;
  items?: Item[];
  pairs?: Pair[];
  bins?: Bin[];
  hotspots?: Hotspot[];
  correctHotspot?: string;
  pollWeights?: Record<string, number>;
  rubric?: string[];
  /** essay: keyword ideas to detect */
  ideas?: KeyIdea[];
  /** essay: fraction of ideas needed for "correct" (default 0.5) */
  pass?: number;
  /** essay: model answer shown after grading */
  model?: string;
  table?: TableSpec;
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: Difficulty;
  builtin?: boolean;
  questions: Question[];
}

export type Outcome = "correct" | "wrong" | "neutral";

export type Payload =
  | { type: "ids"; ids: string[] }
  | { type: "bool"; value: boolean }
  | { type: "text"; value: string }
  | { type: "order"; ids: string[] }
  | { type: "pairs"; pairs: { left: string; right: string }[] }
  | { type: "bins"; placement: Record<string, string> }
  | { type: "hotspot"; id: string }
  | { type: "rubric"; accept: boolean; text: string }
  | { type: "essay"; text: string }
  | { type: "table"; fill: Record<string, string> }
  | { type: "timeout" };

export interface GradeCtx {
  elapsed: number;
  timeLimit: number;
  streak: number;
  hintUsed: boolean;
  hintPenalty: boolean;
}

export interface GradeResult {
  outcome: Outcome;
  gained: number;
  exam: number;
  given: string;
  answer: string;
  picked: string[];
  solution: string[];
  poll?: { id: string; text: string; pct: number }[];
  /** partial-credit ratio 0..1 for essay/table */
  ratio?: number;
  hits?: string[];
  misses?: string[];
  /** essay: indices [start,end) of detected keywords in the given text */
  marks?: [number, number][];
}

export interface Log {
  questionId: string;
  kicker?: string;
  prompt: string;
  type: QType;
  outcome: Outcome;
  gained: number;
  exam: number;
  given: string;
  answer: string;
  explanation?: string;
  elapsed: number;
  timedOut: boolean;
}

export interface Feedback extends GradeResult {
  prompt: string;
  explanation?: string;
  timedOut: boolean;
  kicker?: string;
  doubled?: boolean;
  shielded?: boolean;
  reward?: keyof Inventory;
  retry?: boolean;
}

export interface Session {
  quiz: Quiz;
  mode: Mode;
  order: string[];
  questionLimit?: number;
  questionFilter?: QuestionFilter;
  index: number;
  lap: number;
  seen: number;
  lives: number;
  score: number;
  exam: number;
  streak: number;
  bestStreak: number;
  correct: number;
  wrong: number;
  polls: number;
  phase: "countdown" | "ask" | "feedback" | "done";
  countdownN: number;
  questionStartedAt: number;
  timeLimit: number;
  seed: number;
  attackEndsAt: number | null;
  attackBudget: number;
  hintUsed: boolean;
  hintOpen: boolean;
  locked: boolean;
  feedback: Feedback | null;
  logs: Log[];
  runStartedAt: number;
  answerTimeSum: number;
  /** Update 2: power-up inventory */
  items: Inventory;
  /** number of upcoming answers that score x2 */
  doubleLeft: number;
  /** wrong answers forgiven (no streak/life loss) */
  shields: number;
  /** second-chance round over the wrong answers */
  retryRound: boolean;
  /** shown once when entering the retry round */
  retryIntro: boolean;
}

export interface Inventory {
  fifty: number;
  freeze: number;
  double: number;
  shield: number;
  skip: number;
  nuke: number;
  reveal: number;
}

export interface RunRecord {
  id: string;
  quizId: string;
  quizTitle: string;
  category: string;
  mode: Mode;
  score: number;
  exam: number;
  examMax: number;
  correct: number;
  wrong: number;
  polls: number;
  accuracy: number;
  avgTime: number;
  bestStreak: number;
  duration: number;
  at: number;
  logs: Log[];
  newRecord: boolean;
  finishedAll: boolean;
  questionLimit?: number;
  questionFilter?: QuestionFilter;
}

export interface Settings {
  sound: boolean;
  volume: number;
  hintPenalty: boolean;
  reducedMotion: boolean;
}

export const MODES: { id: Mode; name: string; en: string; blurb: string }[] = [
  {
    id: "classic",
    name: "Cổ điển",
    en: "Classic",
    blurb: "Đi hết đề. Điểm cộng tốc độ và chuỗi đúng.",
  },
  {
    id: "time",
    name: "Nước rút",
    en: "Time attack",
    blurb: "Làm càng nhiều câu càng tốt trước khi hết giờ.",
  },
  {
    id: "survival",
    name: "Sinh tồn",
    en: "Survival",
    blurb: "Ba mạng. Sai một câu là mất một mạng.",
  },
  {
    id: "endless",
    name: "Bất tận",
    en: "Endless",
    blurb: "Càng về sau càng ít thời gian. Sai một câu là dừng.",
  },
  {
    id: "admin",
    name: "Admin Abuse",
    en: "Admin abuse",
    blurb: "Admin “lạm quyền”: rải vật phẩm miễn phí, mở sự kiện x2, mưa điểm… liên tục.",
  },
];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Dễ",
  medium: "Vừa",
  hard: "Khó",
  insane: "Siêu khó",
};

export const TYPE_LABEL: Record<QType, string> = {
  mc: "Nhiều lựa chọn",
  tf: "Đúng / Sai",
  fill: "Điền chỗ trống",
  order: "Sắp xếp",
  match: "Nối cặp",
  sort: "Kéo vào nhóm",
  image: "Câu ảnh",
  hotspot: "Chọn trên hình",
  poll: "Thăm dò",
  rubric: "Tự luận (tự chấm)",
  essay: "Tự luận (dò từ khóa)",
  table: "Điền bảng",
};

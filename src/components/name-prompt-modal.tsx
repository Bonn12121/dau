import { useState, useEffect } from "react";
import { checkNameAvailable, getCurrentUsername, setCurrentUsername } from "@/lib/leaderboard";
import { cn } from "@/lib/cn";

export function NamePromptModal({
  open,
  quizId,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  quizId: string;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setName(getCurrentUsername());
      setError("");
    }
  }, [open]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Vui lòng nhập tên của bạn");
      return;
    }
    if (trimmed.length > 20) {
      setError("Tên tối đa 20 ký tự");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const available = await checkNameAvailable(trimmed, quizId);
      if (!available) {
        setError(`Tên "${trimmed}" đã có người đặt trên bảng xếp hạng! Hãy chọn tên khác.`);
        setLoading(false);
        return;
      }

      setCurrentUsername(trimmed);
      onConfirm(trimmed);
    } catch {
      setCurrentUsername(trimmed);
      onConfirm(trimmed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="sheet rise relative w-full max-w-sm p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/20 text-lg">
            👤
          </span>
          <div>
            <h2 className="font-serif text-xl font-extrabold text-ink">Tên người chơi</h2>
            <p className="text-xs text-ink-soft">Ghi danh trên bảng xếp hạng trực tiếp</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink-soft">
              Biệt danh (không cần tài khoản)
            </label>
            <input
              type="text"
              autoFocus
              maxLength={20}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="VD: Minh Anh, ProPlayer..."
              className={cn(
                "w-full rounded-xl bg-paper-2 px-3.5 py-2.5 text-sm font-bold text-ink outline-none ring-2 transition placeholder:font-normal placeholder:text-ink-soft/60",
                error ? "ring-stamp" : "ring-transparent focus:ring-ink",
              )}
            />
            {error && <p className="mt-1.5 text-xs font-semibold text-stamp">{error}</p>}
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-xl bg-paper-2 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-ink/10 hover:text-ink"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="tile-btn kahoot-3 flex-1 rounded-xl py-2.5 text-sm font-extrabold text-white disabled:opacity-50"
            >
              {loading ? "Đang kiểm tra..." : "Vào ván →"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

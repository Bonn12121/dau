import { Link, useRouterState } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { useEffect } from "react";
import { DauIcon } from "@/components/marks";
import { useGame } from "@/game/store";
import { unlockAudio } from "@/game/sound";
import { cn } from "@/lib/cn";
import { reloadOnceForChunkError } from "@/lib/error-component";

export function Boot() {
  const hydrate = useGame((s) => s.hydrate);
  const reduced = useGame((s) => s.settings.reducedMotion);
  useEffect(() => {
    hydrate();
    const unlock = () => unlockAudio();
    const onPreloadError = (event: Event) => {
      event.preventDefault();
      reloadOnceForChunkError();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("vite:preloadError", onPreloadError);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("vite:preloadError", onPreloadError);
    };
  }, [hydrate]);
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduced);
  }, [reduced]);
  return null;
}

export function Shell({
  children,
  wide,
  bare,
}: {
  children: React.ReactNode;
  wide?: boolean;
  bare?: boolean;
}) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const notice = useGame((s) => s.notice);
  const clearNotice = useGame((s) => s.clearNotice);

  return (
    <div className="min-h-screen text-paper">
      <div className="ambient" aria-hidden="true" />
      {!bare && (
        <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-stage/80 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2.5">
            <Link to="/" className="mr-auto flex items-center gap-2.5 group">
              <Seal />
              <div className="leading-none">
                <span className="block font-serif text-lg font-extrabold tracking-tight text-white">
                  DẤU
                </span>
                <span className="hidden text-[10px] font-semibold tracking-wider text-muted sm:block">
                  LUYỆN ĐỀ NHANH
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1 sm:flex">
              <NavTab to="/" active={path === "/"} label="Chơi" />
              <NavTab to="/library" active={path === "/library"} label="Tủ đề" />
              <NavTab to="/studio" active={path === "/studio"} label="Soạn đề" search={{ id: "" }} />
              <NavTab to="/history" active={path === "/history"} label="Lịch sử" />
            </nav>

            <div className="flex items-center gap-1.5">
              <SoundButton />
              <SettingsDialog />
            </div>
          </div>

          <nav className="mx-auto flex max-w-5xl gap-1 overflow-x-auto border-t border-white/[0.05] px-4 py-1.5 sm:hidden">
            <NavTab to="/" active={path === "/"} label="Chơi" />
            <NavTab to="/library" active={path === "/library"} label="Tủ đề" />
            <NavTab to="/studio" active={path === "/studio"} label="Soạn đề" search={{ id: "" }} />
            <NavTab to="/history" active={path === "/history"} label="Lịch sử" />
          </nav>
        </header>
      )}

      {notice && !bare && (
        <div className="mx-auto mt-3 flex max-w-5xl items-center justify-between gap-3 rounded-xl border border-gold/25 bg-gold/10 px-4 py-2.5 text-sm text-gold">
          <p className="font-medium">{notice}</p>
          <button
            type="button"
            onClick={clearNotice}
            className="shrink-0 rounded-lg bg-gold/15 px-2.5 py-1 text-xs font-bold hover:bg-gold/25 transition"
          >
            Đóng
          </button>
        </div>
      )}

      <main
        className={cn(
          "mx-auto px-4 pb-20 pt-7",
          wide ? "max-w-5xl" : "max-w-3xl",
          bare && "max-w-3xl pt-4 pb-12",
        )}
      >
        {children}
      </main>
    </div>
  );
}

function NavTab({
  to,
  active,
  label,
  search,
}: {
  to: "/" | "/library" | "/studio" | "/history";
  active: boolean;
  label: string;
  search?: { id: string };
}) {
  return (
    <Link
      to={to}
      search={search}
      className={cn(
        "shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all",
        active
          ? "bg-paper text-ink shadow-sm"
          : "text-muted hover:bg-white/[0.06] hover:text-white",
      )}
    >
      {label}
    </Link>
  );
}

export function Seal({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#f43f5e] to-[#c8102e] text-xs font-extrabold text-white shadow-md shadow-stamp/25",
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3 4 9v11h16V9l-8-6Z" />
        <path d="m9.5 14 2 2 4-4" />
      </svg>
    </span>
  );
}

function SoundButton() {
  const sound = useGame((s) => s.settings.sound);
  const setSettings = useGame((s) => s.setSettings);
  return (
    <button
      type="button"
      aria-label={sound ? "Tắt tiếng" : "Bật tiếng"}
      onClick={() => {
        unlockAudio();
        setSettings({ sound: !sound });
      }}
      className={cn(
        "grid size-9 place-items-center rounded-xl border transition",
        sound
          ? "border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.12]"
          : "border-white/[0.05] bg-transparent text-muted hover:text-white",
      )}
    >
      <DauIcon name={sound ? "sound-on" : "sound-off"} className="size-4" />
    </button>
  );
}

function SettingsDialog() {
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className="grid size-9 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-white transition hover:bg-white/[0.12]"
        aria-label="Cài đặt"
      >
        <DauIcon name="settings" className="size-4" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm" />
        <Dialog.Content className="sheet fixed left-1/2 top-1/2 z-50 w-[min(92vw,24rem)] -translate-x-1/2 -translate-y-1/2 p-6">
          <div className="flex items-center justify-between gap-3">
            <Dialog.Title className="font-serif text-xl font-extrabold text-ink">Cài đặt</Dialog.Title>
            <Dialog.Close
              className="grid size-8 place-items-center rounded-lg bg-paper-2 text-ink-soft hover:bg-ink/10 hover:text-ink transition"
              aria-label="Đóng"
            >
              <DauIcon name="close" className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-1 text-xs text-ink-soft">
            Tùy chỉnh âm thanh và hiệu ứng trên thiết bị này.
          </Dialog.Description>

          <div className="mt-5 space-y-3">
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-paper-2 px-3.5 py-3 text-sm font-semibold text-ink">
              <span>Âm thanh khi chơi</span>
              <input
                type="checkbox"
                checked={settings.sound}
                onChange={(event) => setSettings({ sound: event.target.checked })}
                className="size-4 accent-stamp"
              />
            </label>

            <label className="block rounded-xl bg-paper-2 px-3.5 py-3 text-xs font-semibold text-ink-soft">
              <div className="flex items-center justify-between">
                <span>Âm lượng</span>
                <span className="tabular font-bold text-ink">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.volume * 100)}
                onChange={(event) => setSettings({ volume: Number(event.target.value) / 100 })}
                className="mt-2 w-full accent-stamp"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl bg-paper-2 px-3.5 py-3 text-sm font-semibold text-ink">
              <span>Giảm chuyển động</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(event) => setSettings({ reducedMotion: event.target.checked })}
                className="size-4 accent-stamp"
              />
            </label>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

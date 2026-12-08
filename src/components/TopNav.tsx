import React from "react";
import { Menu, X } from "lucide-react";

export type AppRoute = "expeditions" | "library" | "leaderboard" | "sources" | "playing" | "report";

interface TopNavProps {
  activeRoute: AppRoute;
  isPlaying: boolean;
  onNavigate: (route: AppRoute) => void;
  onPrimaryAction: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeRoute,
  isPlaying,
  onNavigate,
  onPrimaryAction,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems: Array<{ id: AppRoute; label: string }> = [
    { id: "expeditions", label: "Expeditions" },
    { id: "library", label: "Physiology Lab" },
    { id: "leaderboard", label: "Leaderboard" },
    { id: "sources", label: "Sources & Ethics" },
  ];

  const handleNav = (id: AppRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070A0F]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav("expeditions")}
          className="font-display text-2xl font-bold tracking-wider text-slate-100 whitespace-nowrap shrink-0 hover:text-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
        >
          HUMAN LIMIT
        </button>

        {/* Zone 2: Clean single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {navItems.map((item) => {
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded ${
                  active ? "text-cyan-400" : "text-slate-300"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-cyan-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            {isPlaying
              ? activeRoute === "playing"
                ? "Exit Mission"
                : "Resume Mission"
              : "Start Everest"}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 hover:bg-white/5"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0B0F17] px-4 py-3 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeRoute === item.id
                  ? "bg-cyan-500/15 text-cyan-300"
                  : "text-slate-300 hover:bg-white/5"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onPrimaryAction();
            }}
            className="w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950"
          >
            {isPlaying
              ? activeRoute === "playing"
                ? "Exit Mission"
                : "Resume Mission"
              : "Start Everest"}
          </button>
        </div>
      )}
    </header>
  );
};

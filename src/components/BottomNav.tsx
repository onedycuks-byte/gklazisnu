import { Home, FileText, Newspaper, MessageCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Beranda", icon: Home, path: "/" },
  { label: "Laporan", icon: FileText, path: "/laporan" },
  { label: "Berita", icon: Newspaper, path: "/berita" },
  { label: "Diskusi", icon: MessageCircle, path: "/diskusi" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-50 px-3 pt-2"
      style={{
        paddingBottom: "max(env(safe-area-inset-bottom), 10px)",
        pointerEvents: "none",
      }}
    >
      <div
        className="mx-auto flex h-[68px] w-full max-w-md items-center justify-around rounded-[1.6rem] border border-border/70 bg-card/90 px-2 shadow-[0_8px_32px_-8px_hsl(var(--foreground)/0.20)] backdrop-blur-2xl"
        style={{ pointerEvents: "auto" }}
      >
        {navItems.map((item) => {
          const isActive = item.path === "/"
            ? location.pathname === "/"
            : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);

          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group relative flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-2xl px-1 transition-all duration-200 active:scale-95",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span
                className={cn(
                  "relative flex h-9 w-12 items-center justify-center rounded-2xl transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "group-hover:bg-muted"
                )}
              >
                <item.icon
                  className={cn(
                    "h-[19px] w-[19px] transition-transform duration-200",
                    isActive ? "stroke-[2.5]" : "group-hover:-translate-y-0.5"
                  )}
                />
                {isActive && (
                  <span className="absolute -bottom-1 h-1 w-1 rounded-full bg-secondary" />
                )}
              </span>
              <span
                className={cn(
                  "max-w-full truncate text-[10px] leading-none transition-all duration-200",
                  isActive ? "font-extrabold" : "font-medium"
                )}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

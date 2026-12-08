"use client";

import { useId, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Film,
  ListTodo,
  Eye,
  CheckCircle2,
  Heart,
  Library,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";


const navItems = [
  { href: "/dashboard",   label: "Dashboard",  icon: LayoutDashboard },
  { href: "/movies",      label: "Movies",      icon: Film },
  { href: "/watchlist",   label: "Watchlist",   icon: ListTodo },
  { href: "/watching",    label: "Watching",    icon: Eye },
  { href: "/completed",   label: "Completed",   icon: CheckCircle2 },
  { href: "/favorites",   label: "Favorites",   icon: Heart },
  { href: "/collections", label: "Collections", icon: Library },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const previous = useRef<{ y: number; height: number; opacity: number } | null>(null);
  const id = useId();

  useGSAP(() => {
    const nav = root.current;
    const marker = indicator.current;
    if (!nav || !marker) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const position = (animate: boolean) => {
      const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
      if (!active) { gsap.set(marker, { opacity: 0 }); previous.current = null; return; }
      const target = { y: active.offsetTop, height: active.offsetHeight, opacity: 1 };
      gsap.killTweensOf(marker);
      if (!animate || !previous.current || reduced) {
        gsap.set(marker, target);
      } else {
        gsap.set(marker, previous.current);
        gsap.to(marker, { ...target, duration: 0.28, ease: "power2.out", overwrite: "auto",
          onUpdate: () => {
            previous.current = {
              y: Number(gsap.getProperty(marker, "y")),
              height: Number(gsap.getProperty(marker, "height")), opacity: 1,
            };
          },
        });
      }
      previous.current = target;
    };
    position(true);
    let firstObservation = true;
    const observer = new ResizeObserver(() => {
      if (firstObservation) { firstObservation = false; return; }
      position(false);
    });
    observer.observe(nav);
    nav.querySelectorAll("a").forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, { scope: root, dependencies: [pathname] });

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-40">
      <div className="p-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Film size={28} className="text-red-500" />
          <span className="text-xl font-bold text-white tracking-tight">
            CineTrack
          </span>
        </Link>
      </div>

      <nav className="flex-1 px-3">
        <div ref={root} className="relative flex flex-col gap-1">
        <span ref={indicator} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 rounded-lg border-l-2 border-red-400 bg-red-600/10 opacity-0" />
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              id={`${id}-${item.label.toLowerCase()}`}
              aria-current={isActive ? "page" : undefined}
              href={item.href}
              className={cn(
                "relative z-10 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-red-400",
                isActive
                  ? "text-red-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          );
        })}
        </div>
      </nav>

      <div className="p-3 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors w-full"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

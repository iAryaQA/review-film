"use client";
import { useId, useRef } from 'react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
export function ActionLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const root = useRef<HTMLAnchorElement>(null);
  const id = useId();

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = root.current;
    if (!element) return;
    let hovered = false;
    let focused = false;
    let pressed = false;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => {
      gsap.to(element, {
        scale: pressed ? 0.97 : hovered || focused ? 1.02 : 1,
        duration: pressed ? 0.09 : 0.18, ease: "power2.out", overwrite: "auto",
      });
    };
    const enter = () => { hovered = finePointer.matches; update(); };
    const leave = () => { hovered = false; pressed = false; update(); };
    const down = (event: PointerEvent) => { if (event.button === 0) { pressed = true; update(); } };
    const up = () => { if (pressed) { pressed = false; update(); } };
    const focus = () => { focused = true; update(); };
    const blur = () => { focused = false; pressed = false; hovered = false; update(); };
    const keydown = (event: KeyboardEvent) => { if (event.key === "Enter") { pressed = true; update(); } };
    const keyup = (event: KeyboardEvent) => { if (event.key === "Enter") up(); };
    element.addEventListener("pointerenter", enter);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointerdown", down);
    element.addEventListener("focus", focus);
    element.addEventListener("blur", blur);
    element.addEventListener("keydown", keydown);
    element.addEventListener("keyup", keyup);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("blur", blur);
    return () => {
      element.removeEventListener("pointerenter", enter);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("focus", focus);
      element.removeEventListener("blur", blur);
      element.removeEventListener("keydown", keydown);
      element.removeEventListener("keyup", keyup);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", blur);
    };
  }, { scope: root });

  return (
    <Link ref={root} id={`${id}-action`} href={href}
      className={`inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 ${className}`}>
      {children}
    </Link>
  );
}


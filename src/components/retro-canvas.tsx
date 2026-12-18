"use client";

import { useEffect, useRef } from "react";
import { games, keys, taps } from "@/lib/retro/games";

type Game = "invaders" | "snake" | "term" | "breakout" | "gitlog";
const GAME_KEYS = [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

// A self-playing canvas game. Runs only while on screen, never under reduced motion;
// arrow keys and space steer it (and stop the page scrolling) only while it's visible.
export function RetroCanvas({ game, height }: { game: Game; height: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const g = games[game](cv) as { tick: () => void; ms: number; stop?: () => void };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let visible = false;
    let raf = 0;
    let iv = 0;

    const run = () => {
      if (still || raf || iv) return;
      if (g.ms) iv = window.setInterval(g.tick, g.ms);
      else {
        const loop = () => {
          g.tick();
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      }
    };
    const pause = () => {
      cancelAnimationFrame(raf);
      clearInterval(iv);
      raf = iv = 0;
    };

    g.tick(); // draw one frame even when paused or reduced-motion
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) run();
      else pause();
    });
    io.observe(cv);

    const typing = (e: KeyboardEvent) => (e.target as HTMLElement)?.closest?.("input, textarea, [contenteditable]");
    const down = (e: KeyboardEvent) => {
      if (typing(e) || !visible) return;
      keys[e.key] = true;
      if (GAME_KEYS.includes(e.key)) {
        e.preventDefault();
        if (!e.repeat && taps.length < 4) taps.push(e.key);
      }
    };
    const up = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };
    addEventListener("keydown", down);
    addEventListener("keyup", up);

    return () => {
      pause();
      io.disconnect();
      g.stop?.();
      removeEventListener("keydown", down);
      removeEventListener("keyup", up);
      for (const k of GAME_KEYS) keys[k] = false;
      taps.length = 0;
    };
  }, [game]);

  return <canvas ref={ref} className="retro" style={{ height }} aria-hidden="true" />;
}

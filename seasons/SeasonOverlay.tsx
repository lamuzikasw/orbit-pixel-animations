import { useEffect, useRef, useSyncExternalStore } from "react";
import { calendar, mount, type Season } from "./engine.js";

const key = "orbit.composer.season.v1";
const changed = "orbit:composer-season";
export const choices = [
  "auto",
  "winter",
  "spring",
  "summer",
  "autumn",
  "hunt",
  "office",
  "plaza",
  "station",
  "universe",
  "off",
] as const;
export type Preference = (typeof choices)[number];
const valid = (value: unknown): value is Preference =>
  choices.some((item) => item === value);
let ephemeral: Preference = "auto";
function read(): Preference {
  try {
    const value = localStorage.getItem(key);
    return valid(value) ? value : ephemeral;
  } catch {
    return ephemeral;
  }
}
function listen(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener("storage", fn);
  };
}
export function useSeasonChoice() {
  return useSyncExternalStore(listen, read, (): Preference => "auto");
}
export function choose(value: string) {
  if (!valid(value)) return;
  ephemeral = value;
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Keep the preference for this window. */
  }
  window.dispatchEvent(new Event(changed));
}

export function SeasonSelect({ ru = true }: { ru?: boolean }) {
  const value = useSeasonChoice();
  const labels = ru
    ? [
        "По календарю",
        "Зима",
        "Весна",
        "Лето",
        "Осень",
        "Ночная охота",
        "Офис",
        "Площадь",
        "Космическая станция",
        "Пиксельная вселенная",
        "Выключено",
      ]
    : [
        "Automatic",
        "Winter",
        "Spring",
        "Summer",
        "Autumn",
        "Night Hunt",
        "Office",
        "Town square",
        "Space station",
        "Pixel universe",
        "Off",
      ];
  return (
    <select
      aria-label={ru ? "Анимация поля ввода" : "Composer animation"}
      value={value}
      className="w-full rounded-md border border-border bg-background px-2 py-1 text-sm sm:w-40"
      onChange={(event) => choose(event.target.value)}
    >
      {choices.map((item, i) => (
        <option key={item} value={item}>
          {labels[i]}
        </option>
      ))}
    </select>
  );
}

type Options = {
  active: boolean;
  theme: "light" | "dark";
  preview?: {
    season: Preference;
    scene: string;
    craft?: number;
    replay: number;
    paused: boolean;
    onScene: (name: string) => void;
  };
};
export function SeasonOverlay({ active, theme, preview }: Options) {
  const stored = useSeasonChoice(),
    choice = preview?.season ?? stored;
  const hostRef = useRef<HTMLDivElement>(null);
  const player = useRef<ReturnType<typeof mount> | null>(null);
  const scene = preview?.scene ?? "all",
    craft = preview?.craft,
    replay = preview?.replay,
    onScene = preview?.onScene;
  const paused = preview?.paused ?? false;
  const pauseRef = useRef(paused);
  useEffect(() => {
    pauseRef.current = paused;
    player.current?.pause(paused);
  }, [paused]);
  useEffect(() => {
    const host = hostRef.current,
      body = host?.parentElement,
      card = body?.parentElement;
    if (!active || !host || !body || !card || choice === "off") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const min = body.style.minHeight;
    let timer: number | undefined, midnight: number | undefined;
    let season: Season = choice === "auto" ? calendar() : choice;
    const stop = () => {
      window.clearTimeout(timer);
      player.current?.destroy();
      player.current = null;
      host.hidden = true;
      // Keep button coordinates stable between pointerdown and click.
      if (media.matches) body.style.minHeight = min;
    };
    const show = () => {
      if (media.matches || document.hidden || !host.isConnected) return;
      // Keep the entire toolbar and all focusable suggestions outside the artwork.
      const focus = document.activeElement;
      if (focus && card.contains(focus) && !body.contains(focus)) return;
      if (body.querySelector("button:not([disabled]),a[href],[role=button]"))
        return;
      if (!min) body.style.minHeight = "clamp(92px, 12vh, 124px)";
      host.hidden = false;
      player.current = mount(host, {
        season,
        theme,
        scene,
        ...(craft === undefined ? {} : { craft }),
        entryMs: scene === "all" ? 2000 : 450,
        paused: pauseRef.current,
        ...(onScene ? { onScene } : {}),
      });
    };
    const schedule = (delay = 3000) => {
      stop();
      if (!media.matches && !document.hidden)
        timer = window.setTimeout(show, delay);
    };
    const input = () => schedule();
    const focusIn = (e: FocusEvent) => {
      if (e.target instanceof Node && !body.contains(e.target)) stop();
      else schedule();
    };
    const focusOut = (e: FocusEvent) => {
      if (
        !player.current &&
        (!(e.relatedTarget instanceof Node) || !card.contains(e.relatedTarget))
      )
        schedule();
    };
    const day = () => {
      if (choice !== "auto") return;
      window.clearTimeout(midnight);
      const now = new Date(),
        next = new Date(now);
      next.setHours(24, 0, 0, 50);
      if (season !== calendar(now)) {
        season = calendar(now);
        schedule(0);
      }
      midnight = window.setTimeout(
        day,
        Math.max(100, next.getTime() - now.getTime()),
      );
    };
    const visibility = () => {
      if (!document.hidden) {
        day();
        if (!player.current) schedule();
      }
    };
    for (const event of ["pointerdown", "keydown", "input", "compositionstart"])
      card.addEventListener(event, input, true);
    card.addEventListener("focusin", focusIn, true);
    card.addEventListener("focusout", focusOut, true);
    media.addEventListener("change", input);
    document.addEventListener("visibilitychange", visibility);
    day();
    schedule(replay === undefined ? 3000 : 0);
    return () => {
      stop();
      body.style.minHeight = min;
      window.clearTimeout(midnight);
      for (const event of [
        "pointerdown",
        "keydown",
        "input",
        "compositionstart",
      ])
        card.removeEventListener(event, input, true);
      card.removeEventListener("focusin", focusIn, true);
      card.removeEventListener("focusout", focusOut, true);
      media.removeEventListener("change", input);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [active, choice, theme, scene, craft, replay, onScene]);
  return active && choice !== "off" ? (
    <div
      aria-hidden="true"
      ref={hostRef}
      hidden
      data-season-layer=""
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "15px 15px 9px 9px",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 1,
      }}
    />
  ) : null;
}

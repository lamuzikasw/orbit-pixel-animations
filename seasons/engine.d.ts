export type Season =
  | "winter"
  | "spring"
  | "summer"
  | "autumn"
  | "hunt"
  | "office"
  | "plaza"
  | "station"
  | "universe";
export function calendar(date?: Date): Season;
export const stories: Record<Season, string[]>;
export function mount(
  host: HTMLElement,
  options: {
    season: Season;
    theme: "light" | "dark";
    scene?: string;
    craft?: number;
    entryMs?: number;
    paused?: boolean;
    onBoundary?: () => void;
    onScene?: (name: string) => void;
  },
): { destroy(): void; pause(value: boolean): void };

export type GrowMode = "all" | "local" | "water" | "climate" | "night";
export interface GrowViewerState { mode: GrowMode; zoom: number; canIn: boolean; canOut: boolean; touring: boolean; }
export interface GrowSpaceViewer {
  setMode(m: GrowMode): void;
  zoomIn(): void;
  zoomOut(): void;
  reset(): void;
  pauseTour(): void;
  resumeTour(): void;
  tick(dt: number, skip?: boolean): boolean;
  pose(az: number, el: number): void;
  dragBy(dx: number, dy: number): void;
  hold(on: boolean): void;
  dispose(): void;
}
export function createGrowSpaceViewer(
  host: HTMLElement,
  opts: { onChange: (s: GrowViewerState) => void; onLost: () => void; onReady?: () => void },
): Promise<GrowSpaceViewer>;

/** Façades au trait, dessinées pour CentralLoc : une par type de bien. */
export function Facade({ type, className }: { type: string; className?: string }) {
  const windows = (xs: number[], ys: number[], w: number, h: number) =>
    ys.flatMap((y) => xs.map((x) => <rect pathLength={1} key={`${x}-${y}`} x={x} y={y} width={w} height={h} />));
  return (
    <svg viewBox="0 0 200 180" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className={`facade ${className ?? ""}`} aria-hidden>
      {type === "APARTMENT" && (<><path pathLength={1} d="M45 178V22h110v156" /><path pathLength={1} d="M35 22h130" />{windows([62, 93, 124], [40, 74, 108], 16, 20)}<path pathLength={1} d="M56 66h28M87 66h28M118 66h28M56 100h28M87 100h28M118 100h28M88 178v-34h24v34" /></>)}
      {type === "HOUSE" && (<><path pathLength={1} d="M20 92 100 28l80 64M36 80v98h128V80" />{windows([52, 124], [104], 26, 26)}<path pathLength={1} d="M88 178v-46a12 12 0 0 1 24 0v46M136 57V34h14v34" /></>)}
      {type === "HOTEL_ROOM" && (<><path pathLength={1} d="M30 178V48h140v130M22 48h156M70 48V22h60v26" />{windows([44, 76, 108, 140], [62, 92], 16, 18)}<path pathLength={1} d="M66 128h68l8 14H58zM78 178v-36M122 178v-36" /><circle pathLength={1} cx="100" cy="35" r="5" /></>)}
      {type === "VILLA" && (<><path pathLength={1} d="M14 96h112v82H14zM126 128h60v50M8 96h124M126 128h66M60 96V52h84v76M52 52h100" />{windows([28, 62], [114], 24, 26)}<path pathLength={1} d="M74 66h54v16H74zM100 178v-38h16v38M138 178v-34h36v34" /></>)}
    </svg>
  );
}

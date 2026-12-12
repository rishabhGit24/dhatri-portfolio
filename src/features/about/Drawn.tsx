import type { Drawn as DrawnPiece } from './lettering';
import { boxStyle } from '@/lib/units';

/** A traced hand-drawn piece, placed at its frame position minus an offset (design px). */
export function Drawn({
  piece,
  dx = 0,
  dy = 0,
  colour,
  className,
}: {
  piece: DrawnPiece;
  dx?: number;
  dy?: number;
  colour: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      style={boxStyle({ x: piece.x - dx, y: piece.y - dy, w: piece.w, h: piece.h })}
      viewBox={`0 0 ${piece.w} ${piece.h}`}
      aria-hidden="true"
    >
      <path d={piece.d} fill={colour} />
    </svg>
  );
}

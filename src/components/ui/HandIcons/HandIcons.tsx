import type { SVGProps } from 'react';

/* Small hand-drawn glyphs that are not in the Figma exports (close box, star cursor, tick).
   Drawn in the same rounded, slightly wobbly stroke as the rest of the site. */

export function CloseBoxIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
      <path
        d="M5.5 6.2c12.4-1.3 24.8-.9 37.2.4.9 11.7 1 23.6.2 35.4-12.2 1.1-24.6 1-36.9-.1C4.6 30.1 4.4 18.1 5.5 6.2Z"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path
        d="M9.8 10.4c9.7 9.2 19.1 18.5 28.6 27.8M38.3 10.1c-9.6 9.4-19.2 18.7-28.9 28.1"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TickIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 36 37" fill="none" aria-hidden="true" {...props}>
      <path
        d="M8.5 19.6c2.6 2.4 4.6 5.1 6.4 8.2 3.6-7.4 8.7-14.6 15.8-21.4"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <path
        d="M32.4 5.6c2.6 6.4 5.1 12.6 7.6 18.9 6.8.3 13.5.9 20.1 1.8-5 4.6-10.1 9-15.3 13.3 1.7 6.6 3.2 13.2 4.5 19.9-5.8-3.7-11.4-7.5-16.9-11.4-5.7 3.7-11.5 7.3-17.4 10.8 1.9-6.6 3.8-13.1 5.9-19.6C15.9 35 11 30.4 6.3 25.6c6.7-.6 13.4-1 20.1-1.2 1.9-6.3 3.9-12.6 6-18.8Z"
        fill="var(--star-fill, #f4b6b9)"
        stroke="#231f20"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PointerIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 40" fill="none" aria-hidden="true" {...props}>
      <path
        d="M11.5 2.8c.3.8.4 1.6.4 2.5.1 2.8.1 5.6.1 8.4 0 1.9 0 3.8-.1 5.7 1-.9 1.9-1.8 2.9-2.6.7-.6 1.5-.8 2.3-.5.8.3 1.3 1 1.4 1.8.1.9-.1 1.6-.7 2.3-1.3 1.3-2.6 2.6-3.9 3.9-.2.2-.4.4-.7.6 0 1.2 0 2.4.1 3.6 0 1.8.1 3.5.1 5.3 0 1.1-.4 1.9-1.3 2.5-.9.5-1.8.3-2.5-.4-.6-.6-.9-1.3-.9-2.1-.1-2.1-.1-4.2-.1-6.4 0-1.4 0-2.8 0-4.3-1 .9-1.9 1.8-2.8 2.7-.7.6-1.4.9-2.3.6-.8-.3-1.3-.9-1.5-1.7-.2-.8-.1-1.6.5-2.2 1.2-1.3 2.5-2.5 3.7-3.8.3-.3.5-.6.9-1 0-2.5 0-4.9.1-7.4.1-1.6.2-3.3.4-4.9.1-1 .7-1.7 1.6-1.9.9-.2 1.7.2 2.2 1 .2.3.3.7.4 1z"
        fill="#ffffff"
        stroke="#231f20"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

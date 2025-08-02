import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <title>LinguaScribe Logo</title>
      <path d="M20.32 3.68a2.12 2.12 0 0 0-3-.32L5.41 15.4a2.12 2.12 0 0 0-.32 3l4.63 4.63a2.12 2.12 0 0 0 3-.32l12.04-11.9a2.12 2.12 0 0 0-.32-3Z" />
      <path d="m4 20 2-2" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

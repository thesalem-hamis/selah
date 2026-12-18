// import type { SVGProps } from "react";

// type IconProps = SVGProps<SVGSVGElement>;

// function Mark({ children, ...props }: IconProps) {
//   return (
//     <svg
//       viewBox="0 0 32 32"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth={2.2}
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//       focusable="false"
//       {...props}
//     >
//       {children}
//     </svg>
//   );
// }

// /* Menu: three bold lines, the middle one shorter. */
// export const MenuMark = (props: IconProps) => (
//   <Mark {...props}>
//     <path d="M5 9h22" />
//     <path d="M5 16h15" />
//     <path d="M5 23h22" />
//   </Mark>
// );

// /* Bag: shopping bag with a looped handle and a folded top edge. */
// export const BagMark = (props: IconProps) => (
//   <Mark {...props}>
//     <path d="M7 11h18l1.4 15.2a1.8 1.8 0 0 1-1.8 2H7.4a1.8 1.8 0 0 1-1.8-2z" />
//     <path d="M11 14.5V9.5a5 5 0 0 1 10 0v5" />
//   </Mark>
// );

import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Mark({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* Menu: three bold lines, the middle one shorter. */
export const MenuMark = (props: IconProps) => (
  <Mark {...props}>
    <path d="M5 9h22" />
    <path d="M5 16h15" />
    <path d="M5 23h22" />
  </Mark>
);

/* Bag: shopping bag with a looped handle and a folded top edge. */
export const BagMark = (props: IconProps) => (
  <Mark {...props}>
    <path d="M7 11h18l1.4 15.2a1.8 1.8 0 0 1-1.8 2H7.4a1.8 1.8 0 0 1-1.8-2z" />
    <path d="M11 14.5V9.5a5 5 0 0 1 10 0v5" />
  </Mark>
);

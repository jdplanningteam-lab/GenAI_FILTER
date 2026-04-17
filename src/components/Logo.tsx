export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Shield shape */}
      <path
        d="M16 2L4 7V15C4 22.18 9.12 28.82 16 30C22.88 28.82 28 22.18 28 15V7L16 2Z"
        fill="#e8513d"
      />
      {/* Inner AI circuit pattern */}
      <path
        d="M16 8L12 10V14L16 16L20 14V10L16 8Z"
        fill="white"
        opacity="0.9"
      />
      <circle cx="16" cy="12" r="1.5" fill="#e8513d" />
      <path d="M16 16V21" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <path d="M12 14L9 16" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M20 14L23 16" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      {/* Bottom dots */}
      <circle cx="16" cy="23" r="1" fill="white" opacity="0.6" />
      <circle cx="9" cy="18" r="1" fill="white" opacity="0.4" />
      <circle cx="23" cy="18" r="1" fill="white" opacity="0.4" />
    </svg>
  );
}

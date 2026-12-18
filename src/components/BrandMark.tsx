interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 34 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="40" height="40" rx="12" fill="#161411" />
      <circle cx="15.6" cy="20" r="8.1" stroke="#FBF8F2" strokeWidth="2.3" />
      <circle cx="24.4" cy="20" r="8.1" stroke="#F2542D" strokeWidth="2.3" />
      <circle cx="20" cy="20" r="2.3" fill="#D8F36C" />
    </svg>
  );
}

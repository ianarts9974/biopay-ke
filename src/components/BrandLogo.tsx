import React from "react";

interface BrandLogoProps {
  theme?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  showKeTag?: boolean;
  className?: string;
}

export function BrandMark({
  size = 28,
  theme = "dark",
}: {
  size?: number;
  theme?: "dark" | "light";
}) {
  const bg = theme === "dark" ? "#111113" : "#09090B";
  const border = theme === "dark" ? "#27272A" : "#09090B";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.25"
        fill={bg}
        stroke={border}
        strokeWidth="1.5"
      />
      {/* Left link node */}
      <path
        d="M12.5 10.5H10.5C8.567 10.5 7 12.067 7 14V18C7 19.933 8.567 21.5 10.5 21.5H12.5"
        stroke="#FAFAFA"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Right link node */}
      <path
        d="M19.5 10.5H21.5C23.433 10.5 25 12.067 25 14V18C25 19.933 23.433 21.5 21.5 21.5H19.5"
        stroke="#FAFAFA"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Instant M-Pesa payment bolt bridging the link */}
      <path
        d="M17.2 8.5L12.6 16.4H16.2L14.8 23.5L19.4 15.6H15.8L17.2 8.5Z"
        fill="#00A859"
      />
    </svg>
  );
}

export function BrandLogo({
  theme = "dark",
  size = "md",
  showKeTag = true,
  className = "",
}: BrandLogoProps) {
  const markSize = size === "sm" ? 24 : size === "lg" ? 34 : 28;
  const textSize =
    size === "sm"
      ? "text-base"
      : size === "lg"
      ? "text-2xl"
      : "text-[19px]";
  const textColor = theme === "dark" ? "text-[#FAFAFA]" : "text-[#09090B]";
  const tagClass =
    theme === "dark"
      ? "border-[#27272A] bg-[#18181B] text-[#A1A1AA]"
      : "border-[#E4E4E7] bg-[#F4F4F5] text-[#52525B]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <BrandMark size={markSize} theme={theme} />
      <span
        className={`font-bold tracking-[-0.03em] leading-none ${textSize} ${textColor}`}
      >
        biopay
      </span>
      {showKeTag && (
        <span
          className={`font-mono text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded border ${tagClass}`}
        >
          KE
        </span>
      )}
    </span>
  );
}

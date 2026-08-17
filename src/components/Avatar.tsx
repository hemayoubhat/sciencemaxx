// Simple original line-art placeholder avatars in the spirit of old imageboard
// "doodle" avatars. These are original shapes drawn for this project — not a
// reproduction of any existing copyrighted character.

export function Avatar({ variant }: { variant: "anon" | "mod" | "admin" }) {
  const stroke = variant === "admin" ? "#202060" : variant === "mod" ? "#af0a0f" : "#333";
  return (
    <svg className="avatar" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="18" fill="#f0e0d6" stroke={stroke} strokeWidth="1.5" />
      <circle cx="14" cy="18" r="1.6" fill={stroke} />
      <circle cx="26" cy="18" r="1.6" fill={stroke} />
      <path
        d={variant === "admin" ? "M13 27 Q20 22 27 27" : variant === "mod" ? "M13 25 Q20 30 27 25" : "M13 26 Q20 29 27 26"}
        stroke={stroke}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

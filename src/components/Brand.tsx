import Link from "next/link";
import { site } from "@/lib/site";

export default function Brand() {
  return (
    <Link href="/" className="brand">
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="8" fill="#ffd02e" />
        <path d="M10 24V10l14 14V10" fill="none" stroke="#00585f" strokeWidth="3.4" strokeLinejoin="round" />
        <circle cx="10" cy="24" r="3.6" fill="#00585f" />
        <circle cx="24" cy="10" r="3.6" fill="#00585f" />
      </svg>
      {site.name}
    </Link>
  );
}

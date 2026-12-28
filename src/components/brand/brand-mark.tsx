import Image from "next/image";

/** Decorative mark; the adjacent visible brand name is the accessible name. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand-mark.svg"
      alt=""
      aria-hidden="true"
      width={64}
      height={64}
      unoptimized
      className={className}
    />
  );
}

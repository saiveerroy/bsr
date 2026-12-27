import Image from "next/image";
import { cn } from "@/lib/format";

type BsrLogoProps = {
  variant?: "light" | "dark" | "compact";
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
};

const sizeMap = {
  xs: { imgClass: "h-8 w-auto max-w-[52px]" },
  sm: { imgClass: "h-10 w-auto max-w-[68px]" },
  md: { imgClass: "h-12 md:h-14 w-auto max-w-[92px]" },
  lg: { imgClass: "h-16 md:h-20 w-auto max-w-[120px]" },
};

export function BsrLogo({ variant = "light", size = "md", className }: BsrLogoProps) {
  const dims = sizeMap[size];

  if (variant === "dark") {
    return (
      <div
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-md ring-1 ring-white/25",
          className
        )}
      >
        <Image
          src="/images/bsr-logo-mark.jpg"
          alt="BSR Developers"
          width={545}
          height={440}
          priority
          className={cn("block object-contain", dims.imgClass)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm ring-1 ring-slate-200/80",
        className
      )}
    >
      <Image
        src="/images/bsr-logo-mark.jpg"
        alt="BSR Developers"
        width={545}
        height={440}
        priority
        className={cn("block object-contain", dims.imgClass)}
      />
    </div>
  );
}

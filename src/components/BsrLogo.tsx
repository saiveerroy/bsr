import Image from "next/image";
import { cn } from "@/lib/format";

type BsrLogoProps = {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeMap = {
  sm: { width: 112, height: 64, imgClass: "h-10 w-auto" },
  md: { width: 148, height: 84, imgClass: "h-12 md:h-14 w-auto" },
  lg: { width: 200, height: 114, imgClass: "h-16 md:h-20 w-auto" },
};

export function BsrLogo({ variant = "light", size = "md", className }: BsrLogoProps) {
  const dims = sizeMap[size];

  if (variant === "dark") {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center rounded-2xl bg-white px-3 py-1.5 shadow-md ring-1 ring-white/25",
          className
        )}
      >
        <Image
          src="/images/bsr-logo.jpg"
          alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
          width={dims.width}
          height={dims.height}
          priority
          className={cn("object-contain", dims.imgClass)}
        />
      </div>
    );
  }

  return (
    <div className={cn("inline-flex items-center", className)}>
      <Image
        src="/images/bsr-logo.jpg"
        alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
        width={dims.width}
        height={dims.height}
        priority
        className={cn("object-contain", dims.imgClass)}
      />
    </div>
  );
}

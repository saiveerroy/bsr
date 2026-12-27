import Image from "next/image";
import { cn } from "@/lib/format";

type BsrLogoProps = {
  variant?: "banner" | "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeMap = {
  sm: "w-full max-w-[220px]",
  md: "w-full max-w-[300px]",
  lg: "w-full max-w-[360px]",
};

export function BsrLogo({ variant = "light", size = "md", className }: BsrLogoProps) {
  if (variant === "banner") {
    return (
      <div
        className={cn(
          "w-full overflow-hidden bg-gradient-to-r from-[#002875] via-[#013B99] to-[#002875]",
          className
        )}
      >
        <Image
          src="/images/bsr-logo.jpg"
          alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
          width={1600}
          height={510}
          priority
          sizes="100vw"
          className="mx-auto block h-auto w-full object-contain sm:h-[104px] sm:w-auto lg:h-[124px]"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-block overflow-hidden rounded-xl bg-[#01358C] shadow-md",
        variant === "dark" ? "ring-1 ring-white/20" : "ring-1 ring-slate-200/80",
        sizeMap[size],
        className
      )}
    >
      <Image
        src="/images/bsr-logo.jpg"
        alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
        width={1600}
        height={510}
        priority
        sizes={size === "sm" ? "220px" : size === "md" ? "300px" : "360px"}
        className="block h-auto w-full object-contain"
      />
    </div>
  );
}

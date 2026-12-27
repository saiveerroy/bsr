import Image from "next/image";
import { cn } from "@/lib/format";

type BsrLogoProps = {
  variant?: "light" | "dark" | "banner";
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeMap = {
  sm: "w-[152px] sm:w-[196px]",
  md: "w-[210px] sm:w-[250px]",
  lg: "w-[260px] sm:w-[320px]",
};

export function BsrLogo({ variant = "light", size = "md", className }: BsrLogoProps) {
  if (variant === "banner") {
    return (
      <div
        className={cn(
          "w-full overflow-hidden bg-gradient-to-r from-[#002472] via-[#013496] to-[#002472]",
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
          className="mx-auto block h-auto w-full max-w-[1520px] object-contain sm:max-h-[125px] md:max-h-[140px] lg:max-h-[155px]"
        />
      </div>
    );
  }

  const widthClass = sizeMap[size];

  if (variant === "dark") {
    return (
      <div
        className={cn(
          "inline-flex items-center justify-center overflow-hidden rounded-xl bg-[#002B84] shadow-md ring-1 ring-white/25",
          widthClass,
          className
        )}
      >
        <Image
          src="/images/bsr-logo.jpg"
          alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
          width={1600}
          height={510}
          priority
          className="block h-auto w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center overflow-hidden rounded-lg bg-[#002B84] shadow-sm",
        widthClass,
        className
      )}
    >
      <Image
        src="/images/bsr-logo.jpg"
        alt="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
        width={1600}
        height={510}
        priority
        className="block h-auto w-full object-contain"
      />
    </div>
  );
}

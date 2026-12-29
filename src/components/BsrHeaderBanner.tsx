"use client";

import Image from "next/image";
import Link from "next/link";

type BsrHeaderBannerProps = {
  variant: "desktop" | "mobile";
};

export function BsrHeaderBanner({ variant }: BsrHeaderBannerProps) {
  if (variant === "mobile") {
    return (
      <Link
        href="/"
        aria-label="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
        className="group relative block w-full overflow-hidden bg-[linear-gradient(110deg,#001446_0%,#022980_36%,#0545BC_68%,#022A82_100%)] select-none"
      >
        {/* Top brushed metallic-gold hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] bg-[linear-gradient(90deg,rgba(168,118,16,0.28)_0%,rgba(255,244,184,0.92)_24%,rgba(245,194,66,0.9)_50%,rgba(255,244,184,0.92)_76%,rgba(168,118,16,0.28)_100%)]"
        />

        {/* Subtle HDR volumetric studio spotlights */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_220px_110px_at_18%_48%,rgba(56,145,255,0.34),transparent_72%),radial-gradient(ellipse_260px_110px_at_68%_46%,rgba(30,118,255,0.24),transparent_74%)]"
        />

        {/* Upper-left silky sapphire glass curve */}
        <svg
          viewBox="0 0 240 110"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 h-full w-[170px] opacity-85"
        >
          <defs>
            <linearGradient id="bsrMobArcA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B9BFF" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#1261E0" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#022C7E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bsrMobArcB" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9AD0FF" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#0545BC" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,0 L165,0 C110,22 52,58 0,104 Z" fill="url(#bsrMobArcA)" />
          <path
            d="M0,78 C46,42 98,16 154,0"
            fill="none"
            stroke="url(#bsrMobArcB)"
            strokeWidth="1.6"
          />
        </svg>

        {/* Subtle bottom-right metallic gold corner accent */}
        <svg
          viewBox="0 0 180 60"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-[36px] w-[125px] opacity-80"
        >
          <defs>
            <linearGradient id="bsrMobGoldCorner" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8F5E06" stopOpacity="0" />
              <stop offset="42%" stopColor="#E6AE2B" stopOpacity="0.88" />
              <stop offset="76%" stopColor="#FFF5BD" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#D49B27" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path
            d="M22,60 C82,42 132,20 180,6 L180,22 C136,34 90,49 48,60 Z"
            fill="url(#bsrMobGoldCorner)"
          />
        </svg>

        {/* Subtle GPU-Composited HDR Specular Sheen Sweep */}
        <span
          aria-hidden="true"
          className="bsr-hdr-sheen pointer-events-none absolute inset-0 z-[5] opacity-75"
        />

        {/* Subtle Architectural Blueprint Wireframe on Tablet (768px–1023px) */}
        <svg
          viewBox="0 0 180 110"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1 z-[4] hidden h-[96px] w-[160px] opacity-65 md:block"
        >
          <g stroke="rgba(128,204,255,0.34)" strokeWidth="1.1" strokeLinejoin="round">
            <path d="M16,108 L16,58 L64,28 L112,58 L112,108" />
            <path d="M64,28 L64,108" strokeOpacity="0.45" />
            <path d="M98,46 L140,22 L172,42 L172,108" />
            <path d="M16,58 L112,58" />
            <rect x="30" y="70" width="22" height="20" />
            <rect x="74" y="68" width="24" height="40" />
            <line x1="126" y1="54" x2="126" y2="108" strokeOpacity="0.4" />
            <line x1="146" y1="44" x2="146" y2="108" strokeOpacity="0.4" />
            <line x1="2" y1="108" x2="178" y2="108" strokeOpacity="0.5" />
          </g>
        </svg>

        {/* Seamless fade into lower royal-blue icon strip */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-b from-transparent to-[#022C7E]"
        />

        {/* Brand Badge Lockup Row */}
        <div className="relative z-10 flex items-center justify-center gap-2.5 px-2.5 pb-1.5 pt-2.5 min-[390px]:gap-3 sm:gap-5 sm:px-6 sm:pb-2 sm:pt-3.5">
          {/* Ultra-Sharp Transparent Original BSR DEVELOPERS Emblem */}
          <div className="relative shrink-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,220,120,0.2)_0%,rgba(60,150,255,0.2)_48%,transparent_72%)]"
            />
            <Image
              src="/images/bsr-logo-hd.png"
              alt="BSR Developers"
              width={962}
              height={714}
              priority
              className="relative block h-[52px] w-auto object-contain drop-shadow-[0_4px_12px_rgba(0,10,42,0.72)] drop-shadow-[0_0_16px_rgba(247,201,72,0.24)] min-[390px]:h-[58px] sm:h-[72px]"
            />
          </div>

          {/* Tapering Vertical Metallic-Gold & White Divider */}
          <span
            aria-hidden="true"
            className="h-[44px] w-[1.5px] shrink-0 bg-[linear-gradient(180deg,transparent_0%,rgba(255,234,163,0.85)_22%,#FFFFFF_50%,rgba(255,234,163,0.85)_78%,transparent_100%)] shadow-[0_0_8px_rgba(255,238,180,0.55)] min-[390px]:h-[50px] sm:h-[62px]"
          />

          {/* Ultra-Sharp Vector Typography Stack */}
          <div className="flex min-w-0 flex-col items-center justify-center">
            <div className="flex items-center gap-1 whitespace-nowrap font-sans text-[9px] font-extrabold tracking-[0.03em] min-[380px]:text-[10px] min-[390px]:gap-1.5 min-[390px]:tracking-[0.05em] min-[420px]:text-[11px] sm:gap-2.5 sm:text-[14.5px] sm:tracking-[0.1em]">
              <span className="text-white [text-shadow:0_1px_6px_rgba(0,12,48,0.8)]">
                VENTURES
              </span>
              <span
                aria-hidden="true"
                className="h-[11px] w-[1.5px] rounded-full bg-gradient-to-b from-[#FFF5C0] via-[#F7C948] to-[#B87D14] shadow-[0_0_6px_rgba(247,201,72,0.55)] sm:h-[15px] sm:w-[2px]"
              />
              <span className="bsr-hdr-emerald-text">FARMLANDS</span>
              <span
                aria-hidden="true"
                className="h-[11px] w-[1.5px] rounded-full bg-gradient-to-b from-[#FFF5C0] via-[#F7C948] to-[#B87D14] shadow-[0_0_6px_rgba(247,201,72,0.55)] sm:h-[15px] sm:w-[2px]"
              />
              <span className="text-white [text-shadow:0_1px_6px_rgba(0,12,48,0.8)]">
                CONSTRUCTIONS
              </span>
            </div>

            {/* Specular HDR Light-Flare Horizontal Rule */}
            <div className="relative my-1 flex w-full items-center justify-center sm:my-1.5">
              <span
                aria-hidden="true"
                className="h-[1px] w-full bg-[linear-gradient(90deg,transparent_0%,rgba(255,244,195,0.45)_20%,#FFFFFF_50%,rgba(255,244,195,0.45)_80%,transparent_100%)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[3.5px] w-14 rounded-full bg-white/75 blur-[2.5px] sm:w-20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[1.5px] w-6 rounded-full bg-white shadow-[0_0_10px_2px_rgba(255,248,220,0.9)] sm:w-8"
              />
            </div>

            {/* Calligraphic Tagline + Curved Metallic-Gold Vector Swoosh */}
            <div className="flex flex-col items-center">
              <div className="flex items-baseline whitespace-nowrap font-script text-[19px] leading-[1.15] min-[380px]:text-[21px] min-[420px]:text-[23px] sm:text-[30px]">
                <span className="px-0.5 text-white [text-shadow:0_2px_8px_rgba(0,10,45,0.8)]">
                  &ldquo;Keys to your&nbsp;
                </span>
                <span className="bsr-hdr-gold-text inline-block px-0.5 py-0.5">
                  Dream Home&rdquo;
                </span>
              </div>
              <svg
                viewBox="0 0 180 14"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="-mt-1 ml-auto mr-1 h-[7px] w-[82px] min-[390px]:w-[96px] sm:h-[9px] sm:w-[132px]"
              >
                <defs>
                  <linearGradient id="bsrMobSwoosh" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C88E1A" stopOpacity="0.2" />
                    <stop offset="30%" stopColor="#F9DC75" />
                    <stop offset="62%" stopColor="#FFF6C4" />
                    <stop offset="100%" stopColor="#D49B27" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M4,11 Q88,1 176,8"
                  fill="none"
                  stroke="url(#bsrMobSwoosh)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href="/"
      aria-label="BSR Developers — Ventures | Farmlands | Constructions — Keys to your Dream Home"
      className="group relative block h-[132px] w-full overflow-hidden bg-[linear-gradient(104deg,#001342_0%,#012573_18%,#043EA8_44%,#064EC9_58%,#02308F_78%,#001750_100%)] select-none xl:h-[146px]"
    >
      {/* Top & Bottom Brushed Metallic-Gold Hairline Rim Lights */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[1.5px] bg-[linear-gradient(90deg,rgba(168,118,16,0.25)_0%,rgba(255,244,184,0.94)_24%,rgba(245,194,66,0.9)_50%,rgba(255,244,184,0.94)_76%,rgba(168,118,16,0.25)_100%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[2px] bg-[linear-gradient(90deg,rgba(168,118,16,0.35)_0%,rgba(255,244,184,0.95)_28%,rgba(245,194,66,0.92)_52%,rgba(255,244,184,0.95)_76%,rgba(168,118,16,0.35)_100%)]"
      />

      {/* Volumetric Studio HDR Radial Spotlights */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_380px_145px_at_18%_50%,rgba(56,148,255,0.34),transparent_72%),radial-gradient(ellipse_480px_135px_at_45%_48%,rgba(36,124,255,0.26),transparent_74%),radial-gradient(ellipse_340px_125px_at_81%_76%,rgba(247,201,72,0.2),transparent_72%)]"
      />

      {/* Subtle GPU-Composited HDR Specular Sheen Sweep */}
      <span
        aria-hidden="true"
        className="bsr-hdr-sheen pointer-events-none absolute inset-0 z-[12] opacity-80"
      />

      {/* Upper-Left Silky Sapphire Glass Curves */}
      <svg
        viewBox="0 0 460 140"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[1] h-full w-[380px] xl:w-[460px]"
      >
        <defs>
          <linearGradient id="bsrDeskArcA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B9EFF" stopOpacity="0.52" />
            <stop offset="52%" stopColor="#1362E0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#012573" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bsrDeskArcB" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A6D6FF" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#0545BC" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0,0 L265,0 C175,30 88,74 0,136 Z" fill="url(#bsrDeskArcA)" />
        <path
          d="M0,108 C72,56 154,20 245,0"
          fill="none"
          stroke="url(#bsrDeskArcB)"
          strokeWidth="1.8"
        />
        <path
          d="M0,64 C48,34 102,12 162,0"
          fill="none"
          stroke="url(#bsrDeskArcB)"
          strokeWidth="1.2"
          opacity="0.7"
        />
      </svg>

      {/* Right Architectural 4K HDR Showcase Zone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-[2] flex w-[375px] items-end justify-end overflow-hidden xl:w-[500px] 2xl:w-[550px]"
      >
        {/* Fine-Line Architectural Blueprint Villa Wireframe (Left of Photo) */}
        <svg
          viewBox="0 0 210 135"
          fill="none"
          className="absolute bottom-0 left-0 z-[3] h-[116px] w-[190px] opacity-85 xl:h-[128px] xl:w-[220px]"
        >
          <g stroke="rgba(128,204,255,0.34)" strokeWidth="1.15" strokeLinejoin="round">
            <path d="M18,132 L18,74 L74,40 L132,74 L132,132" />
            <path d="M74,40 L74,132" strokeOpacity="0.45" />
            <path d="M62,48 L124,22 L192,62 L192,132" />
            <path d="M124,22 L124,132" strokeOpacity="0.4" />
            <path d="M18,74 L132,74" />
            <path d="M132,74 L192,62" />
            <rect x="34" y="88" width="24" height="24" />
            <line x1="46" y1="88" x2="46" y2="112" />
            <line x1="34" y1="100" x2="58" y2="100" />
            <rect x="86" y="86" width="32" height="46" />
            <line x1="102" y1="86" x2="102" y2="132" />
            <rect x="144" y="82" width="34" height="22" />
            <line x1="161" y1="82" x2="161" y2="104" />
            <line x1="2" y1="132" x2="206" y2="132" strokeOpacity="0.5" />
            <line x1="6" y1="114" x2="18" y2="108" strokeOpacity="0.4" />
          </g>
        </svg>

        {/* Crisp 4K HDR Illuminated Modern Luxury Villa */}
        <div
          className="relative z-[4] mr-[42px] h-full w-[235px] overflow-hidden xl:mr-[64px] xl:w-[315px]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.68) 15%, black 30%, black 80%, rgba(0,0,0,0.5) 92%, transparent 100%)",
            maskImage:
              "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.68) 15%, black 30%, black 80%, rgba(0,0,0,0.5) 92%, transparent 100%)",
          }}
        >
          <Image
            src="/images/bsr-header-villa-4k.jpg"
            alt=""
            width={1050}
            height={615}
            priority
            className="h-full w-full object-cover object-center brightness-[1.04] contrast-[1.06] saturate-[1.08] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <span className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-[#022A82]/65 to-transparent" />
        </div>

        {/* Fine-Line Metropolitan Skyline Wireframe (Far Right) */}
        <svg
          viewBox="0 0 150 135"
          fill="none"
          className="absolute bottom-0 right-1 z-[3] h-[122px] w-[125px] opacity-85 xl:right-3 xl:h-[132px] xl:w-[148px]"
        >
          <g stroke="rgba(130,206,255,0.32)" strokeWidth="1.1">
            <rect x="14" y="42" width="26" height="90" />
            <line x1="22" y1="42" x2="22" y2="132" strokeOpacity="0.55" />
            <line x1="32" y1="42" x2="32" y2="132" strokeOpacity="0.55" />
            <path d="M46,132 L46,24 L62,14 L82,24 L82,132" />
            <line x1="62" y1="14" x2="62" y2="132" strokeOpacity="0.6" />
            <line x1="46" y1="44" x2="82" y2="44" strokeOpacity="0.45" />
            <line x1="46" y1="64" x2="82" y2="64" strokeOpacity="0.45" />
            <line x1="46" y1="84" x2="82" y2="84" strokeOpacity="0.45" />
            <line x1="46" y1="104" x2="82" y2="104" strokeOpacity="0.45" />
            <path d="M90,132 L90,34 L124,20 L124,132" />
            <line x1="102" y1="29" x2="102" y2="132" strokeOpacity="0.5" />
            <line x1="113" y1="24" x2="113" y2="132" strokeOpacity="0.5" />
            <line x1="90" y1="54" x2="124" y2="46" strokeOpacity="0.4" />
            <line x1="90" y1="76" x2="124" y2="68" strokeOpacity="0.4" />
            <line x1="90" y1="98" x2="124" y2="90" strokeOpacity="0.4" />
            <rect x="129" y="52" width="16" height="80" />
          </g>
        </svg>
      </div>

      {/* Main Content Container: Prominent BSR Emblem + Ultra-Sharp Brand Identity */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-center justify-between px-6 xl:px-10">
        <div className="flex items-center gap-4 pl-2 xl:gap-7 xl:pl-12">
          {/* Prominent Transparent Original BSR DEVELOPERS Emblem with Subtle HDR Glow */}
          <div className="relative shrink-0">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(255,222,126,0.22)_0%,rgba(60,152,255,0.22)_48%,transparent_72%)]"
            />
            <Image
              src="/images/bsr-logo-hd.png"
              alt="BSR Developers"
              width={962}
              height={714}
              priority
              className="relative block h-[98px] w-auto object-contain drop-shadow-[0_6px_16px_rgba(0,10,42,0.72)] drop-shadow-[0_0_24px_rgba(247,201,72,0.24)] transition-transform duration-300 group-hover:scale-[1.02] xl:h-[112px]"
            />
          </div>

          {/* Tapering Luminous Vertical Divider */}
          <span
            aria-hidden="true"
            className="h-[82px] w-[1.5px] shrink-0 bg-[linear-gradient(180deg,transparent_0%,rgba(255,234,163,0.88)_22%,#FFFFFF_50%,rgba(255,234,163,0.88)_78%,transparent_100%)] shadow-[0_0_12px_rgba(255,238,180,0.62)] xl:h-[94px]"
          />

          {/* Center Ultra-Sharp Vector Brand Lockup */}
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center gap-2.5 whitespace-nowrap font-sans text-[17px] font-extrabold tracking-[0.11em] xl:gap-3.5 xl:text-[21px]">
              <span className="text-white [text-shadow:0_2px_8px_rgba(0,12,48,0.78)]">
                VENTURES
              </span>
              <span
                aria-hidden="true"
                className="h-[18px] w-[2px] rounded-full bg-gradient-to-b from-[#FFF5C0] via-[#F7C948] to-[#B87D14] shadow-[0_0_8px_rgba(247,201,72,0.6)] xl:h-[21px]"
              />
              <span className="bsr-hdr-emerald-text">FARMLANDS</span>
              <span
                aria-hidden="true"
                className="h-[18px] w-[2px] rounded-full bg-gradient-to-b from-[#FFF5C0] via-[#F7C948] to-[#B87D14] shadow-[0_0_8px_rgba(247,201,72,0.6)] xl:h-[21px]"
              />
              <span className="text-white [text-shadow:0_2px_8px_rgba(0,12,48,0.78)]">
                CONSTRUCTIONS
              </span>
            </div>

            {/* Specular HDR Light-Flare Horizontal Rule */}
            <div className="relative my-1.5 flex w-full items-center justify-center xl:my-2">
              <span
                aria-hidden="true"
                className="h-[1.5px] w-full bg-[linear-gradient(90deg,transparent_0%,rgba(255,244,195,0.48)_20%,#FFFFFF_50%,rgba(255,244,195,0.48)_80%,transparent_100%)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[5px] w-24 rounded-full bg-white/75 blur-[3px]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute h-[2.5px] w-9 rounded-full bg-white shadow-[0_0_12px_3px_rgba(255,248,220,0.92)]"
              />
            </div>

            {/* Calligraphic Tagline + Metallic Gold Vector Swoosh */}
            <div className="flex flex-col items-center">
              <div className="flex items-baseline whitespace-nowrap font-script text-[28px] leading-[1.15] xl:text-[35px]">
                <span className="px-0.5 text-white [text-shadow:0_2px_10px_rgba(0,10,45,0.82)]">
                  &ldquo;Keys to your&nbsp;
                </span>
                <span className="bsr-hdr-gold-text inline-block px-1 py-0.5">
                  Dream Home&rdquo;
                </span>
              </div>
              <svg
                viewBox="0 0 210 14"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="-mt-1.5 ml-auto mr-2 h-[10px] w-[136px] xl:w-[172px]"
              >
                <defs>
                  <linearGradient id="bsrDeskSwoosh" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#B87D14" stopOpacity="0.18" />
                    <stop offset="28%" stopColor="#F9DC75" />
                    <stop offset="60%" stopColor="#FFF7CC" />
                    <stop offset="86%" stopColor="#E5A922" />
                    <stop offset="100%" stopColor="#B87D14" stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <path
                  d="M4,11 Q102,1 206,8"
                  fill="none"
                  stroke="url(#bsrDeskSwoosh)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Foreground Bottom-Left Liquid Metallic-Gold & Sapphire Wave Ribbon */}
      <svg
        viewBox="0 0 340 46"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-[15] h-[36px] w-[260px] xl:h-[42px] xl:w-[325px]"
      >
        <defs>
          <linearGradient id="bsrLeftGold" x1="0%" y1="60%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#8A5806" />
            <stop offset="24%" stopColor="#E8B12B" />
            <stop offset="52%" stopColor="#FFF5BD" />
            <stop offset="78%" stopColor="#F5C242" />
            <stop offset="100%" stopColor="#7A4C04" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bsrLeftBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0545BC" />
            <stop offset="100%" stopColor="#001A5C" />
          </linearGradient>
        </defs>
        <path
          d="M0,22 C58,4 128,14 238,46 L0,46 Z"
          fill="url(#bsrLeftGold)"
        />
        <path
          d="M0,30 C56,14 120,24 214,46 L0,46 Z"
          fill="url(#bsrLeftBlue)"
        />
      </svg>

      {/* Foreground Bottom-Right Liquid Metallic-Gold & Sapphire Wave Ribbon */}
      <svg
        viewBox="0 0 460 54"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 z-[15] h-[44px] w-[345px] xl:h-[52px] xl:w-[445px]"
      >
        <defs>
          <linearGradient id="bsrRightGold" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8A5806" stopOpacity="0" />
            <stop offset="28%" stopColor="#E8B12B" />
            <stop offset="62%" stopColor="#FFF5BD" />
            <stop offset="86%" stopColor="#F5C242" />
            <stop offset="100%" stopColor="#B87D14" />
          </linearGradient>
          <linearGradient id="bsrRightBlue" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#001B5E" />
            <stop offset="60%" stopColor="#033CA3" />
            <stop offset="100%" stopColor="#012573" />
          </linearGradient>
        </defs>
        <path
          d="M36,54 C170,38 308,16 460,4 L460,54 Z"
          fill="url(#bsrRightGold)"
        />
        <path
          d="M84,54 C210,40 332,24 460,18 L460,54 Z"
          fill="url(#bsrRightBlue)"
        />
      </svg>
    </Link>
  );
}

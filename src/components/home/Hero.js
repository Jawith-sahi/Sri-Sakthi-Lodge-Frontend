import { getTranslations } from "next-intl/server";
import { Phone, Sparkles, ShieldCheck, Wifi, Award } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import { SmartImage } from "@/components/ui/SmartImage";
import { AvailabilityForm } from "@/components/booking/AvailabilityForm";
import { getPrimaryPhone } from "@/config/lodge";

export async function Hero({ imageUrl }) {
  const t = await getTranslations("hero");
  const tn = await getTranslations("nav");
  const phone = getPrimaryPhone();

  return (
    <section className="relative isolate overflow-hidden bg-primary-950 text-white" aria-labelledby="hero-title">
      {/* Background Image with Ken-Burns feel & Vignette */}
      <SmartImage
        src={imageUrl || "/images/hero.jpg"}
        alt="Sri Shakthi Lodge Luxury Suite"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover opacity-80"
      />

      {/* Subtle deep blue wash on left for text legibility like reference */}
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102B50]/95 via-[#102B50]/75 to-transparent sm:w-3/5"
        aria-hidden="true"
      />

      <div className="container-page pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-32">
        {/* Left-Aligned Headline Matching Reference Image 1 */}
        <div className="max-w-xl text-left">
          <div className="flex items-center gap-2 pl-3 border-l-2 border-[#C6A052] text-xs font-bold uppercase tracking-widest text-[#E4C987]">
            <span>WELCOME TO SRI SHAKTHI LODGE</span>
          </div>

          <h1
            id="hero-title"
            className="mt-5 font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.15]"
          >
            Discover Comfort.<br />
            Experience Excellence.
          </h1>

          <p className="mt-4 max-w-lg text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
            A premium stay with modern amenities in the heart of Kanyakumari.
          </p>

          <div className="mt-6 flex items-center gap-4">
            <LinkButton
              href="/rooms"
              variant="accent"
              className="rounded-full px-6 py-2.5 text-sm font-bold shadow-md shadow-[#C6A052]/30 text-[#102B50]"
            >
              Explore Rooms →
            </LinkButton>
          </div>
        </div>

        {/* The Signature Horizontal Floating Booking Console */}
        <div className="mt-12 sm:mt-16">
          <AvailabilityForm variant="horizontal" />
        </div>

        {/* Micro-Highlight Badges in Light Ribbon as in Reference Image 1 */}
        <div className="mt-6 rounded-2xl bg-white/95 backdrop-blur-md p-4 shadow-lg border border-[#D0DEEC] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 text-primary-900">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4C987]/20 border border-[#C6A052]/30 text-[#C6A052]">
              <span className="text-base font-bold">🛏</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary-950">Premium Rooms</p>
              <p className="text-[0.7rem] text-muted">for Your Comfort</p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4C987]/20 border border-[#C6A052]/30 text-[#C6A052]">
              <span className="text-base font-bold">💎</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary-950">Excellent Service</p>
              <p className="text-[0.7rem] text-muted">Always</p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4C987]/20 border border-[#C6A052]/30 text-[#C6A052]">
              <span className="text-base font-bold">📍</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary-950">Prime Location</p>
              <p className="text-[0.7rem] text-muted">Near Tourist Spots</p>
            </div>
          </div>

          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4C987]/20 border border-[#C6A052]/30 text-[#C6A052]">
              <span className="text-base font-bold">🎧</span>
            </div>
            <div>
              <p className="text-xs font-bold text-primary-950">24/7 Support</p>
              <p className="text-[0.7rem] text-muted">For Your Ease</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

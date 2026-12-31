"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useSyncExternalStore, useState } from "react";
import { ArrowRight } from "lucide-react";
import { TripuraLogo } from "@/components/public/gov-icons";
import { GovContainer } from "@/components/public/gov-ui";
import { Button } from "@/components/ui/button";

const slides = [
  { src: "/images/canopy.jpg", alt: "Forest canopy across the hills of Tripura" },
  { src: "/images/mist.jpg", alt: "Morning mist in a Tripura forest" },
  { src: "/images/river.jpg", alt: "Riverine forest landscape" },
  { src: "/images/aerial.jpg", alt: "Aerial view of forest cover" },
];

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function ForestHero() {
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setActive((c) => (c + 1) % slides.length);
    }, 8000);
    return () => window.clearInterval(id);
  }, [reduce]);

  return (
    <section className="relative isolate flex min-h-[min(85vh,720px)] flex-col overflow-hidden border-b border-[var(--gov-line)] bg-[var(--gov-navy-950)] sm:min-h-[82vh]">
      {slides.map((slide, index) => (
        <div
          key={slide.src}
          className={`hero-slide ${index === active ? "is-active" : ""}`}
          aria-hidden={index !== active}
        >
          <Image
            src={slide.src}
            alt=""
            fill
            priority={index === 0}
            sizes="100vw"
            className="hero-slide-img object-cover"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--gov-navy-950)]/50 via-[var(--gov-navy-950)]/72 to-[var(--gov-navy-950)]/88" />

      <GovContainer className="relative z-10 flex flex-1 flex-col items-center justify-center py-16 text-center sm:py-20">
        <div className="hero-enter mx-auto max-w-3xl">
          <div className="mb-5 flex justify-center">
            <TripuraLogo size={84} priority animated />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-200/95 sm:text-xs">
            Forest Department · Government of Tripura
          </p>
          <h1 className="display mt-4 text-[clamp(2rem,6vw,3.5rem)] font-bold leading-[1.06] tracking-tight text-white">
            Integrated Digital
            <br />
            <span className="text-emerald-300">Monitoring Portal</span>
          </h1>
          <span
            className="mx-auto mt-4 block h-1 w-16 rounded-full bg-primary sm:w-20"
            aria-hidden
          />
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-blue-100/90 sm:text-lg">
            Public information about forest governance, programmes, and
            departmental processes. Secure workspaces for field and headquarters
            officers are available through login only.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="h-11 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-dim"
            >
              <Link href="/about">
                About the department
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 rounded-md border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
            >
              <Link href="/modules">Explore divisions</Link>
            </Button>
          </div>
        </div>
      </GovContainer>
    </section>
  );
}
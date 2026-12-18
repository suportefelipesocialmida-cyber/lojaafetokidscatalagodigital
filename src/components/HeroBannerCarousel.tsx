import React, { useEffect, useState } from 'react';
import { ArrowDown, ShoppingBag } from 'lucide-react';
import type { HeroSlide } from '../data/catalog';
import { getNextHeroSlideIndex } from '../utils/mediaOptimizer';
import { AfetoKidsStickerLogo } from './LummiIcons';

interface HeroBannerCarouselProps {
  slides: HeroSlide[];
  onExploreCollection: () => void;
}

export function HeroBannerCarousel({
  slides,
  onExploreCollection,
}: HeroBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeSlides = slides.length > 0 ? slides : [];
  const currentIdx = activeIndex < safeSlides.length ? activeIndex : 0;
  const activeSlide = safeSlides[currentIdx];
  const hasMultiple = safeSlides.length > 1;

  useEffect(() => {
    setActiveIndex(0);
  }, [safeSlides.length]);

  useEffect(() => {
    if (!hasMultiple || isPaused || !activeSlide) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    // Videos advance via onEnded, with a 15s safety timeout; photos advance every 5.5s
    const delayMs = activeSlide.kind === 'video' ? 15000 : 5500;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => getNextHeroSlideIndex(prev, safeSlides.length, 1));
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [hasMultiple, isPaused, activeSlide, currentIdx, safeSlides.length]);

  const handleStep = (delta: number) => {
    setActiveIndex((prev) => getNextHeroSlideIndex(prev, safeSlides.length, delta));
  };

  return (
    <section
      className="relative w-full bg-[#131920] pt-[30px] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative w-full max-w-[680px] mx-auto aspect-[3/4] max-h-[min(860px,calc(100svh-30px))] overflow-hidden bg-[#131920]">
        {safeSlides.map((slide, idx) => {
          const isCurrent = idx === currentIdx;
          const isNext =
            hasMultiple && idx === getNextHeroSlideIndex(currentIdx, safeSlides.length, 1);
          if (!isCurrent && !isNext) return null;

          const posClass = slide.objectPosition || 'object-top';

          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                isCurrent ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none z-0'
              }`}
            >
              {slide.kind === 'video' ? (
                isCurrent ? (
                  <video
                    key={`${slide.id}-active`}
                    src={slide.mediaUrl}
                    poster={slide.posterUrl}
                    autoPlay
                    muted
                    playsInline
                    preload="metadata"
                    onEnded={() => {
                      if (hasMultiple && isCurrent) {
                        handleStep(1);
                      }
                    }}
                    className={`w-full h-full object-cover ${posClass} block select-none`}
                  />
                ) : slide.posterUrl ? (
                  <img
                    src={slide.posterUrl}
                    alt={slide.title || 'Afeto Kids — Moda Infantil Masculino'}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover ${posClass} block select-none`}
                  />
                ) : null
              ) : (
                <img
                  src={slide.mediaUrl}
                  alt={slide.title || 'Afeto Kids — Moda Infantil Masculino'}
                  referrerPolicy="no-referrer"
                  loading={idx === 0 || isCurrent ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`w-full h-full object-cover ${posClass} block select-none`}
                />
              )}
            </div>
          );
        })}

        {/* Measured gradient scrims preserving clean header and banner text contrast */}
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-black/55 via-black/15 to-black/68" />
        {/* Side vignettes on wide desktop viewports */}
        <div className="pointer-events-none hidden md:block absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#131920] to-transparent" />
        <div className="pointer-events-none hidden md:block absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#131920] to-transparent" />

        {/* Subtle editorial side accents */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute left-6 top-1/2 -translate-y-1/2 z-10 text-[9px] tracking-[0.26em] uppercase text-white/75"
        >
          AFETO KIDS
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-6 top-1/2 -translate-y-1/2 z-10 text-[9px] tracking-[0.26em] uppercase text-white/75"
        >
          2026
        </span>

        {/* Centered Store Brand Overlay & Framed CTA */}
        <div className="absolute inset-x-0 bottom-[11%] sm:bottom-[12%] z-20 flex flex-col items-center text-center px-4">
          <h1 className="flex flex-col items-center">
            <span className="sr-only">Afeto Kids</span>
            <AfetoKidsStickerLogo className="w-[260px] sm:w-[340px] h-auto" />
          </h1>
          <p
            className="mt-1 text-[13px] sm:text-[15px] font-semibold tracking-[0.18em] uppercase text-[#BCEAF2] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
            style={{ fontFamily: "'Fredoka', 'Montserrat', sans-serif" }}
          >
            MODA INFANTIL MASCULINO
          </p>
          <p className="mt-1.5 text-[11px] sm:text-[12.5px] font-semibold tracking-[0.06em] text-white/95 bg-black/65 px-3.5 py-1 rounded-full border border-white/25">
            2 a 12 anos · Atacado a partir de R$ 34,99 no PIX · Últimas Peças de Natal
          </p>
          <button
            type="button"
            onClick={onExploreCollection}
            style={{ fontFamily: "'Fredoka', 'Montserrat', sans-serif" }}
            className="group mt-4 sm:mt-5 inline-flex items-center justify-center gap-2.5 min-h-[46px] px-7 py-2.5 rounded-full bg-white text-[#132642] border-2 border-white ring-2 ring-[#4FB5DF]/45 text-[14px] sm:text-[15px] font-semibold tracking-[0.04em] shadow-[0_8px_24px_rgba(0,0,0,0.38),0_4px_0_#4FB5DF] hover:-translate-y-0.5 hover:bg-[#F5FBFE] hover:ring-[#F7D131]/75 hover:shadow-[0_12px_28px_rgba(0,0,0,0.44),0_4px_0_#F7D131] active:translate-y-0.5 transition-all duration-200 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ShoppingBag className="w-4 h-4 text-[#132642] shrink-0" strokeWidth={2.2} />
            <span>Ver Catálogo</span>
            <ArrowDown className="w-4 h-4 text-[#132642] shrink-0 transition-transform duration-200 group-hover:translate-y-0.5" strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </section>
  );
}

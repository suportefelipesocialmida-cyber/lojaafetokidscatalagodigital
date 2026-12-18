import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
import { STORY_VIDEOS, StoryVideo, getProductById } from '../data/catalog';
import { Product, formatBRL } from '../utils/storeLogic';

interface VideoStoriesCarouselProps {
  stories?: StoryVideo[];
  products?: Product[];
  onShopProduct: (product: Product) => void;
}

const AUTO_ADVANCE_MS = 2800;

export function VideoStoriesCarousel({
  stories = STORY_VIDEOS,
  products,
  onShopProduct,
}: VideoStoriesCarouselProps) {
  const safeStories = stories.length > 0 ? stories : STORY_VIDEOS;
  const storyCount = safeStories.length;
  const clonedStories = [...safeStories, ...safeStories, ...safeStories];

  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  // Start on middle clone block so both forward and backward sliding loop seamlessly
  const [trackIndex, setTrackIndex] = useState(storyCount);
  const [isTransitionEnabled, setIsTransitionEnabled] = useState(true);
  const [containerWidth, setContainerWidth] = useState(390);
  const [isInView, setIsInView] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTouching, setIsTouching] = useState(false);
  const [pausedMap, setPausedMap] = useState<Record<string, boolean>>({});
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setIsTransitionEnabled(false);
    setTrackIndex(storyCount);
    const raf = window.requestAnimationFrame(() => setIsTransitionEnabled(true));
    return () => window.cancelAnimationFrame(raf);
  }, [storyCount]);

  const activeIndex = ((trackIndex % storyCount) + storyCount) % storyCount;

  // Responsive card dimensions for smooth card-by-card horizontal translation
  const isDesktop = containerWidth >= 1024;
  const gap = isDesktop ? 24 : 16;
  const cardWidth = isDesktop
    ? Math.max(220, (containerWidth - gap * 3) / 4)
    : Math.min(286, Math.round(containerWidth * 0.72));
  const step = cardWidth + gap;
  const offsetX = isDesktop
    ? -trackIndex * step
    : (containerWidth - cardWidth) / 2 - trackIndex * step;

  // Measure carousel viewport cleanly across resizes
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = el.clientWidth;
      if (next > 0) setContainerWidth(next);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Track visibility in viewport so videos load and auto-advance only when near the screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05, rootMargin: '240px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const normalizeIndexIfNeeded = useCallback((current: number) => {
    if (current >= storyCount && current < storyCount * 2) return;
    const normalized = storyCount + (((current % storyCount) + storyCount) % storyCount);
    setIsTransitionEnabled(false);
    setTrackIndex(normalized);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsTransitionEnabled(true);
      });
    });
  }, [storyCount]);

  // Fallback normalization in case reduced-motion disables transitionend
  useEffect(() => {
    if (trackIndex >= storyCount && trackIndex < storyCount * 2) return;
    const timer = window.setTimeout(() => {
      normalizeIndexIfNeeded(trackIndex);
    }, 760);
    return () => window.clearTimeout(timer);
  }, [trackIndex, storyCount, normalizeIndexIfNeeded]);

  const stepBy = useCallback((delta: number) => {
    setIsTransitionEnabled(true);
    setTrackIndex((prev) => {
      const minSafe = 1;
      const maxSafe = clonedStories.length - 2;
      const next = prev + delta;
      if (next < minSafe || next > maxSafe) {
        return storyCount + (((next % storyCount) + storyCount) % storyCount);
      }
      return next;
    });
  }, [clonedStories.length, storyCount]);

  const goToStory = useCallback((targetStoryIdx: number) => {
    const wrapped = ((targetStoryIdx % storyCount) + storyCount) % storyCount;
    setIsTransitionEnabled(true);
    setTrackIndex(storyCount + wrapped);
  }, [storyCount]);

  // Auto-advance smoothly card by card
  useEffect(() => {
    if (!isInView || isHovered || isTouching) return;
    const activeStory = safeStories[activeIndex];
    if (!activeStory || pausedMap[activeStory.id]) return;

    const timer = window.setTimeout(() => {
      stepBy(1);
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [activeIndex, safeStories, isInView, isHovered, isTouching, pausedMap, stepBy]);

  const togglePlay = (story: StoryVideo) => {
    const nextPaused = !(pausedMap[story.id] ?? false);
    Object.entries(videoRefs.current).forEach(([key, vid]) => {
      if (!vid || !key.startsWith(`${story.id}__`)) return;
      if (nextPaused) {
        vid.pause();
      } else {
        vid.play().catch(() => {});
      }
    });
    setPausedMap((prev) => ({ ...prev, [story.id]: nextPaused }));
  };

  const toggleMute = (e: React.MouseEvent, story: StoryVideo) => {
    e.stopPropagation();
    const nextMuted = !(mutedMap[story.id] ?? true);
    Object.entries(videoRefs.current).forEach(([key, vid]) => {
      if (!vid || !key.startsWith(`${story.id}__`)) return;
      vid.muted = nextMuted;
    });
    setMutedMap((prev) => ({ ...prev, [story.id]: nextMuted }));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
    setIsTouching(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    setIsTouching(false);
    if (startX === null || endX === null) return;
    const delta = startX - endX;
    if (Math.abs(delta) > 36) {
      stepBy(delta > 0 ? 1 : -1);
    }
  };

  return (
    <section
      id="videos"
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Vídeos Afeto Kids"
      className="cv-auto py-10 md:py-14 bg-[#f9f9f9] border-y border-neutral-100 overflow-hidden"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setIsHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setIsHovered(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => {
        touchStartXRef.current = null;
        setIsTouching(false);
      }}
    >
      <div className="max-w-[1280px] mx-auto lg:px-8">
        <div className="text-center px-4 mb-7">
          <p className="text-[10.5px] font-bold tracking-[0.18em] uppercase text-emerald-700 mb-1">
            PEÇAS REAIS EM VÍDEO · 2 A 12 ANOS
          </p>
          <h2 className="text-[12.5px] font-medium tracking-[0.22em] uppercase text-[#1a1a1a]">
            VEJA NO DETALHE ANTES DE COMPRAR
          </h2>
          <div className="w-7 h-[1.5px] bg-neutral-400 mx-auto mt-2.5" />
        </div>

        <div ref={viewportRef} className="overflow-hidden w-full">
          <div
            ref={trackRef}
            data-active-index={activeIndex}
            data-track-index={trackIndex}
            onTransitionEnd={(e) => {
              if (e.target !== e.currentTarget || e.propertyName !== 'transform') return;
              normalizeIndexIfNeeded(trackIndex);
            }}
            className={`flex items-center will-change-transform ${
              isTransitionEnabled
                ? 'transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]'
                : 'transition-none'
            }`}
            style={{
              gap: `${gap}px`,
              transform: `translate3d(${offsetX}px, 0, 0)`,
            }}
          >
            {clonedStories.map((story, cloneIdx) => {
              const product =
                products?.find((p) => p.id === story.productId) ??
                getProductById(story.productId);
              const isPaused = pausedMap[story.id] ?? false;
              const isMuted = mutedMap[story.id] ?? true;
              const isCurrentCenter = cloneIdx === trackIndex;
              const isCanonicalBlock =
                cloneIdx >= storyCount && cloneIdx < storyCount * 2;
              const refKey = `${story.id}__${cloneIdx}`;
              const shouldMountVideo = isCurrentCenter && isInView;

              return (
                <div
                  key={refKey}
                  aria-hidden={!isCanonicalBlock}
                  onClick={() => {
                    if (!isCurrentCenter) {
                      setIsTransitionEnabled(true);
                      setTrackIndex(cloneIdx);
                    }
                  }}
                  style={{ width: `${cardWidth}px` }}
                  className={`relative shrink-0 aspect-[9/16] rounded-[18px] overflow-hidden bg-neutral-900 shadow-sm group transition-all duration-500 ${
                    isCurrentCenter
                      ? 'scale-100 opacity-100 shadow-md'
                      : 'scale-[0.95] opacity-85 lg:scale-100 lg:opacity-95'
                  }`}
                >
                  {shouldMountVideo ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[refKey] = el;
                        if (el) el.muted = isMuted;
                      }}
                      src={story.videoUrl}
                      poster={story.posterUrl}
                      preload="metadata"
                      autoPlay={!isPaused}
                      loop
                      muted={isMuted}
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={story.posterUrl}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}

                  {/* Clean single auto-advance progress bar along top edge of active card */}
                  {isCurrentCenter && (
                    <div className="pointer-events-none absolute top-0 left-0 right-0 h-[3px] z-10 bg-white/25 overflow-hidden">
                      {!isPaused && (
                        <div
                          key={`${story.id}-${trackIndex}`}
                          className="h-full w-full bg-white animate-lummi-story-progress"
                        />
                      )}
                    </div>
                  )}

                  {/* Click surface for play/pause */}
                  <button
                    type="button"
                    tabIndex={isCanonicalBlock ? 0 : -1}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isCurrentCenter) {
                        setIsTransitionEnabled(true);
                        setTrackIndex(cloneIdx);
                        return;
                      }
                      togglePlay(story);
                    }}
                    aria-label={
                      isPaused
                        ? `Reproduzir vídeo de ${product.name}`
                        : `Pausar vídeo de ${product.name}`
                    }
                    className="absolute inset-0 w-full h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {isPaused && (
                      <span className="w-12 h-12 rounded-full bg-black/60 text-white flex items-center justify-center">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </span>
                    )}
                  </button>

                  {/* Mute toggle button positioned cleanly over corner */}
                  <button
                    type="button"
                    tabIndex={isCanonicalBlock ? 0 : -1}
                    onClick={(e) => toggleMute(e, story)}
                    aria-label={isMuted ? 'Ativar som do vídeo' : 'Silenciar vídeo'}
                    className="absolute bottom-[19.5%] right-[2.5%] w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/85 transition-colors z-10"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>

                  {/* Bottom frosted product card */}
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-[#1B212A]/92 rounded-[14px] p-2 flex items-center justify-between gap-2 border border-white/20 z-10">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={story.thumbUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-11 h-14 rounded-[8px] object-cover object-center shrink-0 bg-neutral-200"
                      />
                      <div className="min-w-0 text-left text-white">
                        <p className="text-[11.5px] font-medium truncate">
                          {product.name}
                        </p>
                        <p className="text-[11.5px] font-semibold tabular-nums text-[#BCEAF2]">
                          {formatBRL(story.price)} <span className="text-[9.5px] text-emerald-300 font-bold">no PIX</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      tabIndex={isCanonicalBlock ? 0 : -1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onShopProduct(product);
                      }}
                      aria-label={`Ver ${product.name}`}
                      className="shrink-0 bg-white text-[#132642] text-[11px] font-semibold px-3 py-1.5 min-h-[34px] rounded-full inline-flex items-center gap-1.5 shadow-[0_2px_0_#4FB5DF,0_4px_10px_rgba(0,0,0,0.22)] hover:bg-[#F5FBFE] hover:-translate-y-0.5 hover:shadow-[0_3px_0_#F7D131,0_6px_12px_rgba(0,0,0,0.28)] active:translate-y-0 transition-all duration-200 whitespace-nowrap"
                    >
                      <ShoppingBag className="w-3 h-3 shrink-0" strokeWidth={2.2} />
                      <span>Eu Quero</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Arrows & Active Indicator */}
        <div className="flex items-center justify-center gap-2.5 mt-5 px-4">
          <button
            type="button"
            onClick={() => stepBy(-1)}
            aria-label="Vídeo anterior"
            className="w-8 h-8 shrink-0 rounded-[6px] border border-neutral-200 bg-white text-neutral-700 flex items-center justify-center hover:border-black transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center justify-center flex-wrap gap-1 max-w-[240px] sm:max-w-none">
            {safeStories.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                onClick={() => goToStory(idx)}
                aria-label={`Ver vídeo ${idx + 1}`}
                aria-pressed={activeIndex === idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeIndex === idx ? 'w-4 bg-[#1a1a1a]' : 'w-1.5 bg-neutral-300'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => stepBy(1)}
            aria-label="Próximo vídeo"
            className="w-8 h-8 shrink-0 rounded-[6px] border border-neutral-200 bg-white text-neutral-700 flex items-center justify-center hover:border-black transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

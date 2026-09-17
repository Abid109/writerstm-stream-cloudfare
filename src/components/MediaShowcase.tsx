import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Clapperboard, Film, Info, Play, Sparkles, Star, Tv } from 'lucide-react';
import { t } from '../constants';
import { LanguageCode, MediaItem } from '../types';

interface MediaShowcaseProps {
  items: MediaItem[];
  watchlist: MediaItem[];
  currentLang: LanguageCode;
  onPlay: (item: MediaItem) => void;
  onToggleBookmark: (item: MediaItem, e?: React.MouseEvent) => void;
  onShowInfo: (item: MediaItem) => void;
}

export const MediaShowcase: React.FC<MediaShowcaseProps> = ({
  items,
  watchlist,
  currentLang,
  onPlay,
  onToggleBookmark,
  onShowInfo
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<any>(null);

  const showcaseItems = items.slice(0, 6);
  const count = showcaseItems.length;

  useEffect(() => {
    if (count <= 1 || isHovered) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % count);
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [count, isHovered]);

  if (count === 0) return null;

  const activeIndex = currentIndex >= count ? 0 : currentIndex;
  const activeItem = showcaseItems[activeIndex];
  const isSaved = watchlist.some((w) => String(w.id) === String(activeItem.id));

  const getTypeIcon = (type: string) => {
    if (type === 'anime') return <Sparkles className="w-3.5 h-3.5" />;
    if (type === 'tv') return <Tv className="w-3.5 h-3.5" />;
    return <Film className="w-3.5 h-3.5" />;
  };

  const getTypeText = (type: string) => {
    if (type === 'archive') return t('publicDomain', currentLang);
    if (type === 'anime') return t('tabAnime', currentLang);
    if (type === 'tv') return t('tabTv', currentLang);
    return t('movie', currentLang);
  };

  const prevSlide = () => setCurrentIndex((prev) => (prev - 1 + count) % count);
  const nextSlide = () => setCurrentIndex((prev) => (prev + 1) % count);

  return (
    <div
      className="relative w-full h-[390px] sm:h-[450px] rounded-3xl overflow-hidden mb-8 group border border-[rgb(var(--theme-border))] shadow-2xl transition-all"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="region"
      aria-label="Featured Media Showcase"
    >
      {/* Background Slides */}
      {showcaseItems.map((item, idx) => (
        <div
          key={item.id}
          className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${
            idx === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{ backgroundImage: `url('${item.backdrop || item.poster}')` }}
        />
      ))}

      {/* Gradients */}
      <div className="absolute inset-0 showcase-gradient" />
      <div className="absolute inset-0 showcase-horizontal-gradient" />

      {/* Navigation Buttons */}
      {count > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-black/80 text-white/70 hover:text-white border border-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition shadow-lg"
            title="Previous"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/40 hover:bg-black/80 text-white/70 hover:text-white border border-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition shadow-lg"
            title="Next"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Slide Indicators */}
      {count > 1 && (
        <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          {showcaseItems.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-6 bg-red-500' : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
              title={`Slide ${idx + 1}`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}

      {/* Featured Text Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 max-w-2xl flex flex-col gap-3 z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-lg uppercase tracking-wider shadow-sm flex items-center gap-1.5">
            {getTypeIcon(activeItem.type)}
            {getTypeText(activeItem.type)}
          </span>
          {activeItem.rating !== 'N/A' && (
            <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-xs font-bold rounded-lg flex items-center gap-1 border border-white/10">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              {activeItem.rating}
            </span>
          )}
          {activeItem.year && activeItem.year !== 'N/A' && (
            <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-zinc-300 text-xs font-semibold rounded-lg border border-white/10">
              {activeItem.year}
            </span>
          )}
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight drop-shadow-md line-clamp-2">
          {activeItem.title}
        </h2>

        <p className="text-zinc-200 text-sm sm:text-base line-clamp-2 sm:line-clamp-3 leading-relaxed drop-shadow">
          {activeItem.overview}
        </p>

        <div className="flex items-center gap-3 pt-2 flex-wrap">
          <button
            id="showcase-play-btn"
            onClick={() => onPlay(activeItem)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-5 sm:px-6 py-2.5 rounded-xl font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(225,29,72,0.4)] text-sm sm:text-base"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{t('playNow', currentLang)}</span>
          </button>

          <button
            id="showcase-info-btn"
            onClick={() => onShowInfo(activeItem)}
            className="flex items-center gap-2 bg-stone-900/80 hover:bg-stone-800 text-white border border-stone-700/80 hover:border-stone-500 px-4 py-2.5 rounded-xl font-semibold transition-all hover:scale-105 active:scale-95 text-sm backdrop-blur-md"
            title={t('information', currentLang)}
          >
            <Info className="w-4 h-4 text-blue-400" />
            <span>{t('information', currentLang)}</span>
          </button>

          <button
            id="showcase-bookmark-btn"
            onClick={(e) => onToggleBookmark(activeItem, e)}
            className={`p-2.5 rounded-xl border backdrop-blur-md transition-all ${
              isSaved
                ? 'bg-red-600/30 border-red-500 text-red-400'
                : 'bg-black/50 border-white/20 text-white hover:bg-black/70 hover:scale-105'
            }`}
            title={t('watchlist', currentLang)}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

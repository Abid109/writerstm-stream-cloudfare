import React from 'react';
import { Bookmark, Info, Play, Star } from 'lucide-react';
import { t } from '../constants';
import { LanguageCode, MediaItem } from '../types';

interface MediaCardProps {
  item: MediaItem;
  isSaved: boolean;
  currentLang: LanguageCode;
  onPlay: (item: MediaItem) => void;
  onToggleBookmark: (item: MediaItem, e?: React.MouseEvent) => void;
  onShowInfo: (item: MediaItem, e?: React.MouseEvent) => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  isSaved,
  currentLang,
  onPlay,
  onToggleBookmark,
  onShowInfo
}) => {
  const getBadgeText = () => {
    if (item.type === 'archive') return t('publicDomain', currentLang);
    if (item.type === 'anime') return 'Anime';
    if (item.type === 'tv') return t('tabTv', currentLang);
    return t('movie', currentLang);
  };

  const getBadgeClass = () => {
    switch (item.type) {
      case 'anime':
        return 'bg-purple-600/90 text-white border-purple-400/30';
      case 'tv':
        return 'bg-blue-600/90 text-white border-blue-400/30';
      case 'archive':
        return 'bg-emerald-600/90 text-white border-emerald-400/30';
      default:
        return 'bg-red-600/90 text-white border-red-400/30';
    }
  };

  return (
    <div
      onClick={() => onPlay(item)}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onPlay(item);
      }}
      className="group cursor-pointer flex flex-col gap-2 relative rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-all"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] group-hover:border-red-500 transition-all shadow-sm group-hover:shadow-xl">
        <img
          src={item.poster || item.backdrop}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLElement).style.opacity = '0.3';
          }}
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-red-600 flex items-center justify-center text-white shadow-2xl transform scale-75 group-hover:scale-100 transition-transform">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
          <button
            onClick={(e) => onShowInfo(item, e)}
            className="px-3 py-1 rounded-full bg-black/70 hover:bg-stone-900 border border-white/20 text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-md transition hover:scale-105"
            title={t('information', currentLang)}
          >
            <Info className="w-3.5 h-3.5 text-blue-400" />
            <span>{t('information', currentLang)}</span>
          </button>
        </div>

        {/* Top Badges & Actions */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          {item.rating !== 'N/A' ? (
            <span className="px-2 py-0.5 rounded-lg bg-black/80 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1 border border-white/10 shadow-sm">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              {item.rating}
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1 pointer-events-auto">
            <button
              onClick={(e) => onShowInfo(item, e)}
              className="p-2 rounded-lg backdrop-blur-md border bg-black/70 text-zinc-300 border-white/10 hover:text-white hover:bg-black/90 transition-all opacity-80 group-hover:opacity-100"
              title={t('information', currentLang)}
            >
              <Info className="w-3.5 h-3.5 text-blue-400" />
            </button>
            <button
              onClick={(e) => onToggleBookmark(item, e)}
              className={`p-2 rounded-lg backdrop-blur-md border transition-all ${
                isSaved
                  ? 'bg-red-600 text-white border-red-500 shadow-md'
                  : 'bg-black/70 text-zinc-300 border-white/10 hover:text-white hover:scale-110'
              }`}
              title={t('watchlist', currentLang)}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Tag */}
        <div className="absolute bottom-2 left-2">
          <span className={`px-2 py-0.5 rounded-md backdrop-blur-md text-[10px] font-bold uppercase tracking-wider border shadow-sm ${getBadgeClass()}`}>
            {getBadgeText()}
          </span>
        </div>
      </div>

      {/* Meta Text */}
      <div className="px-1 flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-xs sm:text-sm text-[rgb(var(--theme-text))] line-clamp-1 group-hover:text-red-500 transition-colors">
            {item.title}
          </h3>
          <p className="text-[11px] sm:text-xs text-[rgb(var(--theme-muted))] mt-0.5">
            {item.year !== 'N/A' ? item.year : ''}
          </p>
        </div>
      </div>
    </div>
  );
};

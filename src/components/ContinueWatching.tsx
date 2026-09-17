import React, { useState } from 'react';
import { History, Info, Play, Trash2 } from 'lucide-react';
import { t } from '../constants';
import { LanguageCode, MediaItem } from '../types';

interface ContinueWatchingProps {
  items: MediaItem[];
  currentLang: LanguageCode;
  onPlay: (item: MediaItem) => void;
  onClearHistory: () => void;
  onShowInfo?: (item: MediaItem) => void;
}

export const ContinueWatching: React.FC<ContinueWatchingProps> = ({
  items,
  currentLang,
  onPlay,
  onClearHistory,
  onShowInfo
}) => {
  const [confirmClear, setConfirmClear] = useState<boolean>(false);

  if (items.length === 0) return null;

  const handleClear = () => {
    if (confirmClear) {
      onClearHistory();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  };

  return (
    <section className="mb-10 pb-6 border-b border-[rgb(var(--theme-border))]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg sm:text-xl font-bold text-[rgb(var(--theme-text))] flex items-center gap-2">
          <History className="w-5 h-5 text-red-500" />
          <span>{t('continueWatching', currentLang)}</span>
        </h2>

        <button
          id="clear-continue-watching-btn"
          onClick={handleClear}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600/20 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t(confirmClear ? 'confirmClear' : 'clearHistory', currentLang)}</span>
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto hide-scrollbar snap-x pb-2">
        {items.map((item) => {
          let label = t('movie', currentLang);
          if (item.type === 'archive') {
            label = t('publicDomain', currentLang);
          } else if (item.type === 'tv' || item.type === 'anime') {
            label = `S${item.resumeSeason || 1} E${item.resumeEpisode || 1}`;
          }

          return (
            <div
              key={`${item.id}-${item.type}`}
              onClick={() => onPlay(item)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onPlay(item);
              }}
              className="group cursor-pointer flex-none w-36 sm:w-44 flex flex-col gap-2 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-red-500 snap-start transition-transform hover:-translate-y-1 duration-200"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] group-hover:border-red-500 transition-colors shadow-md">
                <img
                  src={item.poster || item.backdrop}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                />

                {onShowInfo && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onShowInfo(item);
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-stone-300 hover:text-white border border-white/10 backdrop-blur-md opacity-0 group-hover:opacity-100 transition z-10"
                    title={t('information', currentLang)}
                  >
                    <Info className="w-3.5 h-3.5 text-blue-400" />
                  </button>
                )}

                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-red-600/90 flex items-center justify-center text-white shadow-lg">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-2.5 pt-6">
                  <span className="text-[10px] sm:text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-md shadow-sm inline-block">
                    {label}
                  </span>
                </div>
              </div>

              <div className="px-1">
                <h3 className="font-semibold text-xs sm:text-sm text-[rgb(var(--theme-text))] line-clamp-1 group-hover:text-red-500 transition-colors">
                  {item.title}
                </h3>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

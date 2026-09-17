import React, { useState, useEffect } from 'react';
import { Bookmark, Film, Menu, Search, Settings, X } from 'lucide-react';
import { t } from '../constants';
import { LanguageCode, MediaType } from '../types';

interface HeaderProps {
  currentType: MediaType;
  searchQuery: string;
  watchlistCount: number;
  isWatchlistView: boolean;
  currentLang: LanguageCode;
  onSearchChange: (query: string) => void;
  onOpenMobileSidebar: () => void;
  onOpenWatchlist: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentType,
  searchQuery,
  watchlistCount,
  isWatchlistView,
  currentLang,
  onSearchChange,
  onOpenMobileSidebar,
  onOpenWatchlist,
  onOpenSettings
}) => {
  const [localSearch, setLocalSearch] = useState(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearchChange(localSearch);
    }
  };

  const handleClear = () => {
    setLocalSearch('');
    onSearchChange('');
  };

  const getSearchPlaceholder = () => {
    switch (currentType) {
      case 'home':
        return t('searchHome', currentLang);
      case 'tv':
        return t('searchTv', currentLang);
      case 'anime':
        return t('searchAnime', currentLang);
      case 'archive':
        return t('searchArchive', currentLang);
      default:
        return t('searchMovies', currentLang);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[rgb(var(--theme-bg))]/90 backdrop-blur-md border-b border-[rgb(var(--theme-border))] transition-colors">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left Mobile Menu / Logo */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            id="mobile-menu-toggle-btn"
            onClick={onOpenMobileSidebar}
            className="md:hidden p-2 rounded-xl text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-colors focus:outline-none"
            title="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 md:hidden">
            <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white font-black shadow-sm">
              <Film className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-sm tracking-tight text-[rgb(var(--theme-text))]">
              Writerstm
            </span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl mx-auto">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute start-3 text-[rgb(var(--theme-muted))] pointer-events-none" />
            <input
              id="global-search-input"
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={getSearchPlaceholder()}
              className="w-full bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] text-sm rounded-full ps-9 pe-9 py-2 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/20 transition-all placeholder-[rgb(var(--theme-muted))]"
            />
            {localSearch && (
              <button
                onClick={handleClear}
                className="absolute end-3 p-0.5 rounded-full text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Tools: Watchlist & Settings */}
        <div className="flex-1 max-w-fit flex items-center gap-2 flex-shrink-0">
          <button
            id="navbar-watchlist-btn"
            onClick={onOpenWatchlist}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
              isWatchlistView
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-[rgb(var(--theme-panel))] border-[rgb(var(--theme-border))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]'
            }`}
            title={t('watchlist', currentLang)}
          >
            <Bookmark className={`w-4 h-4 ${isWatchlistView ? 'fill-white' : ''}`} />
            <span className="hidden sm:inline">{t('watchlist', currentLang)}</span>
            {watchlistCount > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isWatchlistView ? 'bg-white/20 text-white' : 'bg-red-600 text-white'}`}>
                {watchlistCount}
              </span>
            )}
          </button>

          <button
            id="navbar-settings-btn"
            onClick={onOpenSettings}
            className="w-9 h-9 rounded-full bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] flex items-center justify-center text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-colors focus:outline-none"
            title={t('settings', currentLang)}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

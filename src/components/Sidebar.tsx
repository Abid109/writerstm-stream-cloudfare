import React from 'react';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Flame,
  History,
  House,
  Library,
  Sparkles,
  Star,
  Tv,
  TrendingUp,
  X
} from 'lucide-react';
import { t } from '../constants';
import { Genre, LanguageCode, MediaCategory, MediaType } from '../types';

interface SidebarProps {
  currentType: MediaType;
  currentCategory: MediaCategory;
  currentGenre: string;
  genres: Genre[];
  watchlistCount: number;
  historyCount: number;
  isWatchlistView: boolean;
  isHistoryView: boolean;
  isCollapsed: boolean;
  isMobileOpen: boolean;
  currentLang: LanguageCode;
  onSelectType: (type: MediaType) => void;
  onSelectCategory: (category: MediaCategory) => void;
  onSelectGenre: (genreId: string) => void;
  onOpenWatchlist: () => void;
  onOpenHistory: () => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentType,
  currentCategory,
  currentGenre,
  genres,
  watchlistCount,
  historyCount,
  isWatchlistView,
  isHistoryView,
  isCollapsed,
  isMobileOpen,
  currentLang,
  onSelectType,
  onSelectCategory,
  onSelectGenre,
  onOpenWatchlist,
  onOpenHistory,
  onToggleCollapse,
  onCloseMobile
}) => {
  const isBrowseMode = !isWatchlistView && !isHistoryView;
  const isRtl = currentLang === 'ar';

  const discoverTabs = [
    { id: 'home' as MediaType, label: t('tabHome', currentLang), icon: House },
    { id: 'movie' as MediaType, label: t('tabMovies', currentLang), icon: Clapperboard },
    { id: 'tv' as MediaType, label: t('tabTv', currentLang), icon: Tv },
    { id: 'anime' as MediaType, label: t('tabAnime', currentLang), icon: Sparkles },
    { id: 'archive' as MediaType, label: t('tabArchive', currentLang), icon: Library }
  ];

  const categoryFilters = [
    { id: 'trending' as MediaCategory, label: t('catTrending', currentLang), icon: TrendingUp },
    { id: 'popular' as MediaCategory, label: t('catPopular', currentLang), icon: Flame },
    { id: 'top_rated' as MediaCategory, label: t('catTopRated', currentLang), icon: Star }
  ];

  return (
    <>
      {isMobileOpen && (
        <div
          id="mobile-sidebar-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden transition-opacity"
        />
      )}

      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 start-0 z-50 flex flex-col bg-[rgb(var(--theme-panel))] border-e border-[rgb(var(--theme-border))] transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : isRtl ? 'translate-x-full md:translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${isCollapsed ? 'md:w-20' : 'md:w-64'}
          w-72 max-w-[85vw]
        `}
      >
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center border-b border-[rgb(var(--theme-border))] flex-shrink-0 transition-all ${
            isCollapsed && !isMobileOpen ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          {isCollapsed && !isMobileOpen ? (
            <button
              id="toggle-desktop-sidebar-btn"
              onClick={onToggleCollapse}
              className="relative group w-12 h-12 rounded-xl flex items-center justify-center hover:bg-[rgb(var(--theme-hover))] transition-all focus:outline-none"
              title={t('sidebarExpand', currentLang)}
            >
              <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white font-black shadow-md transition-all group-hover:scale-105 group-hover:shadow-red-600/30">
                <Film className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -end-1 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] flex items-center justify-center text-[rgb(var(--theme-muted))] group-hover:text-white group-hover:bg-red-600 group-hover:border-red-600 shadow-sm transition-all">
                <ChevronRight className={`w-2.5 h-2.5 ${isRtl ? 'rotate-180' : ''}`} />
              </span>
            </button>
          ) : (
            <>
              <div
                className="flex items-center gap-3 overflow-hidden cursor-pointer"
                onClick={() => {
                  onSelectType('home');
                  onCloseMobile();
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-red-600 flex items-center justify-center text-white font-black shadow-md flex-shrink-0">
                  <Film className="w-5 h-5 text-white" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-extrabold text-base tracking-tight truncate text-[rgb(var(--theme-text))]">
                    Writerstm
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-red-500">
                    Stream PRO
                  </span>
                </div>
              </div>

              <button
                id="close-mobile-sidebar-btn"
                onClick={onCloseMobile}
                className="md:hidden p-1.5 rounded-lg text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-colors"
                title="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>

              <button
                id="toggle-desktop-sidebar-btn"
                onClick={onToggleCollapse}
                className="hidden md:flex p-1.5 rounded-lg text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-colors"
                title={t('sidebarCollapse', currentLang)}
              >
                <ChevronLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </button>
            </>
          )}
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 hide-scrollbar">
          {/* Main Discover */}
          <div>
            {(!isCollapsed || isMobileOpen) && (
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] mb-2">
                {t('sidebarDiscover', currentLang)}
              </p>
            )}
            <nav className="space-y-1">
              {discoverTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = isBrowseMode && currentType === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`sidebar-nav-${tab.id}`}
                    onClick={() => {
                      onSelectType(tab.id);
                      onCloseMobile();
                    }}
                    title={tab.label}
                    className={`flex items-center rounded-xl text-sm font-medium transition-all group relative
                      ${isActive ? 'bg-red-600 text-white shadow-sm font-semibold' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]'}
                      ${isCollapsed && !isMobileOpen ? 'w-11 h-11 mx-auto justify-center px-0' : 'w-full gap-3 px-3 py-2.5'}
                    `}
                  >
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'group-hover:text-red-500 transition-colors'}`} />
                    {(!isCollapsed || isMobileOpen) && <span className="truncate">{tab.label}</span>}
                    {isCollapsed && !isMobileOpen && (
                      <span className={`absolute ${isRtl ? 'right-full mr-3' : 'left-full ml-3'} px-2 py-1 rounded bg-black/90 text-white text-xs whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-lg`}>
                        {tab.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Library Section */}
          <div>
            {(!isCollapsed || isMobileOpen) && (
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] mb-2">
                {t('sidebarLibrary', currentLang)}
              </p>
            )}
            <nav className="space-y-1">
              <button
                id="sidebar-nav-watchlist"
                onClick={() => {
                  onOpenWatchlist();
                  onCloseMobile();
                }}
                title={t('watchlist', currentLang)}
                className={`flex items-center rounded-xl text-sm font-medium transition-all group relative
                  ${isWatchlistView ? 'bg-red-600 text-white shadow-sm font-semibold' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]'}
                  ${isCollapsed && !isMobileOpen ? 'w-11 h-11 mx-auto justify-center px-0' : 'w-full gap-3 px-3 py-2.5'}
                `}
              >
                <Bookmark className={`w-5 h-5 flex-shrink-0 ${isWatchlistView ? 'text-white' : 'group-hover:text-red-500 transition-colors'}`} />
                {(!isCollapsed || isMobileOpen) && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">{t('watchlist', currentLang)}</span>
                    {watchlistCount > 0 && (
                      <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${isWatchlistView ? 'bg-white/20 text-white' : 'bg-[rgb(var(--theme-hover))] text-[rgb(var(--theme-text))]'}`}>
                        {watchlistCount}
                      </span>
                    )}
                  </div>
                )}
                {isCollapsed && !isMobileOpen && watchlistCount > 0 && (
                  <span className="absolute top-1.5 end-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-[rgb(var(--theme-panel))]" />
                )}
              </button>

              <button
                id="sidebar-nav-history"
                onClick={() => {
                  onOpenHistory();
                  onCloseMobile();
                }}
                title={t('continueWatching', currentLang)}
                className={`flex items-center rounded-xl text-sm font-medium transition-all group relative
                  ${isHistoryView ? 'bg-red-600 text-white shadow-sm font-semibold' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]'}
                  ${isCollapsed && !isMobileOpen ? 'w-11 h-11 mx-auto justify-center px-0' : 'w-full gap-3 px-3 py-2.5'}
                `}
              >
                <History className={`w-5 h-5 flex-shrink-0 ${isHistoryView ? 'text-white' : 'group-hover:text-red-500 transition-colors'}`} />
                {(!isCollapsed || isMobileOpen) && (
                  <div className="flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate">{t('continueWatching', currentLang)}</span>
                    {historyCount > 0 && (
                      <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${isHistoryView ? 'bg-white/20 text-white' : 'bg-[rgb(var(--theme-hover))] text-[rgb(var(--theme-text))]'}`}>
                        {historyCount}
                      </span>
                    )}
                  </div>
                )}
                {isCollapsed && !isMobileOpen && historyCount > 0 && (
                  <span className="absolute top-1.5 end-1.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-[rgb(var(--theme-panel))]" />
                )}
              </button>
            </nav>
          </div>

          {/* Filters Section */}
          {(!isCollapsed || isMobileOpen) && isBrowseMode && (
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] mb-2">
                {t('sidebarFilters', currentLang)}
              </p>
              <div className="space-y-1">
                {categoryFilters.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected = currentCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      id={`sidebar-cat-${cat.id}`}
                      onClick={() => {
                        onSelectCategory(cat.id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all
                        ${isSelected ? 'bg-[rgb(var(--theme-hover))] text-red-500 font-semibold' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))]/60'}
                      `}
                    >
                      <Icon className="w-4 h-4 text-inherit" />
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Genres Section */}
          {(!isCollapsed || isMobileOpen) && isBrowseMode && genres.length > 0 && (
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[rgb(var(--theme-muted))] mb-2">
                {t('sidebarGenres', currentLang)}
              </p>
              <div className="flex flex-wrap gap-1 px-1">
                <button
                  onClick={() => onSelectGenre('')}
                  className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                    currentGenre === ''
                      ? 'bg-red-600 text-white font-medium'
                      : 'bg-[rgb(var(--theme-hover))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                  }`}
                >
                  {t('allGenres', currentLang)}
                </button>
                {genres.slice(0, 10).map((g) => (
                  <button
                    key={g.id}
                    onClick={() => onSelectGenre(String(g.id))}
                    className={`text-xs px-2.5 py-1 rounded-md transition-colors truncate max-w-full ${
                      currentGenre === String(g.id)
                        ? 'bg-red-600 text-white font-medium'
                        : 'bg-[rgb(var(--theme-hover))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                    }`}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

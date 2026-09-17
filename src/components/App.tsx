import React, { useEffect, useState } from 'react';
import { fetchGenres, fetchMediaList } from './api';
import { ContinueWatching } from './components/ContinueWatching';
import { Header } from './components/Header';
import { InformationModal } from './components/InformationModal';
import { MediaCard } from './components/MediaCard';
import { MediaShowcase } from './components/MediaShowcase';
import { PlayerModal } from './components/PlayerModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { t } from './constants';
import { Genre, LanguageCode, MediaCategory, MediaItem, MediaType, ThemeType } from './types';
import { Bookmark, ChevronLeft, ChevronRight, Film, History, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { safeStorage } from './safeStorage';

export function App() {
  // Navigation & Filter State
  const [currentType, setCurrentType] = useState<MediaType>('home');
  const [currentCategory, setCurrentCategory] = useState<MediaCategory>('trending');
  const [currentGenre, setCurrentGenre] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Layout & Theme State
  const [theme, setTheme] = useState<ThemeType>(() => {
    return (safeStorage.getItem('writerstm_theme') as ThemeType) || 'dark';
  });
  const [language, setLanguage] = useState<LanguageCode>(() => {
    return (safeStorage.getItem('writerstm_language') as LanguageCode) || 'en';
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isWatchlistView, setIsWatchlistView] = useState<boolean>(false);
  const [isHistoryView, setIsHistoryView] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Media Data
  const [items, setItems] = useState<MediaItem[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Watchlist & History (Saved locally)
  const [watchlist, setWatchlist] = useState<MediaItem[]>(() => {
    try {
      const saved = safeStorage.getItem('writerstm_watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [history, setHistory] = useState<MediaItem[]>(() => {
    try {
      const saved = safeStorage.getItem('writerstm_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active Modals
  const [activePlayItem, setActivePlayItem] = useState<{
    item: MediaItem;
    season?: number;
    episode?: number;
  } | null>(null);

  const [activeInfoItem, setActiveInfoItem] = useState<MediaItem | null>(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Sync Theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    safeStorage.setItem('writerstm_theme', theme);
  }, [theme]);

  // Sync Language & RTL
  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    safeStorage.setItem('writerstm_language', language);
  }, [language]);

  // Sync Watchlist
  useEffect(() => {
    safeStorage.setItem('writerstm_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Sync History
  useEffect(() => {
    safeStorage.setItem('writerstm_history', JSON.stringify(history));
  }, [history]);

  // Fetch Genres when MediaType or Language changes
  useEffect(() => {
    async function loadGenres() {
      const g = await fetchGenres(currentType, language);
      setGenres(g);
    }
    loadGenres();
  }, [currentType, language]);

  // Fetch Media Items
  useEffect(() => {
    if (isWatchlistView || isHistoryView) return;

    let isMounted = true;
    setIsLoading(true);

    async function loadItems() {
      try {
        const { items: newItems, totalPages: newTotalPages } = await fetchMediaList(
          currentType,
          currentCategory,
          currentGenre,
          searchQuery,
          currentPage
        );
        if (isMounted) {
          setItems(newItems);
          setTotalPages(newTotalPages);
          setIsLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error('Failed to load media items', err);
          setIsLoading(false);
        }
      }
    }

    loadItems();
    return () => {
      isMounted = false;
    };
  }, [currentType, currentCategory, currentGenre, searchQuery, currentPage, isWatchlistView, isHistoryView]);

  // Handlers
  const handleSelectType = (type: MediaType) => {
    setCurrentType(type);
    setCurrentCategory('trending');
    setCurrentGenre('');
    setSearchQuery('');
    setCurrentPage(1);
    setIsWatchlistView(false);
    setIsHistoryView(false);
  };

  const handleSelectCategory = (cat: MediaCategory) => {
    setCurrentCategory(cat);
    setCurrentGenre('');
    setCurrentPage(1);
    setIsWatchlistView(false);
    setIsHistoryView(false);
  };

  const handleSelectGenre = (genreId: string) => {
    setCurrentGenre(genreId);
    setCurrentPage(1);
    setIsWatchlistView(false);
    setIsHistoryView(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
    setIsWatchlistView(false);
    setIsHistoryView(false);
  };

  const handleOpenWatchlist = () => {
    setIsWatchlistView(true);
    setIsHistoryView(false);
  };

  const handleOpenHistory = () => {
    setIsHistoryView(true);
    setIsWatchlistView(false);
  };

  const toggleBookmark = (mediaItem: MediaItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setWatchlist((prev) => {
      const exists = prev.some((w) => String(w.id) === String(mediaItem.id));
      if (exists) {
        showToast(t('removedWatchlist', language));
        return prev.filter((w) => String(w.id) !== String(mediaItem.id));
      } else {
        showToast(t('addedWatchlist', language));
        return [mediaItem, ...prev];
      }
    });
  };

  const updateHistory = (mediaItem: MediaItem, season?: number, episode?: number) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => !(String(h.id) === String(mediaItem.id) && h.type === mediaItem.type));
      const updated: MediaItem = {
        ...mediaItem,
        resumeSeason: season,
        resumeEpisode: episode
      };
      return [updated, ...filtered].slice(0, 40);
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast(t('historyCleared', language));
  };

  const handleClearWatchlist = () => {
    setWatchlist([]);
    showToast(t('watchlistCleared', language));
  };

  const handlePlayMedia = (mediaItem: MediaItem, season: number = 1, episode: number = 1) => {
    setActivePlayItem({
      item: mediaItem,
      season: mediaItem.resumeSeason || season,
      episode: mediaItem.resumeEpisode || episode
    });
  };

  // Determine which items to show
  const displayItems = isWatchlistView
    ? watchlist
    : isHistoryView
    ? history
    : items;

  const isBrowsingNormal = !isWatchlistView && !isHistoryView;
  const showHero = isBrowsingNormal && !searchQuery && !currentGenre && currentPage === 1 && items.length > 0;

  return (
    <div className="min-h-screen bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-text))] flex flex-col font-sans transition-colors">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          id="global-toast-notification"
          className="fixed bottom-6 right-6 z-50 bg-[rgb(var(--theme-panel))] text-[rgb(var(--theme-text))] border border-red-500/50 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 text-xs sm:text-sm font-semibold animate-bounce"
        >
          <Sparkles className="w-4 h-4 text-red-500 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        currentType={currentType}
        currentCategory={currentCategory}
        currentGenre={currentGenre}
        genres={genres}
        watchlistCount={watchlist.length}
        historyCount={history.length}
        isWatchlistView={isWatchlistView}
        isHistoryView={isHistoryView}
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        currentLang={language}
        onSelectType={handleSelectType}
        onSelectCategory={handleSelectCategory}
        onSelectGenre={handleSelectGenre}
        onOpenWatchlist={handleOpenWatchlist}
        onOpenHistory={handleOpenHistory}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Container */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          isSidebarCollapsed ? 'md:ms-20' : 'md:ms-64'
        }`}
      >
        {/* Header */}
        <Header
          currentType={currentType}
          searchQuery={searchQuery}
          watchlistCount={watchlist.length}
          isWatchlistView={isWatchlistView}
          currentLang={language}
          onSearchChange={handleSearch}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenWatchlist={handleOpenWatchlist}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Body Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {/* Continue Watching Row (Only on Home Browse) */}
          {isBrowsingNormal && !searchQuery && history.length > 0 && currentPage === 1 && (
            <ContinueWatching
              items={history}
              currentLang={language}
              onPlay={handlePlayMedia}
              onClearHistory={handleClearHistory}
              onShowInfo={(it) => setActiveInfoItem(it)}
            />
          )}

          {/* Hero Showcase (Only on Page 1 without query) */}
          {showHero && (
            <MediaShowcase
              items={items}
              watchlist={watchlist}
              currentLang={language}
              onPlay={handlePlayMedia}
              onToggleBookmark={toggleBookmark}
              onShowInfo={(it) => setActiveInfoItem(it)}
            />
          )}

          {/* Section Heading */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-red-500" />
              <h1 className="text-xl sm:text-2xl font-black text-[rgb(var(--theme-text))] tracking-tight">
                {isWatchlistView
                  ? t('watchlist', language)
                  : isHistoryView
                  ? t('continueWatching', language)
                  : searchQuery
                  ? `${t('searchMovies', language)}: "${searchQuery}"`
                  : t(
                      currentType === 'home'
                        ? 'tabHome'
                        : currentType === 'movie'
                        ? 'tabMovies'
                        : currentType === 'tv'
                        ? 'tabTv'
                        : currentType === 'anime'
                        ? 'tabAnime'
                        : 'tabArchive',
                      language
                    )}
              </h1>
            </div>

            {/* Clear Buttons for Watchlist/History views */}
            {isWatchlistView && watchlist.length > 0 && (
              <button
                id="clear-watchlist-btn"
                onClick={handleClearWatchlist}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('clearHistory', language)}</span>
              </button>
            )}
            {isHistoryView && history.length > 0 && (
              <button
                id="clear-history-view-btn"
                onClick={handleClearHistory}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t('clearHistory', language)}</span>
              </button>
            )}
          </div>

          {/* Grid or Empty/Loading States */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[rgb(var(--theme-muted))]">
              <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-3" />
              <p className="text-sm font-medium">{t('loadingEngine', language)}</p>
            </div>
          ) : displayItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center text-[rgb(var(--theme-muted))]">
              <Film className="w-12 h-12 text-red-500/40 mb-3" />
              <p className="text-base font-bold text-[rgb(var(--theme-text))] mb-1">
                {isWatchlistView
                  ? t('emptyWatchlist', language)
                  : isHistoryView
                  ? t('emptyHistory', language)
                  : t('noResults', language)}
              </p>
              <p className="text-xs max-w-sm">
                {isWatchlistView
                  ? 'Tap the bookmark icon on any title to save it for quick access.'
                  : 'Start watching any stream to automatically save your playback progress.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5">
              {displayItems.map((item) => (
                <MediaCard
                  key={`${item.id}-${item.type}`}
                  item={item}
                  isSaved={watchlist.some((w) => String(w.id) === String(item.id))}
                  currentLang={language}
                  onPlay={handlePlayMedia}
                  onToggleBookmark={toggleBookmark}
                  onShowInfo={(it) => setActiveInfoItem(it)}
                />
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {isBrowsingNormal && totalPages > 1 && !isLoading && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <button
                id="pagination-prev-btn"
                disabled={currentPage <= 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(p - 1, 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-red-500 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{t('prevPage', language)}</span>
              </button>

              <span className="text-xs font-bold text-[rgb(var(--theme-muted))] bg-[rgb(var(--theme-panel))] px-3 py-2 rounded-xl border border-[rgb(var(--theme-border))]">
                {currentPage} / {totalPages}
              </span>

              <button
                id="pagination-next-btn"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(p + 1, totalPages));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-1 px-4 py-2 rounded-xl bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-red-500 transition-all"
              >
                <span>{t('nextPage', language)}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Active Streaming Player Modal */}
      {activePlayItem && (
        <PlayerModal
          item={activePlayItem.item}
          initialSeason={activePlayItem.season}
          initialEpisode={activePlayItem.episode}
          isSaved={watchlist.some((w) => String(w.id) === String(activePlayItem.item.id))}
          currentLang={language}
          onClose={() => setActivePlayItem(null)}
          onToggleBookmark={toggleBookmark}
          onUpdateHistory={updateHistory}
          onShowToast={showToast}
          onShowInfo={(it) => setActiveInfoItem(it)}
        />
      )}

      {/* Release Information Modal */}
      {activeInfoItem && (
        <InformationModal
          item={activeInfoItem}
          isOpen={true}
          onClose={() => setActiveInfoItem(null)}
          onPlay={handlePlayMedia}
          isWatchlisted={watchlist.some((w) => String(w.id) === String(activeInfoItem.id))}
          onToggleWatchlist={toggleBookmark}
          language={language}
        />
      )}

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          currentTheme={theme}
          currentLang={language}
          onThemeChange={setTheme}
          onLangChange={setLanguage}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

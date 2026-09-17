import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Film,
  Info,
  Layers,
  Play,
  Radio,
  Sparkles,
  Star,
  Tv,
  X
} from 'lucide-react';
import { fetchMediaDetails, fetchSeasonEpisodes, fetchTvSeasons } from '../api';
import { t } from '../constants';
import { DetailedMedia, EpisodeInfo, LanguageCode, MediaItem, SeasonInfo } from '../types';

interface InformationModalProps {
  item: MediaItem;
  isOpen: boolean;
  onClose: () => void;
  onPlay: (item: MediaItem, season?: number, episode?: number) => void;
  isWatchlisted: boolean;
  onToggleWatchlist: (item: MediaItem) => void;
  language: LanguageCode;
}

export const InformationModal: React.FC<InformationModalProps> = ({
  item,
  isOpen,
  onClose,
  onPlay,
  isWatchlisted,
  onToggleWatchlist,
  language
}) => {
  const [details, setDetails] = useState<DetailedMedia | null>(null);
  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [activeSeason, setActiveSeason] = useState<number>(1);
  const [episodes, setEpisodes] = useState<EpisodeInfo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !item) {
      setDetails(null);
      setEpisodes([]);
      setSeasons([]);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        const d = await fetchMediaDetails(item.type, item.id);
        if (!isMounted) return;
        setDetails(d);

        if (item.type === 'tv' || item.type === 'anime') {
          const sList = await fetchTvSeasons(item.id);
          if (!isMounted) return;
          setSeasons(sList);
          const firstSeason = sList.length > 0 ? sList[0].season_number : 1;
          setActiveSeason(firstSeason);
          setIsLoadingEpisodes(true);
          const eps = await fetchSeasonEpisodes(item.id, firstSeason);
          if (!isMounted) return;
          setEpisodes(eps);
          setIsLoadingEpisodes(false);
        }
      } catch (err) {
        if (!isMounted) return;
        console.error('Error fetching details:', err);
        setError('Failed to load release information.');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => { isMounted = false; };
  }, [isOpen, item]);

  const handleSeasonChange = async (sNum: number) => {
    if (!item) return;
    setActiveSeason(sNum);
    setIsLoadingEpisodes(true);
    try {
      const eps = await fetchSeasonEpisodes(item.id, sNum);
      setEpisodes(eps);
    } catch (err) {
      console.error('Failed to change season episodes:', err);
    } finally {
      setIsLoadingEpisodes(false);
    }
  };

  if (!isOpen || !item) return null;

  const isTvOrAnime = item.type === 'tv' || item.type === 'anime';

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'TBA (To Be Announced)';
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime())
        ? dateStr
        : d.toLocaleDateString(language === 'bn' ? 'bn-BD' : language === 'ar' ? 'ar-EG' : 'en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
    } catch {
      return dateStr;
    }
  };

  const getReleaseStatusBadge = (dateStr?: string) => {
    if (!dateStr) return null;
    const releaseTime = new Date(dateStr).getTime();
    const now = Date.now();
    const diff = releaseTime - now;
    if (diff <= 0) return 'Aired';
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days === 1 ? 'Releases tomorrow!' : `Releases in ${days} days`;
  };

  return (
    <div
      id="information-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="information-modal-container"
        className="relative w-full max-w-4xl bg-stone-900 border border-stone-800 rounded-2xl shadow-2xl overflow-hidden text-stone-200 my-auto max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Banner Header */}
        <div className="relative h-64 sm:h-80 w-full shrink-0 overflow-hidden bg-stone-950">
          {item.backdrop && (
            <img
              src={item.backdrop}
              alt={item.title}
              className="w-full h-full object-cover object-center filter brightness-60 scale-105 transition-transform duration-700"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/60 to-transparent" />

          <button
            id="information-modal-close"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-stone-900/80 hover:bg-stone-800 text-stone-300 hover:text-white border border-stone-700/60 transition shadow-lg"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-600/90 text-white uppercase tracking-wider shadow-md backdrop-blur-sm flex items-center gap-1.5">
              {item.type === 'anime' ? <Sparkles className="w-3.5 h-3.5" /> : item.type === 'tv' ? <Tv className="w-3.5 h-3.5" /> : <Film className="w-3.5 h-3.5" />}
              {t(`tab${item.type.charAt(0).toUpperCase() + item.type.slice(1)}`, language)}
            </span>
            {details?.status && (
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-stone-800/90 text-amber-300 border border-amber-500/30 backdrop-blur-sm">
                {details.status}
              </span>
            )}
          </div>

          <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-col sm:flex-row sm:items-end gap-4">
            <img
              src={item.poster || item.backdrop}
              alt={item.title}
              className="hidden sm:block w-28 h-40 object-cover rounded-xl shadow-2xl border-2 border-stone-700/80 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight line-clamp-2 drop-shadow-md">
                {item.title}
              </h2>
              {details?.tagline && (
                <p className="text-xs sm:text-sm text-stone-300 italic mt-0.5 line-clamp-1">
                  "{details.tagline}"
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2.5 mt-2.5 text-xs text-stone-300">
                {item.year !== 'N/A' && (
                  <span className="flex items-center gap-1 font-medium bg-stone-800/80 px-2 py-0.5 rounded">
                    <Calendar className="w-3.5 h-3.5 text-red-400" />
                    {item.year}
                  </span>
                )}
                {item.rating !== 'N/A' && (
                  <span className="flex items-center gap-1 font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    {item.rating}
                  </span>
                )}
                {details?.runtime && (
                  <span className="flex items-center gap-1 bg-stone-800/80 px-2 py-0.5 rounded">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    {Math.floor(details.runtime / 60)}h {details.runtime % 60}m
                  </span>
                )}
                {details?.numberOfSeasons && (
                  <span className="flex items-center gap-1 bg-stone-800/80 px-2 py-0.5 rounded">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    {details.numberOfSeasons} {details.numberOfSeasons === 1 ? 'Season' : 'Seasons'}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                id="info-play-now-btn"
                onClick={() => {
                  onPlay(item, 1, 1);
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-red-900/30 transition"
              >
                <Play className="w-4 h-4 fill-white" />
                {t('playNow', language)}
              </button>
              <button
                id="info-watchlist-btn"
                onClick={() => onToggleWatchlist(item)}
                className={`p-2.5 rounded-xl border transition ${
                  isWatchlisted
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                    : 'bg-stone-800/90 border-stone-700 hover:bg-stone-700 text-stone-200'
                }`}
                title="Watchlist"
              >
                {isWatchlisted ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {isLoading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-stone-400">{t('loadingEngine', language)}</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          ) : (
            <>
              {/* Release Date Info */}
              <div className="bg-stone-950/70 border border-stone-800/80 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white uppercase tracking-wider border-b border-stone-800 pb-2">
                  <Calendar className="w-4 h-4 text-red-500" />
                  <span>{t('releaseDate', language)} &amp; {t('status', language)}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                  <div className="bg-stone-900/90 p-3 rounded-lg border border-stone-800">
                    <p className="text-xs text-stone-400 font-medium mb-1">
                      {t(isTvOrAnime ? 'premiered' : 'releaseDate', language)}
                    </p>
                    <p className="text-stone-100 font-semibold flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-red-400 shrink-0" />
                      {formatDate(details?.releaseDate || details?.firstAirDate)}
                    </p>
                  </div>

                  <div className="bg-stone-900/90 p-3 rounded-lg border border-stone-800">
                    <p className="text-xs text-stone-400 font-medium mb-1">{t('status', language)}</p>
                    <p className="text-emerald-400 font-semibold flex items-center gap-1.5">
                      <Radio className="w-4 h-4 text-emerald-400 animate-pulse shrink-0" />
                      {details?.status || 'Active'}
                    </p>
                  </div>

                  {isTvOrAnime && details?.networks && details.networks.length > 0 ? (
                    <div className="bg-stone-900/90 p-3 rounded-lg border border-stone-800">
                      <p className="text-xs text-stone-400 font-medium mb-1">{t('network', language)}</p>
                      <p className="text-stone-200 font-semibold flex items-center gap-1.5">
                        <Radio className="w-4 h-4 text-blue-400 shrink-0" />
                        {details.networks.map((n) => n.name).join(', ')}
                      </p>
                    </div>
                  ) : details?.runtime ? (
                    <div className="bg-stone-900/90 p-3 rounded-lg border border-stone-800">
                      <p className="text-xs text-stone-400 font-medium mb-1">{t('runtime', language)}</p>
                      <p className="text-stone-200 font-semibold flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                        {Math.floor(details.runtime / 60)}h {details.runtime % 60}m ({details.runtime} mins)
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Next Episode Broadcast Card */}
              {isTvOrAnime && (
                <div className="space-y-3">
                  {details?.nextEpisodeToAir ? (
                    <div className="bg-gradient-to-r from-red-950/40 via-stone-900/90 to-stone-900/90 border border-red-500/40 rounded-xl p-4 sm:p-5 relative overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600 text-white font-semibold text-xs uppercase tracking-wider shadow">
                          <Clock className="w-3.5 h-3.5" />
                          {t('nextEpisode', language)}
                        </span>
                        <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/20">
                          {getReleaseStatusBadge(details.nextEpisodeToAir.air_date)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white mt-2">
                        Season {details.nextEpisodeToAir.season_number}, Episode {details.nextEpisodeToAir.episode_number}: {details.nextEpisodeToAir.name || 'Untitled'}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-stone-300">
                        <span className="flex items-center gap-1 text-red-300 font-semibold">
                          <Calendar className="w-4 h-4" />
                          {t('scheduleDateAndTime', language)}: {formatDate(details.nextEpisodeToAir.air_date)}
                        </span>
                      </div>

                      {details.nextEpisodeToAir.overview && (
                        <p className="text-xs text-stone-400 mt-2 line-clamp-2">
                          {details.nextEpisodeToAir.overview}
                        </p>
                      )}
                    </div>
                  ) : details?.status === 'Ended' ? (
                    <div className="p-3 bg-stone-900/60 border border-stone-800 rounded-lg text-xs text-stone-400 flex items-center gap-2">
                      <Info className="w-4 h-4 text-stone-400 shrink-0" />
                      <span>This series has concluded. All episodes are available for streaming.</span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Episodes Air Schedule */}
              {isTvOrAnime && seasons.length > 0 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-3">
                    <div className="flex items-center gap-2">
                      <Tv className="w-4 h-4 text-red-500" />
                      <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                        {t('airSchedule', language)}
                      </h3>
                    </div>

                    <div className="relative">
                      <select
                        id="info-season-select"
                        value={activeSeason}
                        onChange={(e) => handleSeasonChange(Number(e.target.value))}
                        className="appearance-none bg-stone-800 text-stone-200 text-xs font-semibold px-3 py-1.5 pr-8 rounded-lg border border-stone-700 hover:border-stone-600 focus:outline-none focus:ring-1 focus:ring-red-500 cursor-pointer"
                      >
                        {seasons.map((s) => (
                          <option key={s.season_number} value={s.season_number}>
                            {s.name} ({s.episode_count || 0} episodes)
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400" />
                    </div>
                  </div>

                  {isLoadingEpisodes ? (
                    <div className="py-8 text-center">
                      <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
                      {episodes.map((ep) => {
                        const isUpcoming = ep.air_date ? new Date(ep.air_date).getTime() > Date.now() : false;
                        return (
                          <div
                            key={ep.episode_number}
                            className={`p-3 rounded-xl border transition flex flex-col justify-between ${
                              isUpcoming
                                ? 'bg-amber-950/20 border-amber-500/30'
                                : 'bg-stone-900/70 border-stone-800 hover:border-stone-700'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">
                                  Ep {ep.episode_number}
                                </span>
                                {ep.air_date && (
                                  <span className={`text-[11px] font-medium flex items-center gap-1 ${isUpcoming ? 'text-amber-400' : 'text-stone-400'}`}>
                                    <Calendar className="w-3 h-3" />
                                    {formatDate(ep.air_date)}
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-semibold text-white line-clamp-1">
                                {ep.name || `Episode ${ep.episode_number}`}
                              </h4>
                              {ep.overview && (
                                <p className="text-xs text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                                  {ep.overview}
                                </p>
                              )}
                            </div>

                            <div className="mt-3 pt-2 border-t border-stone-800/60 flex items-center justify-between">
                              <span className="text-[11px] text-stone-500">
                                {isUpcoming ? 'Upcoming Premiere' : 'Ready to Stream'}
                              </span>
                              <button
                                onClick={() => {
                                  onPlay(item, activeSeason, ep.episode_number);
                                  onClose();
                                }}
                                className="px-2.5 py-1 rounded-md bg-stone-800 hover:bg-red-600 text-stone-200 hover:text-white text-xs font-medium transition flex items-center gap-1.5"
                              >
                                <Play className="w-3 h-3 fill-current" />
                                {t('playEpisode', language)}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Storyline */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                  Storyline &amp; Synopsis
                </h3>
                <p className="text-sm text-stone-300 leading-relaxed">
                  {details?.overview || item.overview}
                </p>
              </div>

              {/* Genres */}
              {details?.genres && details.genres.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                    Genres
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {details.genres.map((g) => (
                      <span
                        key={g.id}
                        className="text-xs px-3 py-1 rounded-full bg-stone-800 text-stone-300 border border-stone-700/60"
                      >
                        {g.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

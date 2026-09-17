import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  HardDrive,
  Info,
  ListOrdered,
  Loader2,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCw,
  Server,
  Shield,
  ShieldCheck,
  X
} from 'lucide-react';
import { fetchArchiveVideoUrl, fetchImdbId, fetchSeasonEpisodes, fetchTorrentioStreams, fetchTvSeasons, resolveAnimeTmdbId } from '../api';
import { getEmbedUrl, STREAMING_SERVERS, t } from '../constants';
import { safeStorage } from '../safeStorage';
import { EpisodeInfo, LanguageCode, MediaItem, SeasonInfo, TorrentioStream } from '../types';

interface PlayerModalProps {
  item: MediaItem;
  initialSeason?: number;
  initialEpisode?: number;
  isSaved: boolean;
  currentLang: LanguageCode;
  onClose: () => void;
  onToggleBookmark: (item: MediaItem, e?: React.MouseEvent) => void;
  onUpdateHistory: (item: MediaItem, season?: number, episode?: number) => void;
  onShowToast: (msg: string) => void;
  onShowInfo?: (item: MediaItem) => void;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({
  item,
  initialSeason = 1,
  initialEpisode = 1,
  isSaved,
  currentLang,
  onClose,
  onToggleBookmark,
  onUpdateHistory,
  onShowToast,
  onShowInfo
}) => {
  const [currentServer, setCurrentServer] = useState<string>(
    () => safeStorage.getItem('writerstm_preferred_server') || 'vidsrc_to'
  );
  const [adShield, setAdShield] = useState<boolean>(false);
  const [clickShieldBypassed, setClickShieldBypassed] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isLandscape, setIsLandscape] = useState<boolean>(false);
  const [audioMode, setAudioMode] = useState<'sub' | 'dub'>('sub');

  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [episodes, setEpisodes] = useState<EpisodeInfo[]>([]);
  const [selectedSeason, setSelectedSeason] = useState<number>(initialSeason);
  const [selectedEpisode, setSelectedEpisode] = useState<number>(initialEpisode);
  const [resolvedTmdbId, setResolvedTmdbId] = useState<string | number>(item.id);

  const [archiveVideoUrl, setArchiveVideoUrl] = useState<string | null>(null);
  const [torrentStreams, setTorrentStreams] = useState<TorrentioStream[]>([]);
  const [isLoadingStreams, setIsLoadingStreams] = useState<boolean>(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const [isIframeLoading, setIsIframeLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Initialize media, seasons, episodes
  useEffect(() => {
    let isMounted = true;
    async function initMedia() {
      setIsIframeLoading(true);
      setLoadError(null);
      setArchiveVideoUrl(null);
      setTorrentStreams([]);

      if (item.type === 'archive') {
        onUpdateHistory(item);
        const url = await fetchArchiveVideoUrl(String(item.id));
        if (isMounted) {
          if (url) setArchiveVideoUrl(url);
          else setLoadError('No direct video file found in archive.');
          setIsIframeLoading(false);
        }
        return;
      }

      let activeId = item.id;
      if (item.type === 'anime') {
        if (activeId && !isNaN(Number(activeId))) {
          if (isMounted) setResolvedTmdbId(activeId);
        } else {
          const foundId = await resolveAnimeTmdbId(item.title);
          if (foundId) {
            activeId = foundId;
            if (isMounted) setResolvedTmdbId(foundId);
          } else {
            if (isMounted) {
              setLoadError('Could not match anime series metadata.');
              setIsIframeLoading(false);
            }
            return;
          }
        }
      }

      if (item.type === 'tv' || item.type === 'anime') {
        const seasonList = await fetchTvSeasons(activeId);
        if (isMounted && seasonList.length > 0) {
          setSeasons(seasonList);
          const initialS = seasonList.some(s => s.season_number === initialSeason)
            ? initialSeason
            : seasonList[0].season_number;
          setSelectedSeason(initialS);

          const epList = await fetchSeasonEpisodes(activeId, initialS);
          if (isMounted) {
            setEpisodes(epList);
            const initialEp = epList.some(e => e.episode_number === initialEpisode)
              ? initialEpisode
              : epList[0]?.episode_number || 1;
            setSelectedEpisode(initialEp);
            onUpdateHistory(item, initialS, initialEp);
            setIsIframeLoading(false);
          }
        } else if (isMounted) {
          setIsIframeLoading(false);
        }
      } else {
        onUpdateHistory(item);
        if (isMounted) setIsIframeLoading(false);
      }
    }

    initMedia();
    return () => { isMounted = false; };
  }, [item.id, item.type]);

  const handleSeasonChange = async (sNum: number) => {
    setSelectedSeason(sNum);
    setIsIframeLoading(true);
    const eps = await fetchSeasonEpisodes(resolvedTmdbId, sNum);
    setEpisodes(eps);
    const epNum = eps.length > 0 ? eps[0].episode_number : 1;
    setSelectedEpisode(epNum);
    onUpdateHistory(item, sNum, epNum);
    setIsIframeLoading(false);
  };

  const handleEpisodeChange = (epNum: number) => {
    setSelectedEpisode(epNum);
    onUpdateHistory(item, selectedSeason, epNum);
  };

  const handleServerSelect = (srvId: string) => {
    setCurrentServer(srvId);
    safeStorage.setItem('writerstm_preferred_server', srvId);
  };

  // Torrentio / external stream loading
  useEffect(() => {
    if (currentServer === 'torrentio' || currentServer === 'direct_ext') {
      let isMounted = true;
      async function loadStreams() {
        setIsLoadingStreams(true);
        setStreamError(null);
        try {
          const imdbId = await fetchImdbId(item.type, resolvedTmdbId);
          if (!imdbId) throw new Error('IMDB identifier not found for this media.');
          const streams = await fetchTorrentioStreams(imdbId, item.type, selectedSeason, selectedEpisode);
          if (isMounted) {
            if (streams.length === 0) setStreamError(t('noStreamsFound', currentLang));
            else setTorrentStreams(streams);
            setIsLoadingStreams(false);
          }
        } catch (err: any) {
          if (isMounted) {
            setStreamError(err.message || 'Failed to search external streams.');
            setIsLoadingStreams(false);
          }
        }
      }
      loadStreams();
      return () => { isMounted = false; };
    }
  }, [currentServer, item.type, resolvedTmdbId, selectedSeason, selectedEpisode, currentLang]);

  const toggleRotate = async () => {
    const nextState = !isLandscape;
    setIsLandscape(nextState);
    try {
      if (nextState) {
        if (screen.orientation && (screen.orientation as any).lock) {
          await (screen.orientation as any).lock('landscape').catch(() => {});
        }
      } else {
        if (screen.orientation && screen.orientation.unlock) {
          screen.orientation.unlock();
        }
      }
    } catch {
      // Ignored
    }
  };

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
      setIsLandscape(false);
    } else {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => {});
      }
      setIsFullscreen(true);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      const fsActive = !!document.fullscreenElement;
      setIsFullscreen(fsActive);
      if (!fsActive) setIsLandscape(false);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleAdShield = () => {
    const nextShield = !adShield;
    setAdShield(nextShield);
    onShowToast(t(nextShield ? 'toastShieldOn' : 'toastShieldOff', currentLang));
  };

  const copyLink = (linkText: string) => {
    navigator.clipboard.writeText(linkText).then(() => {
      setCopiedUrl(linkText);
      onShowToast(t('linkCopied', currentLang));
      setTimeout(() => setCopiedUrl(null), 2500);
    });
  };

  const launchApp = (streamUrl: string) => {
    if (/Android/i.test(navigator.userAgent)) {
      const intentUrl = `intent:${streamUrl}#Intent;package=org.videolan.vlc;type=video/*;end`;
      window.location.href = intentUrl;
    } else {
      window.open(streamUrl, '_blank');
    }
  };

  const handleReloadStream = () => {
    setIsIframeLoading(true);
    if (iframeRef.current) {
      const prevSrc = iframeRef.current.src;
      iframeRef.current.src = 'about:blank';
      setTimeout(() => {
        if (iframeRef.current) iframeRef.current.src = prevSrc;
        setIsIframeLoading(false);
      }, 100);
    } else {
      setIsIframeLoading(false);
    }
  };

  const activeStreamUrl = archiveVideoUrl || getEmbedUrl(currentServer, resolvedTmdbId, item.type, selectedSeason, selectedEpisode, audioMode);
  const isExternalHub = currentServer === 'torrentio' || currentServer === 'direct_ext';
  const isTvOrAnime = item.type === 'tv' || item.type === 'anime';

  return (
    <div
      id="player-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 transition-all"
    >
      <div
        ref={containerRef}
        id="player-modal-container"
        className={`w-full max-w-5xl max-h-[95vh] bg-[rgb(var(--theme-bg))] rounded-3xl border border-[rgb(var(--theme-border))] shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ${
          isFullscreen ? 'webview-fullscreen !max-w-none !max-h-none !rounded-none !border-0' : ''
        } ${isLandscape ? 'force-landscape' : ''}`}
      >
        {/* Top Header */}
        <div className="h-14 px-4 bg-[rgb(var(--theme-panel))] border-b border-[rgb(var(--theme-border))] flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[rgb(var(--theme-text))] truncate">
              {item.title}
              {isTvOrAnime && (
                <span className="text-red-500 font-normal ml-2">
                  (S{selectedSeason} : E{selectedEpisode})
                </span>
              )}
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {onShowInfo && (
              <button
                onClick={() => onShowInfo(item)}
                className="p-2 rounded-lg border bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))] border-[rgb(var(--theme-border))] hover:text-blue-400 hover:border-blue-400/50 transition-all"
                title={t('information', currentLang)}
              >
                <Info className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={(e) => onToggleBookmark(item, e)}
              className={`p-2 rounded-lg border transition-all ${
                isSaved
                  ? 'bg-red-600 text-white border-red-500 shadow-sm'
                  : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))] border-[rgb(var(--theme-border))] hover:text-[rgb(var(--theme-text))]'
              }`}
              title={t('watchlist', currentLang)}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
            </button>
            <button
              id="close-player-modal-btn"
              onClick={onClose}
              className="p-2 rounded-lg bg-red-600/10 text-red-500 hover:bg-red-600/20 border border-red-500/20 transition-colors"
              title="Close player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 flex flex-col overflow-y-auto hide-scrollbar">
          {/* Controls Bar */}
          <div className="px-4 py-2.5 bg-[rgb(var(--theme-panel))] border-b border-[rgb(var(--theme-border))] flex flex-wrap items-center justify-between gap-2.5 text-xs">
            {/* Server Selector */}
            <div className="flex items-center gap-1.5 min-w-[200px]">
              <Server className="w-4 h-4 text-red-500 flex-shrink-0" />
              <select
                id="player-server-select"
                value={currentServer}
                onChange={(e) => handleServerSelect(e.target.value)}
                className="bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] rounded-lg px-2.5 py-1.5 text-xs outline-none cursor-pointer hover:border-red-500 transition-colors"
              >
                {STREAMING_SERVERS.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                id="player-adshield-btn"
                onClick={toggleAdShield}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-semibold uppercase tracking-wider text-[11px] transition-all ${
                  adShield
                    ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400'
                    : 'bg-[rgb(var(--theme-bg))] border-[rgb(var(--theme-border))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                }`}
                title="Toggle sandbox mode against popup redirects"
              >
                {adShield ? <ShieldCheck className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
                <span>{t(adShield ? 'adShieldOn' : 'adShieldOff', currentLang)}</span>
              </button>

              <div className="flex items-center bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] rounded-lg p-0.5">
                <button
                  onClick={() => setAudioMode('sub')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                    audioMode === 'sub' ? 'bg-red-600 text-white' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                  }`}
                >
                  {t('sub', currentLang)}
                </button>
                <button
                  onClick={() => setAudioMode('dub')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                    audioMode === 'dub' ? 'bg-red-600 text-white' : 'text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))]'
                  }`}
                >
                  {t('dub', currentLang)}
                </button>
              </div>

              <button
                id="player-reload-btn"
                onClick={handleReloadStream}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-all active:scale-95"
                title="Reload Stream"
              >
                <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-xs font-semibold hidden sm:inline">Reload</span>
              </button>

              <a
                id="player-direct-btn"
                href={activeStreamUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/30 text-blue-400 hover:bg-blue-600 hover:text-white transition-all text-xs font-semibold active:scale-95"
                title="Open stream in external tab / player (useful if mobile shields block iframe)"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Open Tab</span>
              </a>

              <button
                id="player-rotate-btn"
                onClick={toggleRotate}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-all active:scale-95"
                title={isLandscape ? 'Rotate to Portrait' : 'Rotate to Landscape'}
              >
                <RotateCw className={`w-3.5 h-3.5 text-red-500 ${isLandscape ? 'rotate-90' : ''}`} />
                <span className="text-xs font-semibold">{isLandscape ? 'Portrait' : 'Rotate'}</span>
              </button>

              <button
                id="player-fullscreen-btn"
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] transition-all active:scale-95"
                title={t(isFullscreen ? 'exitFullscreen' : 'fullscreen', currentLang)}
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline font-medium">
                  {t(isFullscreen ? 'exitFullscreen' : 'fullscreen', currentLang)}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Server Switcher Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2 bg-[rgb(var(--theme-bg))] border-b border-[rgb(var(--theme-border))] scrollbar-none text-[11px]">
            <span className="font-bold text-[rgb(var(--theme-muted))] whitespace-nowrap me-1">Fast Servers:</span>
            {STREAMING_SERVERS.slice(0, 9).map((srv) => (
              <button
                key={srv.id}
                onClick={() => handleServerSelect(srv.id)}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-all ${
                  currentServer === srv.id
                    ? 'bg-red-600 text-white shadow-sm font-bold scale-[1.02]'
                    : 'bg-[rgb(var(--theme-panel))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] border border-[rgb(var(--theme-border))]'
                }`}
              >
                {srv.name.split(' (')[0]}
              </button>
            ))}
          </div>

          {/* Player Screen Area */}
          <div
            className={`relative w-full ${
              isFullscreen || isLandscape
                ? 'flex-1 h-full'
                : isExternalHub
                ? 'min-h-[380px] sm:min-h-[460px] max-h-[70vh]'
                : 'aspect-video'
            } bg-black flex flex-col items-center justify-center overflow-hidden`}
          >
            {(isFullscreen || isLandscape) && (
              <div className="absolute top-3 end-3 z-50 flex items-center gap-2 bg-black/75 backdrop-blur-md p-1.5 rounded-xl border border-white/20 shadow-lg">
                <button
                  onClick={toggleRotate}
                  className="p-1.5 rounded-lg text-white hover:bg-white/20 transition-colors"
                  title="Rotate Screen"
                >
                  <RotateCw className={`w-4 h-4 text-white ${isLandscape ? 'rotate-90' : ''}`} />
                </button>
                <button
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded-lg text-white hover:bg-white/20 transition-colors"
                  title={t('exitFullscreen', currentLang)}
                >
                  <Minimize2 className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                  title="Close"
                >
                  <X className="w-4 h-4 text-red-400" />
                </button>
              </div>
            )}

            {isExternalHub ? (
              /* External Stream Hub / Torrentio Manager (FIXED ISSUE IN IMAGE) */
              <div className="w-full h-full p-3 sm:p-5 md:p-6 overflow-y-auto overflow-x-hidden bg-[rgb(var(--theme-bg))] flex flex-col items-stretch box-border">
                <div className="mb-4 bg-[rgb(var(--theme-panel))] p-4 rounded-2xl border border-[rgb(var(--theme-border))] w-full">
                  <h3 className="text-base font-bold text-[rgb(var(--theme-text))] flex items-center gap-2">
                    <HardDrive className="w-5 h-5 text-red-500" />
                    <span>{t(currentServer === 'torrentio' ? 'torrentioTitle' : 'extHubTitle', currentLang)}</span>
                  </h3>
                  <p className="text-xs text-[rgb(var(--theme-muted))] mt-1">
                    {t(currentServer === 'torrentio' ? 'torrentioDesc' : 'extHubDesc', currentLang)}
                  </p>
                </div>

                {isLoadingStreams && (
                  <div className="flex flex-col items-center justify-center py-12 text-[rgb(var(--theme-muted))]">
                    <Loader2 className="w-8 h-8 animate-spin text-red-500 mb-2" />
                    <p className="text-sm font-medium">{t('loadingEngine', currentLang)}</p>
                  </div>
                )}

                {streamError && !isLoadingStreams && (
                  <div className="flex flex-col items-center justify-center py-10 text-center w-full">
                    <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
                    <p className="text-sm font-semibold text-[rgb(var(--theme-text))] mb-3">{streamError}</p>
                    <button
                      onClick={() => handleServerSelect('vidsrc_to')}
                      className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-500 transition-colors"
                    >
                      {t('useWebPlayer', currentLang)}
                    </button>
                  </div>
                )}

                {/* Stream Item Cards (Full Width, No Horizontal Overflow, No Gaps) */}
                {!isLoadingStreams && !streamError && (
                  <div className="space-y-3 w-full">
                    {torrentStreams.map((stream, idx) => {
                      const fullTitle = stream.title || stream.name || `Stream #${idx + 1}`;
                      const qualityMatch = fullTitle.match(/4k|2160p|1080p|720p|480p/i);
                      const quality = qualityMatch ? qualityMatch[0].toUpperCase() : 'HD';
                      const sizeMatch = fullTitle.match(/(\d+(?:\.\d+)?\s*(GB|MB))/i);
                      const size = sizeMatch ? sizeMatch[1] : '';
                      const streamUrl = stream.url || (stream.infoHash ? `magnet:?xt=urn:btih:${stream.infoHash}` : '#');

                      return (
                        <div
                          key={idx}
                          className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 rounded-2xl bg-[rgb(var(--theme-panel))] border border-[rgb(var(--theme-border))] hover:border-red-500/50 transition-all shadow-sm overflow-hidden box-border"
                        >
                          {/* Left Title & Tags */}
                          <div className="flex-1 min-w-0 w-full overflow-hidden">
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-md bg-red-600/20 border border-red-500/30 text-red-400 font-bold text-[10px] uppercase tracking-wider">
                                {quality}
                              </span>
                              {size && (
                                <span className="text-[11px] font-semibold text-[rgb(var(--theme-muted))] bg-[rgb(var(--theme-bg))] px-2 py-0.5 rounded-md border border-[rgb(var(--theme-border))]">
                                  {size}
                                </span>
                              )}
                            </div>
                            <p
                              className="text-xs sm:text-sm font-semibold text-[rgb(var(--theme-text))] truncate w-full block"
                              title={fullTitle}
                            >
                              {fullTitle}
                            </p>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[rgb(var(--theme-border))]/60">
                            <button
                              onClick={() => launchApp(streamUrl)}
                              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-500 active:scale-95 text-xs font-bold uppercase tracking-wider transition-all shadow-md"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>{t('launchApp', currentLang)}</span>
                            </button>
                            <button
                              onClick={() => copyLink(streamUrl)}
                              className="p-2.5 rounded-xl border border-[rgb(var(--theme-border))] bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))] hover:text-[rgb(var(--theme-text))] hover:bg-[rgb(var(--theme-hover))] active:scale-95 transition-all shrink-0"
                              title={t('copyLink', currentLang)}
                            >
                              {copiedUrl === streamUrl ? (
                                <Check className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : archiveVideoUrl ? (
              <video src={archiveVideoUrl} controls autoPlay className="w-full h-full object-contain" />
            ) : (
              <>
                {!clickShieldBypassed && (
                  <div
                    id="player-click-shield"
                    onClick={() => setClickShieldBypassed(true)}
                    className="absolute inset-0 z-20 cursor-pointer bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center transition-opacity"
                  >
                    <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white shadow-2xl mb-3 hover:scale-110 transition-transform">
                      <div className="w-0 h-0 border-y-8 border-y-transparent border-l-12 border-l-white ml-1" />
                    </div>
                    <span className="text-white text-xs sm:text-sm font-medium bg-black/80 px-4 py-1.5 rounded-full border border-white/20">
                      {t('clickToPlay', currentLang)}
                    </span>
                  </div>
                )}
                <iframe
                  ref={iframeRef}
                  id="player-video-frame"
                  src={activeStreamUrl}
                  allowFullScreen
                  allow="autoplay; fullscreen"
                  sandbox={adShield ? 'allow-scripts allow-same-origin allow-forms' : undefined}
                  className="w-full h-full border-0"
                />
              </>
            )}

            {isIframeLoading && !isExternalHub && (
              <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-10">
                <Loader2 className="w-10 h-10 animate-spin text-red-500 mb-3" />
                <p className="text-zinc-400 text-xs sm:text-sm font-medium">
                  {t('connectingStream', currentLang)}
                </p>
              </div>
            )}
          </div>

          {/* TV / Anime Episode List Drawer */}
          {isTvOrAnime && seasons.length > 0 && (
            <div className="p-4 bg-[rgb(var(--theme-panel))] border-t border-[rgb(var(--theme-border))]">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <ListOrdered className="w-4 h-4 text-red-500" />
                  <h3 className="text-sm font-bold text-[rgb(var(--theme-text))]">
                    {t('episodes', currentLang)}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-[rgb(var(--theme-muted))]">
                    {t('season', currentLang)}:
                  </label>
                  <select
                    id="player-season-select"
                    value={selectedSeason}
                    onChange={(e) => handleSeasonChange(Number(e.target.value))}
                    className="bg-[rgb(var(--theme-bg))] border border-[rgb(var(--theme-border))] text-[rgb(var(--theme-text))] rounded-lg px-2.5 py-1 text-xs outline-none cursor-pointer hover:border-red-500 transition-colors"
                  >
                    {seasons.map((s) => (
                      <option key={s.season_number} value={s.season_number}>
                        {t('season', currentLang)} {s.season_number} ({s.episode_count || '?'} eps)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-48 overflow-y-auto hide-scrollbar p-1">
                {episodes.map((ep) => {
                  const isCurrent = ep.episode_number === selectedEpisode;
                  return (
                    <button
                      key={ep.episode_number}
                      id={`episode-btn-${ep.episode_number}`}
                      onClick={() => handleEpisodeChange(ep.episode_number)}
                      className={`text-left p-2.5 rounded-xl border text-xs font-medium transition-all truncate flex items-center gap-2 ${
                        isCurrent
                          ? 'bg-red-600 text-white border-red-500 shadow-sm font-bold'
                          : 'bg-[rgb(var(--theme-bg))] text-[rgb(var(--theme-muted))] border-[rgb(var(--theme-border))] hover:text-[rgb(var(--theme-text))] hover:border-red-500/50'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">{ep.episode_number}.</span>
                      <div className="truncate flex-1">
                        <span className="truncate block">{ep.name || `Ep ${ep.episode_number}`}</span>
                        {ep.air_date && (
                          <span
                            className={`text-[9px] block ${
                              isCurrent ? 'text-white/80' : 'text-[rgb(var(--theme-muted))]'
                            }`}
                          >
                            {ep.air_date}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

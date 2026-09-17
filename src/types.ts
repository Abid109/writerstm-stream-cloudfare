export type MediaType = 'home' | 'movie' | 'tv' | 'anime' | 'archive';
export type MediaCategory = 'trending' | 'popular' | 'top_rated';
export type ThemeType = 'dark' | 'light' | 'blue' | 'purple';
export type LanguageCode = 'en' | 'bn' | 'ar' | 'es' | 'fr' | 'hi';

export interface MediaItem {
  id: string | number;
  type: 'movie' | 'tv' | 'anime' | 'archive';
  originalType: string;
  title: string;
  poster: string;
  backdrop: string;
  overview: string;
  year: string;
  rating: string;
  voteCount?: number;
  resumeSeason?: number;
  resumeEpisode?: number;
  lastWatched?: number;
}

export interface Genre {
  id: string | number;
  name: string;
}

export interface SeasonInfo {
  season_number: number;
  name: string;
  episode_count?: number;
}

export interface EpisodeInfo {
  episode_number: number;
  season_number: number;
  name: string;
  overview?: string;
  still_path?: string;
  air_date?: string;
  runtime?: number;
  vote_average?: number;
}

export interface DetailedMedia {
  id: string | number;
  type: string;
  title: string;
  originalTitle?: string;
  tagline?: string;
  overview: string;
  poster: string;
  backdrop: string;
  releaseDate?: string;
  firstAirDate?: string;
  lastAirDate?: string;
  status?: string;
  rating: string;
  voteCount?: number;
  runtime?: number;
  genres?: Genre[];
  budget?: number;
  revenue?: number;
  productionCompanies?: string[];
  spokenLanguages?: string[];
  networks?: { id: number; name: string; logo_path?: string }[];
  numberOfSeasons?: number;
  numberOfEpisodes?: number;
  nextEpisodeToAir?: {
    air_date?: string;
    episode_number?: number;
    season_number?: number;
    name?: string;
    overview?: string;
  } | null;
  lastEpisodeToAir?: {
    air_date?: string;
    episode_number?: number;
    season_number?: number;
    name?: string;
    overview?: string;
  } | null;
}

export interface TorrentioStream {
  name?: string;
  title?: string;
  infoHash?: string;
  fileIdx?: number;
  url?: string;
}

export interface ServerConfig {
  id: string;
  name: string;
  description: string;
  isSpecial?: boolean;
  badge?: string;
  color?: string;
}

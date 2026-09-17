import { TMDB_API_KEY } from './constants';
import { DetailedMedia, EpisodeInfo, Genre, MediaCategory, MediaItem, MediaType, SeasonInfo, TorrentioStream } from './types';

export async function fetchMediaList(
  type: MediaType,
  category: MediaCategory,
  genre: string,
  search: string,
  page: number = 1
): Promise<{ items: MediaItem[]; totalPages: number }> {
  if (type === 'home') {
    if (search) {
      const [moviesRes, tvRes] = await Promise.allSettled([
        fetch(`https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search)}&page=${page}`).then(r => r.json()),
        fetch(`https://api.themoviedb.org/3/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search)}&page=${page}`).then(r => r.json())
      ]);

      const moviesData = moviesRes.status === 'fulfilled' ? moviesRes.value : { results: [], total_pages: 1 };
      const tvData = tvRes.status === 'fulfilled' ? tvRes.value : { results: [], total_pages: 1 };

      const movieItems: MediaItem[] = (moviesData.results || [])
        .filter((r: any) => r.poster_path || r.backdrop_path)
        .map((r: any) => {
          const isAnime = r.original_language === 'ja' && (r.genre_ids?.includes(16) || r.original_title?.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/));
          return {
            id: r.id,
            type: isAnime ? 'anime' : 'movie',
            originalType: isAnime ? 'anime' : 'movie',
            title: r.title || r.name || 'Untitled',
            poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : r.backdrop_path ? `https://image.tmdb.org/t/p/w500${r.backdrop_path}` : '',
            backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/original${r.backdrop_path}` : r.poster_path ? `https://image.tmdb.org/t/p/original${r.poster_path}` : '',
            overview: r.overview || 'No synopsis provided.',
            year: (r.release_date || r.first_air_date || 'N/A').split('-')[0],
            rating: r.vote_average ? r.vote_average.toFixed(1) : 'N/A',
            voteCount: r.vote_count
          };
        });

      const tvItems: MediaItem[] = (tvData.results || [])
        .filter((r: any) => r.poster_path || r.backdrop_path)
        .map((r: any) => {
          const isAnime = r.original_language === 'ja' && (r.genre_ids?.includes(16) || r.original_name?.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/));
          return {
            id: r.id,
            type: isAnime ? 'anime' : 'tv',
            originalType: isAnime ? 'anime' : 'tv',
            title: r.name || r.title || 'Untitled',
            poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : r.backdrop_path ? `https://image.tmdb.org/t/p/w500${r.backdrop_path}` : '',
            backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/original${r.backdrop_path}` : r.poster_path ? `https://image.tmdb.org/t/p/original${r.poster_path}` : '',
            overview: r.overview || 'No synopsis provided.',
            year: (r.first_air_date || r.release_date || 'N/A').split('-')[0],
            rating: r.vote_average ? r.vote_average.toFixed(1) : 'N/A',
            voteCount: r.vote_count
          };
        });

      const combined: MediaItem[] = [];
      const maxLen = Math.max(movieItems.length, tvItems.length);
      for (let i = 0; i < maxLen; i++) {
        if (i < movieItems.length) combined.push(movieItems[i]);
        if (i < tvItems.length) combined.push(tvItems[i]);
      }

      const totalPages = Math.min(Math.max(moviesData.total_pages || 1, tvData.total_pages || 1), 500);
      return { items: combined, totalPages };
    }

    const movieEndpoint = category === 'trending' ? 'trending/movie/week' : category === 'popular' ? 'movie/popular' : 'movie/top_rated';
    const tvEndpoint = category === 'trending' ? 'trending/tv/week' : category === 'popular' ? 'tv/popular' : 'tv/top_rated';

    const movieUrl = `https://api.themoviedb.org/3/${movieEndpoint}?api_key=${TMDB_API_KEY}&page=${page}${genre ? `&with_genres=${genre}` : ''}`;
    const tvUrl = `https://api.themoviedb.org/3/${tvEndpoint}?api_key=${TMDB_API_KEY}&page=${page}${genre ? `&with_genres=${genre}` : ''}`;

    let sortBy = 'popularity.desc';
    let minVotes = '';
    if (category === 'top_rated') {
      sortBy = 'vote_average.desc';
      minVotes = '&vote_count.gte=100';
    }
    const animeGenreParam = genre ? `16,${genre}` : '16';
    const animeUrl = `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&with_genres=${animeGenreParam}&with_original_language=ja&sort_by=${sortBy}${minVotes}&page=${page}`;

    const [moviesRes, tvRes, animeRes] = await Promise.allSettled([
      fetch(movieUrl).then(r => r.json()),
      fetch(tvUrl).then(r => r.json()),
      fetch(animeUrl).then(r => r.json())
    ]);

    const moviesData = moviesRes.status === 'fulfilled' ? moviesRes.value : { results: [], total_pages: 1 };
    const tvData = tvRes.status === 'fulfilled' ? tvRes.value : { results: [], total_pages: 1 };
    const animeData = animeRes.status === 'fulfilled' ? animeRes.value : { results: [], total_pages: 1 };

    const movieItems: MediaItem[] = (moviesData.results || [])
      .filter((r: any) => r.poster_path || r.backdrop_path)
      .map((r: any) => ({
        id: r.id,
        type: 'movie',
        originalType: 'movie',
        title: r.title || r.name || 'Movie',
        poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/original${r.backdrop_path}` : r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        overview: r.overview || 'No synopsis provided.',
        year: (r.release_date || 'N/A').split('-')[0],
        rating: r.vote_average ? r.vote_average.toFixed(1) : 'N/A',
        voteCount: r.vote_count
      }));

    const tvItems: MediaItem[] = (tvData.results || [])
      .filter((r: any) => (r.poster_path || r.backdrop_path) && r.original_language !== 'ja')
      .map((r: any) => ({
        id: r.id,
        type: 'tv',
        originalType: 'tv',
        title: r.name || r.title || 'TV Series',
        poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/original${r.backdrop_path}` : r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        overview: r.overview || 'No synopsis provided.',
        year: (r.first_air_date || 'N/A').split('-')[0],
        rating: r.vote_average ? r.vote_average.toFixed(1) : 'N/A',
        voteCount: r.vote_count
      }));

    const animeItems: MediaItem[] = (animeData.results || [])
      .filter((r: any) => r.poster_path || r.backdrop_path)
      .map((r: any) => ({
        id: r.id,
        type: 'anime',
        originalType: 'anime',
        title: r.name || r.original_name || r.title || 'Anime Series',
        poster: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        backdrop: r.backdrop_path ? `https://image.tmdb.org/t/p/original${r.backdrop_path}` : r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        overview: r.overview || 'No synopsis provided for this anime series.',
        year: (r.first_air_date || r.release_date || 'N/A').split('-')[0],
        rating: r.vote_average ? r.vote_average.toFixed(1) : 'N/A',
        voteCount: r.vote_count
      }));

    const combined: MediaItem[] = [];
    const maxLen = Math.max(movieItems.length, tvItems.length, animeItems.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < movieItems.length) combined.push(movieItems[i]);
      if (i < tvItems.length) combined.push(tvItems[i]);
      if (i < animeItems.length) combined.push(animeItems[i]);
    }

    const totalPages = Math.min(Math.max(moviesData.total_pages || 1, tvData.total_pages || 1, animeData.total_pages || 1), 500);
    return { items: combined, totalPages };
  }

  if (type === 'archive') {
    let query = search || 'mediatype:movies AND collection:(feature_films OR PublicDomainFilms)';
    if (genre) query += ` AND ${genre}`;
    if (!search && category === 'top_rated') {
      query = `mediatype:movies AND ${genre ? genre + ' AND ' : ''}subject:(classic OR award)`;
    }

    const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(query)}&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&rows=24&page=${page}&output=json`;
    const res = await fetch(url);
    const data = await res.json();
    const docs = data?.response?.docs || [];
    const totalFound = data?.response?.numFound || 0;
    const totalPages = Math.min(Math.ceil(totalFound / 24), 100);

    return {
      items: docs.map((doc: any) => ({
        id: doc.identifier,
        type: 'archive',
        originalType: 'archive',
        title: doc.title || 'Untitled Archive Film',
        poster: `https://archive.org/services/img/${doc.identifier}`,
        backdrop: `https://archive.org/services/img/${doc.identifier}`,
        overview: doc.description || 'Public domain cinematic work preserved by the Internet Archive.',
        year: doc.year ? String(doc.year) : 'N/A',
        rating: 'N/A'
      })),
      totalPages: totalPages || 1
    };
  }

  if (type === 'anime') {
    let url = '';
    if (search) {
      url = `https://api.themoviedb.org/3/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search)}&page=${page}`;
    } else {
      let sortBy = 'popularity.desc';
      let minVotes = '';
      if (category === 'top_rated') {
        sortBy = 'vote_average.desc';
        minVotes = '&vote_count.gte=100';
      }
      const animeGenreParam = genre ? `16,${genre}` : '16';
      url = `https://api.themoviedb.org/3/discover/tv?api_key=${TMDB_API_KEY}&with_genres=${animeGenreParam}&with_original_language=ja&sort_by=${sortBy}${minVotes}&page=${page}`;
    }

    try {
      const res = await fetch(url);
      const data = await res.json();
      const results = data?.results || [];
      const totalPages = Math.min(data?.total_pages || 1, 500);

      return {
        items: results
          .filter((item: any) => item.poster_path || item.backdrop_path)
          .map((item: any) => ({
            id: item.id,
            type: 'anime',
            originalType: 'anime',
            title: item.name || item.original_name || item.title || 'Anime Series',
            poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : item.backdrop_path ? `https://image.tmdb.org/t/p/w500${item.backdrop_path}` : '',
            backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : item.poster_path ? `https://image.tmdb.org/t/p/original${item.poster_path}` : '',
            overview: item.overview || 'No synopsis provided for this anime series.',
            year: (item.first_air_date || item.release_date || 'N/A').split('-')[0],
            rating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A',
            voteCount: item.vote_count
          })),
        totalPages
      };
    } catch (err) {
      console.error('Failed to fetch anime items', err);
      return { items: [], totalPages: 1 };
    }
  }

  let endpoint = '';
  if (search) {
    endpoint = `https://api.themoviedb.org/3/search/${type}?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(search)}&page=${page}`;
  } else {
    endpoint = `https://api.themoviedb.org/3/${category === 'trending' ? `trending/${type}/week` : category === 'popular' ? `${type}/popular` : `${type}/top_rated`}?api_key=${TMDB_API_KEY}&page=${page}`;
    if (genre) endpoint += `&with_genres=${genre}`;
  }

  const res = await fetch(endpoint);
  const data = await res.json();
  const results = data?.results || [];
  const totalPages = Math.min(data?.total_pages || 1, 500);

  return {
    items: results
      .filter((item: any) => item.poster_path || item.backdrop_path)
      .map((item: any) => ({
        id: item.id,
        type,
        originalType: type,
        title: item.title || item.name || 'Untitled',
        poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '',
        backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '',
        overview: item.overview || 'No synopsis provided.',
        year: (item.release_date || item.first_air_date || 'N/A').split('-')[0],
        rating: item.vote_average ? item.vote_average.toFixed(1) : 'N/A',
        voteCount: item.vote_count
      })),
    totalPages
  };
}

const GENRE_TRANSLATIONS: Record<string, Record<string, string>> = {
  ar: {
    'Action': 'أكشن',
    'Adventure': 'مغامرة',
    'Animation': 'رسوم متحركة',
    'Comedy': 'كوميديا',
    'Crime': 'جريمة',
    'Documentary': 'وثائقي',
    'Drama': 'دراما',
    'Family': 'عائلي',
    'Fantasy': 'خيال',
    'History': 'تاريخي',
    'Horror': 'رعب',
    'Music': 'موسيقى',
    'Mystery': 'غموض',
    'Romance': 'رومانسي',
    'Science Fiction': 'خيال علمي',
    'Sci-Fi': 'خيال علمي',
    'TV Movie': 'فيلم تلفزيوني',
    'Thriller': 'إثارة',
    'War': 'حرب',
    'Western': 'غرب أمريكي',
    'Action & Adventure': 'حركة ومغامرة',
    'Kids': 'أطفال',
    'News': 'أخبار',
    'Reality': 'واقعي',
    'Sci-Fi & Fantasy': 'خيال علمي وفانتازيا',
    'Soap': 'دراما تلفزيونية',
    'Talk': 'برامج حوارية',
    'War & Politics': 'حرب وسياسة',
    'Kids & Family': 'أطفال وعائلة',
    'Public Domain Films': 'أفلام ملكية عامة',
    'Feature Films': 'أفلام روائية كلاسيكية',
    'Prelinger Archive': 'أرشيف بريلينغر',
    'Classic TV': 'تلفزيون كلاسيكي',
    'Sci-Fi & Horror': 'خيال علمي ورعب',
    'Comedy Films': 'أفلام كوميدية',
    'Silent Films': 'أفلام صامتة'
  },
  es: {
    'Action': 'Acción',
    'Adventure': 'Aventura',
    'Animation': 'Animación',
    'Comedy': 'Comedia',
    'Crime': 'Crimen',
    'Documentary': 'Documental',
    'Drama': 'Drama',
    'Family': 'Familia',
    'Fantasy': 'Fantasía',
    'History': 'Historia',
    'Horror': 'Terror',
    'Music': 'Música',
    'Mystery': 'Misterio',
    'Romance': 'Romance',
    'Science Fiction': 'Ciencia Ficción',
    'Sci-Fi': 'Ciencia Ficción',
    'TV Movie': 'Película de TV',
    'Thriller': 'Suspense',
    'War': 'Bélica',
    'Western': 'Western'
  },
  fr: {
    'Action': 'Action',
    'Adventure': 'Aventure',
    'Animation': 'Animation',
    'Comedy': 'Comédie',
    'Crime': 'Crime',
    'Documentary': 'Documentaire',
    'Drama': 'Drame',
    'Family': 'Famille',
    'Fantasy': 'Fantastique',
    'History': 'Histoire',
    'Horror': 'Horreur',
    'Music': 'Musique',
    'Mystery': 'Mystère',
    'Romance': 'Romance',
    'Science Fiction': 'Science-Fiction',
    'Sci-Fi': 'Science-Fiction',
    'TV Movie': 'Téléfilm',
    'Thriller': 'Thriller',
    'War': 'Guerre',
    'Western': 'Western'
  }
};

export async function fetchGenres(type: MediaType, lang: string = 'en'): Promise<Genre[]> {
  const translateList = (list: Genre[]): Genre[] => {
    const langMap = GENRE_TRANSLATIONS[lang];
    if (!langMap) return list;
    return list.map(g => ({
      ...g,
      name: langMap[g.name] || g.name
    }));
  };

  if (type === 'home') {
    return translateList([
      { id: '28', name: 'Action' },
      { id: '12', name: 'Adventure' },
      { id: '16', name: 'Animation' },
      { id: '35', name: 'Comedy' },
      { id: '80', name: 'Crime' },
      { id: '18', name: 'Drama' },
      { id: '10751', name: 'Family' },
      { id: '14', name: 'Fantasy' },
      { id: '27', name: 'Horror' },
      { id: '9648', name: 'Mystery' },
      { id: '10749', name: 'Romance' },
      { id: '878', name: 'Sci-Fi' },
      { id: '53', name: 'Thriller' }
    ]);
  }
  if (type === 'archive') {
    return translateList([
      { id: 'collection:PublicDomainFilms', name: 'Public Domain Films' },
      { id: 'collection:feature_films', name: 'Feature Films' },
      { id: 'collection:Prelinger', name: 'Prelinger Archive' },
      { id: 'collection:classic_tv', name: 'Classic TV' },
      { id: 'collection:SciFi_Horror', name: 'Sci-Fi & Horror' },
      { id: 'collection:Comedy_Films', name: 'Comedy Films' },
      { id: 'collection:silent_films', name: 'Silent Films' }
    ]);
  }
  if (type === 'anime') {
    return translateList([
      { id: '10759', name: 'Action & Adventure' },
      { id: '35', name: 'Comedy' },
      { id: '18', name: 'Drama' },
      { id: '10765', name: 'Sci-Fi & Fantasy' },
      { id: '9648', name: 'Mystery' },
      { id: '10762', name: 'Kids & Family' }
    ]);
  }

  try {
    const langCode = lang === 'ar' ? 'ar-SA' : lang === 'es' ? 'es-ES' : lang === 'fr' ? 'fr-FR' : 'en-US';
    const res = await fetch(`https://api.themoviedb.org/3/genre/${type}/list?api_key=${TMDB_API_KEY}&language=${langCode}`);
    const data = await res.json();
    if (data?.genres && Array.isArray(data.genres)) {
      return translateList(data.genres);
    }
    return [];
  } catch (err) {
    console.error('Failed to load genres', err);
    return [];
  }
}

export async function resolveAnimeTmdbId(title: string): Promise<number | null> {
  try {
    const cleanTitle = title.split(':')[0].split('-')[0].trim();
    const res = await fetch(`https://api.themoviedb.org/3/search/tv?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(cleanTitle)}`);
    const data = await res.json();
    if (data?.results?.length > 0) {
      return data.results[0].id;
    }
  } catch (e) {
    console.warn('Could not resolve TMDB ID for anime', e);
  }
  return null;
}

export async function fetchTvSeasons(tvId: string | number): Promise<SeasonInfo[]> {
  try {
    const res = await fetch(`https://api.themoviedb.org/3/tv/${tvId}?api_key=${TMDB_API_KEY}`);
    const data = await res.json();
    return ((data?.seasons as any[]) || [])
      .filter(s => s.season_number > 0)
      .map(s => ({
        season_number: s.season_number,
        name: s.name || `Season ${s.season_number}`,
        episode_count: s.episode_count
      }));
  } catch (err) {
    console.error('Failed to fetch TV details', err);
    return [];
  }
}

export async function fetchSeasonEpisodes(tvId: string | number, seasonNumber: number): Promise<EpisodeInfo[]> {
  try {
    const res = await fetch(`https://api.themoviedb.org/3/tv/${tvId}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`);
    const data = await res.json();
    return ((data?.episodes as any[]) || []).map(ep => ({
      episode_number: ep.episode_number,
      season_number: seasonNumber,
      name: ep.name || `Episode ${ep.episode_number}`,
      overview: ep.overview || '',
      still_path: ep.still_path ? `https://image.tmdb.org/t/p/w300${ep.still_path}` : undefined,
      air_date: ep.air_date || undefined,
      runtime: ep.runtime || undefined,
      vote_average: ep.vote_average || undefined
    }));
  } catch (err) {
    console.error('Failed to fetch episodes', err);
    return [];
  }
}

export async function fetchMediaDetails(type: string, id: string | number): Promise<DetailedMedia> {
  const actualType = type === 'anime' ? 'tv' : type;

  if (type === 'archive') {
    try {
      const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(String(id))}`);
      const data = await res.json();
      const meta = data?.metadata || {};
      return {
        id,
        type: 'archive',
        title: meta.title || 'Public Domain Film',
        tagline: meta.creator ? `Created by ${meta.creator}` : undefined,
        overview: meta.description || 'Archived historical media available under public domain.',
        poster: `https://archive.org/services/img/${id}`,
        backdrop: `https://archive.org/services/img/${id}`,
        releaseDate: meta.year ? String(meta.year) : meta.date || 'Historic',
        status: 'Public Domain',
        rating: 'N/A',
        genres: [{ id: 'archive', name: 'Archive Cinema' }],
        productionCompanies: meta.creator ? [meta.creator] : undefined
      };
    } catch (err) {
      console.error('Failed to fetch archive details', err);
      throw err;
    }
  }

  const res = await fetch(`https://api.themoviedb.org/3/${actualType}/${id}?api_key=${TMDB_API_KEY}`);
  const data = await res.json();

  if (actualType === 'movie') {
    return {
      id: data.id,
      type: 'movie',
      title: data.title || data.original_title || 'Untitled Movie',
      originalTitle: data.original_title,
      tagline: data.tagline || undefined,
      overview: data.overview || 'No synopsis available.',
      poster: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : '',
      backdrop: data.backdrop_path ? `https://image.tmdb.org/t/p/original${data.backdrop_path}` : '',
      releaseDate: data.release_date || undefined,
      status: data.status || 'Released',
      rating: data.vote_average ? data.vote_average.toFixed(1) : 'N/A',
      voteCount: data.vote_count,
      runtime: data.runtime || undefined,
      genres: (data.genres || []).map((g: any) => ({ id: g.id, name: g.name })),
      budget: data.budget,
      revenue: data.revenue,
      productionCompanies: (data.production_companies || []).map((p: any) => p.name),
      spokenLanguages: (data.spoken_languages || []).map((l: any) => l.english_name || l.name)
    };
  } else {
    return {
      id: data.id,
      type: type === 'anime' ? 'anime' : 'tv',
      title: data.name || data.original_name || 'Untitled Series',
      originalTitle: data.original_name,
      tagline: data.tagline || undefined,
      overview: data.overview || 'No synopsis available.',
      poster: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : '',
      backdrop: data.backdrop_path ? `https://image.tmdb.org/t/p/original${data.backdrop_path}` : '',
      firstAirDate: data.first_air_date || undefined,
      lastAirDate: data.last_air_date || undefined,
      status: data.status || 'Unknown',
      rating: data.vote_average ? data.vote_average.toFixed(1) : 'N/A',
      voteCount: data.vote_count,
      runtime: data.episode_run_time?.[0] || undefined,
      genres: (data.genres || []).map((g: any) => ({ id: g.id, name: g.name })),
      networks: (data.networks || []).map((n: any) => ({ id: n.id, name: n.name, logo_path: n.logo_path })),
      numberOfSeasons: data.number_of_seasons,
      numberOfEpisodes: data.number_of_episodes,
      nextEpisodeToAir: data.next_episode_to_air ? {
        air_date: data.next_episode_to_air.air_date,
        episode_number: data.next_episode_to_air.episode_number,
        season_number: data.next_episode_to_air.season_number,
        name: data.next_episode_to_air.name,
        overview: data.next_episode_to_air.overview
      } : null,
      lastEpisodeToAir: data.last_episode_to_air ? {
        air_date: data.last_episode_to_air.air_date,
        episode_number: data.last_episode_to_air.episode_number,
        season_number: data.last_episode_to_air.season_number,
        name: data.last_episode_to_air.name,
        overview: data.last_episode_to_air.overview
      } : null,
      productionCompanies: (data.production_companies || []).map((p: any) => p.name),
      spokenLanguages: (data.spoken_languages || []).map((l: any) => l.english_name || l.name)
    };
  }
}

export async function fetchImdbId(type: string, id: string | number): Promise<string | null> {
  const actualType = type === 'anime' ? 'tv' : type;
  try {
    const res = await fetch(`https://api.themoviedb.org/3/${actualType}/${id}/external_ids?api_key=${TMDB_API_KEY}`);
    const data = await res.json();
    return data?.imdb_id || null;
  } catch (err) {
    console.error('Failed to fetch IMDB id', err);
    return null;
  }
}

export async function fetchTorrentioStreams(
  imdbId: string,
  type: string,
  season: number = 1,
  episode: number = 1
): Promise<TorrentioStream[]> {
  try {
    const mediaKind = type === 'movie' ? 'movie' : 'series';
    let url = `https://torrentio.strem.fun/stream/${mediaKind}/${imdbId}`;
    if (mediaKind === 'series') {
      url += `:${season}:${episode}`;
    }
    url += '.json';
    const res = await fetch(url);
    const data = await res.json();
    return (data?.streams as TorrentioStream[]) || [];
  } catch (err) {
    console.error('Failed to fetch Torrentio streams', err);
    return [];
  }
}

export async function fetchArchiveVideoUrl(identifier: string): Promise<string | null> {
  try {
    const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`);
    const data = await res.json();
    const files = (data?.files || []).filter((f: any) => !f.private && /\.(mp4|webm|m4v|mov|avi|mkv)$/i.test(f.name));
    if (!files.length) return null;

    files.sort((a: any, b: any) => (parseInt(b.size) || 0) - (parseInt(a.size) || 0));
    const mp4File = files.find((f: any) => /\.mp4$/i.test(f.name)) || files[0];
    return `https://archive.org/download/${identifier}/${encodeURIComponent(mp4File.name)}`;
  } catch (err) {
    console.error('Failed to fetch Archive video', err);
    return null;
  }
}

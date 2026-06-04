export interface TmdbMovie {
  id: number | string;
  title: string;
  release_date?: string;
  poster_path?: string | null;
  overview?: string;
}

export interface TmdbMovieDetail {
  id: number | string;
  title: string;
  release_date?: string;
  poster_path?: string | null;
  overview?: string;
  genres?: { id: number; name: string }[];
  runtime?: number | null;
}

export interface MappedMovieDetail {
  Title: string;
  Year: string;
  Poster: string;
  Plot: string;
  Genre: string;
  Runtime: string;
  id: string;
}

const TMDB_API_KEY = process.env.EXPO_PUBLIC_TMDB_API_KEY;

// Rich local mock dataset for offline/no-key testing
const MOCK_MOVIES: (TmdbMovieDetail & { poster: string })[] = [
  {
    id: 101,
    title: 'Inception',
    release_date: '2010-07-16',
    poster_path: '/oYu2305ZNFFAiEs7O5v2uq2giEB.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/oYu2305ZNFFAiEs7O5v2uq2giEB.jpg',
    overview: 'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered to be impossible: "inception", the implantation of another person\'s idea into a target\'s subconscious.',
    genres: [{ id: 28, name: 'Action' }, { id: 878, name: 'Science Fiction' }, { id: 12, name: 'Adventure' }],
    runtime: 148,
  },
  {
    id: 102,
    title: 'The Dark Knight',
    release_date: '2008-07-18',
    poster_path: '/qJ2tW85qazHMK1KHK7z45n34n41.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/qJ2tW85qazHMK1KHK7z45n34n41.jpg',
    overview: 'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.',
    genres: [{ id: 28, name: 'Action' }, { id: 80, name: 'Crime' }, { id: 18, name: 'Drama' }],
    runtime: 152,
  },
  {
    id: 103,
    title: 'Interstellar',
    release_date: '2014-11-05',
    poster_path: '/gEU2QvIPwc30s5tz09R4f64jPcx.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/gEU2QvIPwc30s5tz09R4f64jPcx.jpg',
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    genres: [{ id: 12, name: 'Adventure' }, { id: 18, name: 'Drama' }, { id: 878, name: 'Science Fiction' }],
    runtime: 169,
  },
  {
    id: 104,
    title: 'Pulp Fiction',
    release_date: '1994-09-10',
    poster_path: '/d5iil4FJmye00uUi5hn6H6LL16v.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/d5iil4FJmye00uUi5hn6H6LL16v.jpg',
    overview: 'A burger-loving hitman, his philosophical partner, a drug-addled gangster\'s moll, and a washed-up boxer converge in this sprawling, comedic crime caper. Their adventures unfurl in three stories that ingeniously trip back and forth in time.',
    genres: [{ id: 53, name: 'Thriller' }, { id: 80, name: 'Crime' }],
    runtime: 154,
  },
  {
    id: 105,
    title: 'The Matrix',
    release_date: '1999-03-30',
    poster_path: '/f89U3wzqrjFmZ6v3j7k0uA6vX2z.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/f89U3wzqrjFmZ6v3j7k0uA6vX2z.jpg',
    overview: 'Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.',
    genres: [{ id: 28, name: 'Action' }, { id: 878, name: 'Science Fiction' }],
    runtime: 136,
  },
  {
    id: 106,
    title: 'Avatar',
    release_date: '2009-12-15',
    poster_path: '/kyeE2xt2vJ97wN2dvgH2wv6Wz6C.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/kyeE2xt2vJ97wN2dvgH2wv6Wz6C.jpg',
    overview: 'In the 22nd century, a paraplegic Marine is dispatched to the moon Pandora on a unique mission, but becomes torn between following his orders and protecting the world he feels is his home.',
    genres: [{ id: 28, name: 'Action' }, { id: 12, name: 'Adventure' }, { id: 14, name: 'Fantasy' }, { id: 878, name: 'Science Fiction' }],
    runtime: 162,
  },
  {
    id: 107,
    title: 'Gladiator',
    release_date: '2000-05-01',
    poster_path: '/ty8hDCcc4Ty3gX6iUA6tKrsDPbK.jpg',
    poster: 'https://image.tmdb.org/t/p/w780/ty8hDCcc4Ty3gX6iUA6tKrsDPbK.jpg',
    overview: 'In the year 180, the Death of Emperor Marcus Aurelius throws the Roman Empire into chaos. Maximus is one of the Roman army\'s most capable and trusted generals and a key advisor to the Emperor. As Marcus\' devious son Commodus ascends to the throne, Maximus is set to be executed. He escapes, but is captured by slave traders. Renamed Gladiator, Maximus rises through the ranks of the arena to avenge the murders of his family and his Emperor.',
    genres: [{ id: 28, name: 'Action' }, { id: 12, name: 'Adventure' }, { id: 18, name: 'Drama' }],
    runtime: 155,
  }
];

export async function searchMovies(query: string): Promise<TmdbMovie[]> {
  if (!query || query.trim().length < 2) {
    return [];
  }

  if (!TMDB_API_KEY) {
    const OMDB_API_KEY = process.env.EXPO_PUBLIC_OMDB_API_KEY;
    if (OMDB_API_KEY) {
      console.warn('TMDB_API_KEY is not set. Falling back to OMDB API.');
      try {
        const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(query)}&type=movie`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('OMDB response not ok');
        const data = await response.json();
        if (data.Response === 'True' && data.Search) {
          return data.Search.map((item: any) => ({
            id: item.imdbID,
            title: item.Title,
            release_date: item.Year,
            poster_path: item.Poster !== 'N/A' ? item.Poster : null,
            overview: '',
          }));
        }
        return [];
      } catch (err) {
        console.error('OMDB fallback search failed:', err);
      }
    }

    console.warn('TMDB_API_KEY and OMDB_API_KEY are not set. Using local mock fallback.');
    const lowerQuery = query.toLowerCase();
    return MOCK_MOVIES.filter((m) =>
      m.title.toLowerCase().includes(lowerQuery) ||
      (m.overview && m.overview.toLowerCase().includes(lowerQuery))
    ).map((m) => ({
      id: m.id,
      title: m.title,
      release_date: m.release_date,
      poster_path: m.poster_path,
      overview: m.overview,
    }));
  }

  try {
    const url = `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response not ok');
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Failed fetching from TMDB:', error);
    throw error;
  }
}

export async function getMovieDetails(id: string | number): Promise<MappedMovieDetail> {
  const isOmdbId = typeof id === 'string' && id.startsWith('tt');

  if (!TMDB_API_KEY) {
    const OMDB_API_KEY = process.env.EXPO_PUBLIC_OMDB_API_KEY;
    if (OMDB_API_KEY && isOmdbId) {
      try {
        const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${id}&plot=full`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('OMDB response not ok');
        const data = await response.json();
        return {
          Title: data.Title || 'N/A',
          Year: data.Year || 'N/A',
          Poster: data.Poster !== 'N/A' ? data.Poster : 'N/A',
          Plot: data.Plot || 'No overview available.',
          Genre: data.Genre || 'N/A',
          Runtime: data.Runtime ? data.Runtime.replace(' min', '') : 'N/A',
          id: data.imdbID || id.toString(),
        };
      } catch (err) {
        console.error('OMDB fallback details failed:', err);
      }
    }

    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
    const mock = MOCK_MOVIES.find((m) => m.id === numericId);
    if (!mock) {
      throw new Error(`Movie with ID ${id} not found in mock database`);
    }
    return {
      Title: mock.title,
      Year: mock.release_date ? mock.release_date.split('-')[0] : 'N/A',
      Poster: mock.poster,
      Plot: mock.overview || 'No overview available.',
      Genre: mock.genres ? mock.genres.map((g) => g.name).join(', ') : 'N/A',
      Runtime: mock.runtime ? `${mock.runtime}` : 'N/A',
      id: mock.id.toString(),
    };
  }

  try {
    const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
    const url = `https://api.themoviedb.org/3/movie/${numericId}?api_key=${TMDB_API_KEY}&language=en-US`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response not ok');
    const data: TmdbMovieDetail = await response.json();

    return {
      Title: data.title,
      Year: data.release_date ? data.release_date.split('-')[0] : 'N/A',
      Poster: data.poster_path ? `https://image.tmdb.org/t/p/w780${data.poster_path}` : 'N/A',
      Plot: data.overview || 'No overview available.',
      Genre: data.genres ? data.genres.map((g) => g.name).join(', ') : 'N/A',
      Runtime: data.runtime ? `${data.runtime}` : 'N/A',
      id: data.id.toString(),
    };
  } catch (error) {
    console.error('Failed fetching TMDB details:', error);
    throw error;
  }
}

const staticRecommendations: { [key: string]: Array<{ title: string; year: string }> } = {
  Action: [
    { title: 'Die Hard', year: '1988' },
    { title: 'Mad Max: Fury Road', year: '2015' },
    { title: 'John Wick', year: '2014' },
  ],
  Drama: [
    { title: 'The Shawshank Redemption', year: '1994' },
    { title: 'Forrest Gump', year: '1994' },
    { title: 'The Green Mile', year: '1999' },
  ],
  Comedy: [
    { title: 'The Grand Budapest Hotel', year: '2014' },
    { title: 'Superbad', year: '2007' },
    { title: 'Knives Out', year: '2019' },
  ],
  Horror: [
    { title: 'The Shining', year: '1980' },
    { title: 'Hereditary', year: '2018' },
    { title: 'Get Out', year: '2017' },
  ],
  Sci_Fi: [
    { title: 'Inception', year: '2010' },
    { title: 'Interstellar', year: '2014' },
    { title: 'The Matrix', year: '1999' },
  ],
  Romance: [
    { title: 'The Notebook', year: '2004' },
    { title: 'Titanic', year: '1997' },
    { title: 'La La Land', year: '2016' },
  ],
};

export async function getRecommendationsByGenre(genre: string): Promise<TmdbMovie[]> {
  if (!TMDB_API_KEY) {
    const OMDB_API_KEY = process.env.EXPO_PUBLIC_OMDB_API_KEY;
    const staticList = staticRecommendations[genre.replace(/[- ]/g, '_')] || [];
    if (OMDB_API_KEY && staticList.length > 0) {
      try {
        const results = await Promise.all(
          staticList.map(async (item) => {
            const url = `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&t=${encodeURIComponent(item.title)}&y=${item.year}&type=movie`;
            const response = await fetch(url);
            if (!response.ok) return null;
            const data = await response.json();
            if (data.Response === 'True') {
              return {
                id: data.imdbID,
                title: data.Title,
                release_date: data.Year,
                poster_path: data.Poster !== 'N/A' ? data.Poster : null,
                overview: data.Plot,
              };
            }
            return null;
          })
        );
        return results.filter(Boolean) as TmdbMovie[];
      } catch (err) {
        console.error('Failed fetching static recommendations from OMDB:', err);
      }
    }
    // Final fallback to mock movies
    return MOCK_MOVIES.filter(m => m.genres?.some(g => g.name.toLowerCase() === genre.toLowerCase())).map(m => ({
      id: m.id,
      title: m.title,
      release_date: m.release_date,
      poster_path: m.poster_path,
      overview: m.overview,
    }));
  }

  // TMDB API path
  try {
    const genreMap: { [key: string]: number } = {
      Action: 28,
      Adventure: 12,
      Animation: 16,
      Comedy: 35,
      Crime: 80,
      Documentary: 99,
      Drama: 18,
      Family: 10751,
      Fantasy: 14,
      History: 36,
      Horror: 27,
      Music: 10402,
      Mystery: 9648,
      Romance: 10749,
      Science_Fiction: 878,
      Sci_Fi: 878,
      Thriller: 53,
      War: 10752,
      Western: 37,
    };
    const key = genre.replace(/[- ]/g, '_');
    const genreId = genreMap[key] || genreMap[genre];
    if (!genreId) return [];

    const url = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&language=en-US&sort_by=popularity.desc&page=1`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('TMDB discover response not ok');
    const data = await response.json();
    return data.results || [];
  } catch (err) {
    console.error('TMDB discover failed:', err);
    return [];
  }
}

export interface Movie {
  id: string;
  userId: string;
  title: string;
  year: number | null;
  poster: string | null;
  plot: string | null;
  genre: string | null;
  runtime: number | null;
  rating: number | null;
  review: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  memoryText?: string | null;
  memoryPhotos?: string[] | null;
  voiceNoteUrl?: string | null;
  watch_providers?: any[] | null;
  language?: string | null;
}

export interface OmdbSearchResult {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string;
  Poster: string;
}

export interface OmdbMovieDetail {
  Title: string;
  Year: string;
  Runtime: string;
  Genre: string;
  Plot: string;
  Poster: string;
  imdbID: string;
  Director: string;
  Actors: string;
}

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
  original_language?: string;
}

export interface MappedMovieDetail {
  Title: string;
  Year: string;
  Poster: string;
  Plot: string;
  Genre: string;
  Runtime: string;
  Language?: string;
  id: string;
}


import { useEffect, useState } from 'react';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, updateDoc, deleteDoc, doc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Movie } from '@/types';

export const useMovies = () => {
  const { user } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setMovies([]);
      setLoading(false);
      return;
    }

    // Real-time listener — Firestore equivalent of Supabase channel()
    const moviesRef = collection(db, 'users', user.uid, 'movies');
    const q = query(moviesRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Movie[];
      setMovies(data);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addMovie = async (movieData: Omit<Movie, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    if (!user) throw new Error('Not authenticated');
    const moviesRef = collection(db, 'users', user.uid, 'movies');
    const docRef = await addDoc(moviesRef, {
      ...movieData,
      userId: user.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return docRef.id;
  };

  const updateMovie = async (movieId: string, updates: Partial<Movie>) => {
    if (!user) throw new Error('Not authenticated');
    const movieRef = doc(db, 'users', user.uid, 'movies', movieId);
    await updateDoc(movieRef, { ...updates, updatedAt: new Date().toISOString() });
  };

  const deleteMovie = async (movieId: string) => {
    if (!user) throw new Error('Not authenticated');
    const movieRef = doc(db, 'users', user.uid, 'movies', movieId);
    await deleteDoc(movieRef);
  };

  const favoriteMovies = movies.filter(m => m.isFavorite);

  return { movies, favoriteMovies, loading, addMovie, updateMovie, deleteMovie };
};

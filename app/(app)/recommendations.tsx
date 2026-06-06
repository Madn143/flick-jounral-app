import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMovies } from '@/hooks/useMovies';
import { useAuth } from '@/context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, getDocs, limit, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { getAdvancedRecommendations } from '@/lib/tmdb';
import { MovieCard } from '@/components/MovieCard';
import { StarRating } from '@/components/StarRating';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInUp, FadeInRight } from 'react-native-reanimated';

interface FeedItem {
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
  friendName: string;
  friendAvatar: string | null;
}

export default function RecommendationsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { movies } = useMovies(); // Current user's movies
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<'SOCIAL' | 'RECOMMENDATIONS'>('SOCIAL');
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
  
  // Social Feed state
  const [socialFeed, setSocialFeed] = useState<FeedItem[]>([]);
  const [loadingSocial, setLoadingSocial] = useState(false);

  // Recommendations state
  const [flatRecommendations, setFlatRecommendations] = useState<any[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // 1. Listen to current user's profile to track following list
  useEffect(() => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (snap: any) => {
      if (snap.exists()) {
        setCurrentUserProfile(snap.data());
      }
    });
    return unsubscribe;
  }, [user]);

  // 2. Fetch social feed based on followed users
  useEffect(() => {
    if (!currentUserProfile?.following || currentUserProfile.following.length === 0) {
      setSocialFeed([]);
      return;
    }

    const fetchSocialFeed = async () => {
      setLoadingSocial(true);
      try {
        const feed: FeedItem[] = [];
        await Promise.all(
          currentUserProfile.following.map(async (followedUid: string) => {
            const userDocSnap = await getDoc(doc(db, 'users', followedUid));
            const userData = userDocSnap.data();

            const moviesRef = collection(db, 'users', followedUid, 'movies');
            const q = query(moviesRef, orderBy('createdAt', 'desc'), limit(10));
            const snap = await getDocs(q);

            snap.docs.forEach((docSnap) => {
              feed.push({
                id: docSnap.id,
                ...docSnap.data(),
                friendName: userData?.displayName || userData?.username || 'Friend',
                friendAvatar: userData?.avatarUrl || null,
              } as FeedItem);
            });
          })
        );

        // Sort feed by createdAt descending
        feed.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setSocialFeed(feed);
      } catch (err) {
        console.error('Error loading social feed:', err);
      } finally {
        setLoadingSocial(false);
      }
    };

    fetchSocialFeed();
  }, [currentUserProfile]);

  // 3. Analytics Engine
  const genreCounts: { [key: string]: number } = {};
  const languageCounts: { [key: string]: number } = {};
  let totalYears = 0;
  let validYearsCount = 0;

  movies.forEach((movie) => {
    // Weight favorites
    const weight = movie.isFavorite ? 3 : 1;

    if (movie.genre) {
      const list = movie.genre.split(',').map((g) => g.trim());
      list.forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + weight;
      });
    }

    if (movie.year) {
      totalYears += movie.year;
      validYearsCount += 1;
    }

    if (movie.language) {
      languageCounts[movie.language] = (languageCounts[movie.language] || 0) + weight;
    }
  });

  const topGenres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([genre]) => genre);

  const topLanguage = Object.entries(languageCounts)
    .sort(([, a], [, b]) => b - a)
    .map(([lang]) => lang)[0] || null;

  const averageYear = validYearsCount > 0 ? Math.round(totalYears / validYearsCount) : null;

  useEffect(() => {
    if (topGenres.length === 0) return;

    const fetchRecommendations = async () => {
      setLoadingRecommendations(true);
      try {
        const results = await getAdvancedRecommendations({ topGenres, averageYear, topLanguage });
        
        // Remove duplicates if any
        const allRecsMap = new Map();
        results.forEach((item: any) => {
          if (!allRecsMap.has(item.id)) {
            // Pick the first genre match as primary for UI display
            const itemGenre = item.genres ? item.genres[0]?.name : (topGenres[0] || 'Recommended');
            allRecsMap.set(item.id, { ...item, genre: itemGenre });
          }
        });

        setFlatRecommendations(Array.from(allRecsMap.values()));
      } catch (err) {
        console.error('Error fetching recommendations:', err);
      } finally {
        setLoadingRecommendations(false);
      }
    };

    fetchRecommendations();
  }, [movies.length]); // Re-fetch only when movies count changes

  const formatWatchDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <View style={{ paddingTop: insets.top }} className="flex-1">
        <Text className="text-white text-3xl font-bold px-4 mb-4">For You</Text>

        {/* Tab Buttons */}
        <View className="flex-row border-b border-gray-900 mx-4 mb-4">
          <Pressable
            onPress={() => setActiveTab('SOCIAL')}
            className={`flex-1 pb-3 items-center ${
              activeTab === 'SOCIAL' ? 'border-b-2 border-yellow-500' : ''
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                activeTab === 'SOCIAL' ? 'text-yellow-500' : 'text-gray-400'
              }`}
            >
              Social Feed
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab('RECOMMENDATIONS')}
            className={`flex-1 pb-3 items-center ${
              activeTab === 'RECOMMENDATIONS' ? 'border-b-2 border-yellow-500' : ''
            }`}
          >
            <Text
              className={`text-sm font-bold ${
                activeTab === 'RECOMMENDATIONS' ? 'text-yellow-500' : 'text-gray-400'
              }`}
            >
              Recommendations
            </Text>
          </Pressable>
        </View>

        {/* Social Feed Tab Content */}
        {activeTab === 'SOCIAL' && (
          <View className="flex-1">
            {loadingSocial ? (
              <View className="flex-1 justify-center items-center">
                <ActivityIndicator size="large" color="#D4AF37" />
              </View>
            ) : !currentUserProfile?.following || currentUserProfile.following.length === 0 ? (
              <View className="flex-1 justify-center items-center px-6 py-20">
                <MaterialCommunityIcons name="account-group" size={60} color="#4B5563" />
                <Text className="text-white text-lg font-bold mt-4 text-center">Curate your Social Feed</Text>
                <Text className="text-gray-400 text-sm mt-2 text-center mb-6 leading-relaxed max-w-xs">
                  Start following other users to see what movies they are watching and reviewing!
                </Text>
                <Pressable
                  onPress={() => router.push('/(app)/search-users')}
                  className="bg-yellow-500 rounded-xl px-6 py-3"
                >
                  <Text className="text-black font-bold text-center">Discover Friends</Text>
                </Pressable>
              </View>
            ) : socialFeed.length === 0 ? (
              <View className="flex-1 justify-center items-center py-20 px-6">
                <MaterialCommunityIcons name="movie-filter" size={48} color="#4B5563" />
                <Text className="text-gray-400 text-sm mt-3 text-center leading-relaxed">
                  Your friends haven't logged any movies yet. Encourage them to add some reviews!
                </Text>
              </View>
            ) : (
              <FlatList
                data={socialFeed}
                keyExtractor={(item) => `${item.userId}_${item.id}`}
                renderItem={({ item, index }) => (
                  <Animated.View
                    entering={FadeInUp.duration(400).delay(index * 50)}
                    className="bg-gray-900/60 border border-gray-800 rounded-2xl p-4 mb-4 mx-4 shadow-md shadow-black/40"
                  >
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: `/movie/${item.id}`,
                          params: { userId: item.userId },
                        })
                      }
                    >
                      {/* Friend Info Header */}
                      <View className="flex-row items-center justify-between mb-3.5 pb-2 border-b border-gray-850">
                        <View className="flex-row items-center">
                          {item.friendAvatar ? (
                            <Image
                              source={{ uri: item.friendAvatar }}
                              style={{ width: 32, height: 32 }}
                              className="rounded-full mr-2 border border-gray-800"
                              contentFit="cover"
                            />
                          ) : (
                            <View className="bg-yellow-500 rounded-full w-8 h-8 justify-center items-center mr-2">
                              <Text className="text-black text-xs font-bold">
                                {item.friendName?.[0]?.toUpperCase() || '?'}
                              </Text>
                            </View>
                          )}
                          <View>
                            <Text className="text-white font-bold text-sm">{item.friendName}</Text>
                            <Text className="text-gray-400 text-[10px]">{formatWatchDate(item.createdAt)}</Text>
                          </View>
                        </View>
                        <StarRating rating={item.rating || 0} size={14} />
                      </View>

                      {/* Movie Info Block */}
                      <View className="flex-row">
                        {item.poster ? (
                          <Image
                            source={{ uri: item.poster }}
                            style={{ width: 68, height: 100 }}
                            className="rounded-lg mr-4 border border-gray-800"
                            contentFit="cover"
                          />
                        ) : (
                          <View className="w-17 h-25 bg-gray-800 rounded-lg justify-center items-center mr-4">
                            <MaterialCommunityIcons name="image-off" size={24} color="#6b7280" />
                          </View>
                        )}
                        <View className="flex-1 justify-center">
                          <Text className="text-white text-base font-bold" numberOfLines={1}>
                            {item.title}
                          </Text>
                          <Text className="text-gray-400 text-xs mt-0.5">{item.year}</Text>
                          {item.genre && (
                            <Text className="text-yellow-500/70 text-xs mt-1.5 font-medium" numberOfLines={1}>
                              {item.genre.split(',')[0]}
                            </Text>
                          )}
                          {item.review ? (
                            <Text className="text-gray-300 text-xs mt-2 italic leading-snug" numberOfLines={2}>
                              "{item.review}"
                            </Text>
                          ) : null}
                        </View>
                      </View>
                    </Pressable>
                  </Animated.View>
                )}
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
              />
            )}
          </View>
        )}

        {/* Recommendations Tab Content */}
        {activeTab === 'RECOMMENDATIONS' && (
          <View className="flex-1">
            {loadingRecommendations ? (
              <View className="py-20 justify-center items-center">
                <ActivityIndicator size="large" color="#D4AF37" />
              </View>
            ) : movies.length === 0 ? (
              <View className="py-12 justify-center items-center px-6">
                <MaterialCommunityIcons name="movie-roll" size={48} color="#4B5563" />
                <Text className="text-gray-400 text-sm mt-3 text-center leading-relaxed">
                  Add some movies to your journal first. Once you rate them, we'll recommend films based on your top-watched genres!
                </Text>
              </View>
            ) : topGenres.length === 0 ? (
              <Text className="text-gray-400 text-center py-12">
                Log and tag genres to receive suggestions.
              </Text>
            ) : (
              <FlatList
                data={flatRecommendations}
                numColumns={2}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 8 }}
                ListHeaderComponent={
                  <View className="px-2 mb-4 mt-2">
                    <Text className="text-yellow-500 text-lg font-bold">
                      Based on your favorites & history
                    </Text>
                  </View>
                }
                renderItem={({ item }) => {
                  const mappedMovie = {
                    id: item.id.toString(),
                    userId: '',
                    title: item.title,
                    year: item.release_date ? parseInt(item.release_date.split('-')[0], 10) : null,
                    poster: item.poster_path
                      ? item.poster_path.startsWith('http')
                        ? item.poster_path
                        : `https://image.tmdb.org/t/p/w342${item.poster_path}`
                      : null,
                    plot: item.overview || null,
                    genre: item.genre,
                    runtime: null,
                    rating: null,
                    review: null,
                    isFavorite: false,
                    createdAt: '',
                    updatedAt: '',
                    watch_providers: item.watch_providers,
                  };

                  return (
                    <MovieCard
                      movie={mappedMovie as any}
                      onPress={() =>
                        router.push({
                          pathname: '/preview/[id]',
                          params: { 
                            id: mappedMovie.id,
                            movie: JSON.stringify(mappedMovie) 
                          },
                        })
                      }
                    />
                  );
                }}
              />
            )}
          </View>
        )}
      </View>
    </LinearGradient>
  );
}

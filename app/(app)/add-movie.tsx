import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMovies } from '@/hooks/useMovies';
import { StarRating } from '@/components/StarRating';
import { TmdbMovie, MappedMovieDetail } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { searchMovies, getMovieDetails } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

function SkeletonItem() {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.8, { duration: 600 }),
        withTiming(0.3, { duration: 600 })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className="flex-row bg-gray-900 rounded-xl p-3 mb-2 items-center border border-gray-800"
    >
      <View className="bg-gray-800 w-[50px] h-[75px] rounded-lg mr-3" />
      <View className="flex-1 gap-2">
        <View className="bg-gray-800 h-4 rounded w-3/4" />
        <View className="bg-gray-800 h-3 rounded w-1/4" />
      </View>
    </Animated.View>
  );
}

export default function AddMovie() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { addMovie } = useMovies();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MappedMovieDetail | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(searchQuery, 500);

  useEffect(() => {
    const performSearch = async () => {
      if (debouncedQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const results = await searchMovies(debouncedQuery);
        setSearchResults(results.slice(0, 10));
      } catch (err) {
        setError('Failed to search movies');
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery]);

  const fetchMovieDetails = async (tmdbID: number | string) => {
    setLoading(true);
    setError('');
    try {
      const details = await getMovieDetails(tmdbID);
      setSelectedMovie(details);
      setSearchResults([]);
      setSearchQuery('');
      setRating(0);
      setReview('');
      setIsFavorite(false);
    } catch (err) {
      setError('Failed to fetch movie details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMovie = async () => {
    if (!selectedMovie || rating === 0) {
      setError('Please select a rating before adding');
      return;
    }

    setLoading(true);
    try {
      const runtime = parseInt(selectedMovie.Runtime, 10) || null;
      const genre = selectedMovie.Genre?.split(',')[0].trim() || selectedMovie.Genre;

      await addMovie({
        title: selectedMovie.Title,
        year: parseInt(selectedMovie.Year, 10) || null,
        poster: selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : null,
        plot: selectedMovie.Plot !== 'N/A' ? selectedMovie.Plot : null,
        genre: genre !== 'N/A' ? genre : null,
        runtime,
        rating,
        review: review || null,
        isFavorite,
      });

      router.back();
    } catch (err) {
      setError('Failed to add movie');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSelectedMovie(null);
    setRating(0);
    setReview('');
    setIsFavorite(false);
    setSearchQuery('');
    setSearchResults([]);
    setError('');
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ paddingTop: insets.top }}
          className="px-4 pb-4"
          keyboardShouldPersistTaps="handled"
        >
          <Text className="text-white text-3xl font-bold mb-6">Add Movie</Text>

          {error && (
            <View className="bg-red-900 rounded-xl p-3 mb-4">
              <Text className="text-red-100">{error}</Text>
            </View>
          )}

          {!selectedMovie ? (
            <View>
              <Text className="text-white font-semibold mb-2">Search for a movie</Text>
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Movie title..."
                placeholderTextColor="#9CA3AF"
                className="bg-gray-900 text-white rounded-xl p-3 border border-gray-700 mb-4"
                editable={!loading}
              />

              {loading && searchQuery.trim().length >= 2 && (
                <View className="mb-4">
                  <SkeletonItem />
                  <SkeletonItem />
                  <SkeletonItem />
                </View>
              )}

              <FlatList
                data={searchResults}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => fetchMovieDetails(item.id)}
                    className="flex-row bg-gray-900 rounded-xl p-3 mb-2 border border-gray-800 active:opacity-70"
                  >
                    {item.poster_path ? (
                      <Image
                        source={{
                          uri: item.poster_path.startsWith('http')
                            ? item.poster_path
                            : `https://image.tmdb.org/t/p/w185${item.poster_path}`,
                        }}
                        style={{ width: 50, height: 75 }}
                        contentFit="cover"
                        transition={300}
                        className="rounded mr-3"
                      />
                    ) : (
                      <View className="bg-gray-800 w-[50px] h-[75px] rounded mr-3 justify-center items-center">
                        <Text className="text-gray-500 text-xs">No image</Text>
                      </View>
                    )}
                    <View className="flex-1 justify-center">
                      <Text className="text-white font-semibold">{item.title}</Text>
                      <Text className="text-gray-400 text-sm">
                        {item.release_date ? item.release_date.split('-')[0] : 'N/A'}
                      </Text>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          ) : (
            <View>
              {/* Movie Preview */}
              <View className="bg-gray-900 rounded-xl p-4 mb-6 border border-gray-800">
                {selectedMovie.Poster !== 'N/A' && (
                  <Image
                    source={{ uri: selectedMovie.Poster }}
                    style={{ width: '100%', height: 280 }}
                    contentFit="cover"
                    transition={500}
                    className="rounded-lg mb-4"
                  />
                )}

                <Text className="text-white text-xl font-bold mb-2">
                  {selectedMovie.Title}
                </Text>
                <Text className="text-gray-400 text-sm mb-2 font-medium">
                  {selectedMovie.Year} • {selectedMovie.Runtime} min
                </Text>

                {selectedMovie.Genre !== 'N/A' && (
                  <Text className="text-yellow-500/80 text-sm mb-2 font-semibold">
                    {selectedMovie.Genre}
                  </Text>
                )}

                {selectedMovie.Plot !== 'N/A' && (
                  <Text className="text-gray-300 text-sm leading-relaxed">{selectedMovie.Plot}</Text>
                )}
              </View>

              {/* Rating */}
              <View className="mb-6">
                <Text className="text-white font-semibold mb-3">Your Rating</Text>
                <StarRating rating={rating} onRate={setRating} size={32} />
              </View>

              {/* Review */}
              <View className="mb-6">
                <Text className="text-white font-semibold mb-2">Your Review</Text>
                <TextInput
                  value={review}
                  onChangeText={setReview}
                  placeholder="What did you think?"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-900 text-white rounded-xl p-3 border border-gray-700"
                  multiline
                  numberOfLines={4}
                  editable={!loading}
                  textAlignVertical="top"
                />
              </View>

              {/* Favorite Toggle */}
              <View className="flex-row items-center justify-between bg-gray-900 rounded-xl p-3 mb-6 border border-gray-800">
                <Text className="text-white font-semibold">Mark as Favorite</Text>
                <Switch
                  value={isFavorite}
                  onValueChange={setIsFavorite}
                  trackColor={{ false: '#6b7280', true: '#D4AF37' }}
                  thumbColor={isFavorite ? '#D4AF37' : '#9CA3AF'}
                />
              </View>

              {/* Action Buttons */}
              <Pressable
                onPress={handleAddMovie}
                disabled={loading || rating === 0}
                className={`rounded-xl py-3 mb-3 active:opacity-75 ${
                  loading || rating === 0 ? 'bg-gray-600' : 'bg-yellow-500'
                }`}
              >
                {loading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text className="text-black font-bold text-center">Add to Journal</Text>
                )}
              </Pressable>

              <Pressable
                onPress={handleClear}
                disabled={loading}
                className="bg-gray-800 rounded-xl py-3 active:opacity-75"
              >
                <Text className="text-white font-semibold text-center">Clear</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}


import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useMovies } from '@/hooks/useMovies';
import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { StarRating } from '@/components/StarRating';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/AuthContext';
import { Movie } from '@/types';
import { ChevronLeft } from 'lucide-react-native';
import { Audio } from 'expo-av';

function formatTime(millis: number) {
  if (isNaN(millis) || millis < 0) return '0:00';
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function AudioPlayer({ uri }: { uri: string }) {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setPosition(status.positionMillis);
      setDuration(status.durationMillis);
      setIsPlaying(status.isPlaying);
      if (status.didJustFinish) {
        setIsPlaying(false);
        setPosition(0);
      }
    }
  };

  const handlePlayPause = async () => {
    try {
      if (sound) {
        if (isPlaying) {
          await sound.pauseAsync();
        } else {
          await sound.playAsync();
        }
      } else {
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri },
          { shouldPlay: true },
          onPlaybackStatusUpdate
        );
        setSound(newSound);
      }
    } catch (err) {
      console.error('Audio playback error', err);
    }
  };

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View className="flex-row items-center bg-black/50 border border-gray-850 rounded-xl p-3.5">
      <Pressable onPress={handlePlayPause} className="bg-yellow-500 rounded-full p-2 shadow active:opacity-75 mr-3.5">
        <MaterialCommunityIcons
          name={isPlaying ? 'pause' : 'play'}
          size={18}
          color="#000"
        />
      </Pressable>

      <View className="flex-1">
        <View className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
          <View
            style={{ width: `${progress * 100}%` }}
            className="h-full bg-yellow-500 rounded-full"
          />
        </View>
        <View className="flex-row justify-between mt-1">
          <Text className="text-gray-500 text-[10px] font-semibold">
            {formatTime(position)}
          </Text>
          <Text className="text-gray-500 text-[10px] font-semibold">
            {formatTime(duration)}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function MovieDetail() {
  const insets = useSafeAreaInsets();
  const { id, userId } = useLocalSearchParams<{ id: string; userId?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { movies, updateMovie, deleteMovie } = useMovies();
  const [editMode, setEditMode] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [loading, setLoading] = useState(false);

  const [targetMovie, setTargetMovie] = useState<Movie | null>(null);
  const [loadingTarget, setLoadingTarget] = useState(false);

  const isOwner = !userId || userId === user?.uid;

  useEffect(() => {
    if (isOwner) return;

    const fetchTargetMovie = async () => {
      setLoadingTarget(true);
      try {
        const { doc, getDoc } = require('firebase/firestore');
        const { db } = require('@/lib/firebase');
        const movieDocRef = doc(db, 'users', userId, 'movies', id);
        const docSnap = await getDoc(movieDocRef);
        if (docSnap.exists()) {
          setTargetMovie({ id: docSnap.id, ...docSnap.data() } as Movie);
        }
      } catch (err) {
        console.error('Failed to load target movie details:', err);
      } finally {
        setLoadingTarget(false);
      }
    };

    fetchTargetMovie();
  }, [id, userId, isOwner]);

  const movie = isOwner ? movies.find((m) => m.id === id) : targetMovie;

  if (loadingTarget) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D4AF37" />
        </View>
      </LinearGradient>
    );
  }

  if (!movie) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-400">Movie not found</Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4 bg-yellow-500 rounded-lg px-4 py-2"
          >
            <Text className="text-black font-semibold">Go Back</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  if (editMode && rating === 0) {
    setRating(movie.rating || 0);
    setReview(movie.review || '');
  }

  const handleEditStart = () => {
    setRating(movie.rating || 0);
    setReview(movie.review || '');
    setEditMode(true);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateMovie(movie.id, {
        rating,
        review: review || null,
      });
      setEditMode(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save changes');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Movie', 'Are you sure you want to delete this movie?', [
      {
        text: 'Cancel',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Delete',
        onPress: async () => {
          setLoading(true);
          try {
            await deleteMovie(movie.id);
            router.back();
          } catch (error) {
            Alert.alert('Error', 'Failed to delete movie');
          } finally {
            setLoading(false);
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const handleToggleFavorite = async () => {
    setLoading(true);
    try {
      await updateMovie(movie.id, {
        isFavorite: !movie.isFavorite,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorite status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <Stack.Screen
        options={{
          title: movie.title,
          headerShown: true,
          headerStyle: { backgroundColor: '#0a0a0a' },
          headerTintColor: '#D4AF37',
          headerTitleStyle: { color: '#ffffff' },
          headerLeft: () => (
            <Pressable onPress={() => router.back()} className="mr-3 p-1">
              <ChevronLeft size={24} color="#D4AF37" />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        style={{ paddingTop: insets.top }}
        className="px-4 pb-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* Poster */}
        {movie.poster ? (
          <Image
            source={{ uri: movie.poster }}
            style={{ width: '100%', height: 320 }}
            contentFit="cover"
            className="rounded-lg mb-4"
          />
        ) : (
          <View className="w-full h-80 bg-gray-800 rounded-lg justify-center items-center mb-4">
            <MaterialCommunityIcons name="image-off" size={60} color="#6b7280" />
          </View>
        )}

        {/* Header */}
        <View className="flex-row items-start justify-between mb-4">
          <View className="flex-1">
            <Text className="text-white text-3xl font-bold">{movie.title}</Text>
            <Text className="text-gray-400 text-base">
              {movie.year} • {movie.runtime ? `${movie.runtime} min` : 'N/A'}
            </Text>
          </View>
          {isOwner ? (
            <Pressable
              onPress={handleToggleFavorite}
              disabled={loading}
              className="ml-3"
            >
              <MaterialCommunityIcons
                name={movie.isFavorite ? 'heart' : 'heart-outline'}
                size={32}
                color={movie.isFavorite ? '#D4AF37' : '#6b7280'}
              />
            </Pressable>
          ) : (
            movie.isFavorite && (
              <View className="ml-3">
                <MaterialCommunityIcons name="heart" size={32} color="#D4AF37" />
              </View>
            )
          )}
        </View>

        {/* Genre and Plot */}
        {movie.genre && (
          <View className="bg-gray-900 rounded-lg px-3 py-1 mb-4 self-start">
            <Text className="text-gray-300">{movie.genre}</Text>
          </View>
        )}

        {movie.plot && (
          <View className="mb-6">
            <Text className="text-gray-400 text-base leading-6">{movie.plot}</Text>
          </View>
        )}

        {/* User Rating and Review */}
        {editMode ? (
          <View className="bg-gray-900 rounded-lg p-4 mb-6">
            <Text className="text-white font-semibold mb-3">Edit Your Rating</Text>
            <StarRating rating={rating} onRate={setRating} size={32} />

            <Text className="text-white font-semibold mt-4 mb-2">Edit Your Review</Text>
            <TextInput
              value={review}
              onChangeText={setReview}
              placeholder="Update your review..."
              placeholderTextColor="#9CA3AF"
              className="bg-gray-800 text-white rounded-lg p-3 border border-gray-700 mb-4 font-medium text-sm"
              multiline
              numberOfLines={4}
              editable={!loading}
              textAlignVertical="top"
            />

            <View className="flex-row gap-2">
              <Pressable
                onPress={handleSave}
                disabled={loading}
                className={`flex-1 rounded-lg py-2 active:opacity-75 ${
                  loading ? 'bg-gray-600' : 'bg-yellow-500'
                }`}
              >
                {loading ? (
                  <ActivityIndicator color="#000" />
                ) : (
                  <Text className="text-black font-bold text-center">Save</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => setEditMode(false)}
                disabled={loading}
                className="flex-1 bg-gray-800 rounded-lg py-2"
              >
                <Text className="text-white font-semibold text-center">Cancel</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View className="bg-gray-900 rounded-lg p-4 mb-6">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-white font-semibold">User Rating</Text>
              {isOwner && (
                <Pressable
                  onPress={handleEditStart}
                  disabled={loading}
                >
                  <MaterialCommunityIcons name="pencil" size={20} color="#D4AF37" />
                </Pressable>
              )}
            </View>

            <StarRating rating={movie.rating || 0} size={28} />

            {movie.review && (
              <View className="mt-4">
                <Text className="text-gray-400 text-sm mb-2">User Review</Text>
                <Text className="text-white leading-relaxed">{movie.review}</Text>
              </View>
            )}
          </View>
        )}

        {/* Private Memories Section (Visible only to the Owner) */}
        {isOwner && (movie.memoryText || (movie.memoryPhotos && movie.memoryPhotos.length > 0) || movie.voiceNoteUrl) && (
          <View className="bg-gray-900 rounded-lg p-4 mb-6 border border-gray-800">
            <Text className="text-yellow-500 font-bold text-base mb-4 flex-row items-center">
              🔒 Private Memories
            </Text>

            {movie.memoryText && (
              <View className="mb-4">
                <Text className="text-gray-400 text-xs mb-1.5 uppercase font-semibold">Memory Notes</Text>
                <Text className="text-white text-sm leading-relaxed">{movie.memoryText}</Text>
              </View>
            )}

            {movie.memoryPhotos && movie.memoryPhotos.length > 0 && (
              <View className="mb-4">
                <Text className="text-gray-400 text-xs mb-2.5 uppercase font-semibold">Photos</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {movie.memoryPhotos.map((photoUrl, index) => (
                    <Image
                      key={index}
                      source={{ uri: photoUrl }}
                      style={{ width: 110, height: 110 }}
                      className="rounded-xl mr-2.5 border border-gray-800"
                      contentFit="cover"
                    />
                  ))}
                </ScrollView>
              </View>
            )}

            {movie.voiceNoteUrl && (
              <View className="mb-1">
                <Text className="text-gray-400 text-xs mb-2.5 uppercase font-semibold">Voice Note</Text>
                <AudioPlayer uri={movie.voiceNoteUrl} />
              </View>
            )}
          </View>
        )}

        {/* Delete Button */}
        {!editMode && isOwner && (
          <Pressable
            onPress={handleDelete}
            disabled={loading}
            className={`rounded-lg py-3 active:opacity-75 ${loading ? 'bg-gray-600' : 'bg-red-900'}`}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-red-100 font-bold text-center">Delete Movie</Text>
            )}
          </Pressable>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

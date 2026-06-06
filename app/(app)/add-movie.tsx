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
  Alert,
  BackHandler,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMovies } from '@/hooks/useMovies';
import { useAuth } from '@/context/AuthContext';
import { StarRating } from '@/components/StarRating';
import { TmdbMovie, MappedMovieDetail } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { searchMovies, getMovieDetails } from '@/lib/tmdb';
import { useDebounce } from '@/hooks/useDebounce';
import { ChevronLeft } from 'lucide-react-native';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { MaterialCommunityIcons } from '@expo/vector-icons';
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
  const { user } = useAuth();
  const { search } = useLocalSearchParams<{ search?: string }>();
  const { addMovie, updateMovie } = useMovies();

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (search) {
      setSearchQuery(search);
    }
  }, [search]);

  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showAllHistory, setShowAllHistory] = useState(false);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const stored = await AsyncStorage.getItem('@movie_search_history');
        if (stored) {
          setSearchHistory(JSON.parse(stored));
        }
      } catch (err) {
        console.error('Failed to load history', err);
      }
    };
    loadHistory();
  }, []);

  const saveSearchToHistory = async (query: string) => {
    const q = query.trim();
    if (q.length < 2) return;
    try {
      const stored = await AsyncStorage.getItem('@movie_search_history');
      let history: string[] = stored ? JSON.parse(stored) : [];
      history = history.filter(item => item.toLowerCase() !== q.toLowerCase());
      history.unshift(q);
      history = history.slice(0, 50);
      setSearchHistory(history);
      await AsyncStorage.setItem('@movie_search_history', JSON.stringify(history));
    } catch (err) {
      console.error('Failed to save history', err);
    }
  };

  const clearSearchHistory = async () => {
    try {
      await AsyncStorage.removeItem('@movie_search_history');
      setSearchHistory([]);
    } catch (err) {
      console.error('Failed to clear history', err);
    }
  };

  const [searchResults, setSearchResults] = useState<TmdbMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<MappedMovieDetail | null>(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);
  const [error, setError] = useState('');

  // Private Memories States
  const [memoryText, setMemoryText] = useState('');
  const [memoryPhotos, setMemoryPhotos] = useState<string[]>([]);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [voiceNoteUri, setVoiceNoteUri] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);

  useEffect(() => {
    return sound ? () => { sound.unloadAsync(); } : undefined;
  }, [sound]);

  // Handle hardware back press
  useEffect(() => {
    const backAction = () => {
      if (selectedMovie) {
        handleClear();
        return true; // prevent default behavior
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [selectedMovie]);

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
    saveSearchToHistory(searchQuery);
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
      setMemoryText('');
      setMemoryPhotos([]);
      setVoiceNoteUri(null);
    } catch (err) {
      setError('Failed to fetch movie details');
    } finally {
      setLoading(false);
    }
  };

  const handlePickPhotos = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need storage permissions to attach photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const newUris = result.assets.map((asset) => asset.uri);
        setMemoryPhotos((prev) => [...prev, ...newUris]);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to pick photos');
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setMemoryPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleStartRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        Alert.alert('Permission Denied', 'Please grant microphone access to record voice notes.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const handleStopRecording = async () => {
    if (!recording) return;
    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setVoiceNoteUri(uri);
      setRecording(null);
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  };

  const handleRemoveVoiceNote = () => {
    if (sound) {
      sound.unloadAsync();
      setSound(null);
    }
    setVoiceNoteUri(null);
    setIsPlaying(false);
    setPlaybackPosition(0);
    setPlaybackDuration(0);
  };

  const handlePlayPause = async () => {
    if (!voiceNoteUri) return;
    try {
      if (sound) {
        if (isPlaying) {
          await sound.pauseAsync();
        } else {
          if (playbackPosition >= playbackDuration && playbackDuration > 0) {
            await sound.setPositionAsync(0);
          }
          await sound.playAsync();
        }
      } else {
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: voiceNoteUri },
          { shouldPlay: true },
          (status) => {
            if (status.isLoaded) {
              setPlaybackPosition(status.positionMillis);
              setPlaybackDuration(status.durationMillis || 0);
              setIsPlaying(status.isPlaying);
              if (status.didJustFinish) {
                setIsPlaying(false);
                setPlaybackPosition(status.durationMillis || 0);
              }
            }
          }
        );
        setSound(newSound);
      }
    } catch (err) {
      console.error('Failed to play sound', err);
    }
  };

  const handleAddMovie = async () => {
    if (!selectedMovie || rating === 0) {
      setError('Please select a rating before adding');
      return;
    }
    if (!user) {
      setError('Not authenticated');
      return;
    }

    setLoading(true);
    try {
      const runtime = parseInt(selectedMovie.Runtime, 10) || null;
      const genre = selectedMovie.Genre?.split(',')[0].trim() || selectedMovie.Genre;

      // 1. Add movie first to get generated ID
      const movieId = await addMovie({
        title: selectedMovie.Title,
        year: parseInt(selectedMovie.Year, 10) || null,
        poster: selectedMovie.Poster !== 'N/A' ? selectedMovie.Poster : null,
        plot: selectedMovie.Plot !== 'N/A' ? selectedMovie.Plot : null,
        genre: genre !== 'N/A' ? genre : null,
        runtime,
        rating,
        review: review || null,
        isFavorite,
        memoryText: memoryText.trim() || null,
        memoryPhotos: [],
        voiceNoteUrl: null,
        language: selectedMovie.Language || null,
      });

      // 2. Upload photo attachments if any
      let photoUrls: string[] = [];
      if (memoryPhotos.length > 0) {
        photoUrls = await Promise.all(
          memoryPhotos.map(async (uri, index) => {
            const response = await fetch(uri);
            const blob = await response.blob();
            const fileRef = ref(storage, `users/${user.uid}/memories/${movieId}/photo_${index}.jpg`);
            await uploadBytes(fileRef, blob);
            return await getDownloadURL(fileRef);
          })
        );
      }

      // 3. Upload voice note if any
      let voiceUrl: string | null = null;
      if (voiceNoteUri) {
        const response = await fetch(voiceNoteUri);
        const blob = await response.blob();
        const fileRef = ref(storage, `users/${user.uid}/memories/${movieId}/voice_note.m4a`);
        await uploadBytes(fileRef, blob);
        voiceUrl = await getDownloadURL(fileRef);
      }

      // 4. Update the movie with the firebase storage urls
      if (photoUrls.length > 0 || voiceUrl) {
        await updateMovie(movieId, {
          memoryPhotos: photoUrls,
          voiceNoteUrl: voiceUrl,
        });
      }

      router.back();
    } catch (err) {
      console.error(err);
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
    setMemoryText('');
    setMemoryPhotos([]);
    handleRemoveVoiceNote();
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
          <View className="flex-row items-center mb-6">
            <Pressable
              onPress={() => {
                if (selectedMovie) {
                  handleClear();
                } else {
                  router.back();
                }
              }}
              className="bg-gray-900 rounded-full p-2.5 mr-3 border border-gray-800 active:bg-gray-800"
            >
              <ChevronLeft size={20} color="#D4AF37" />
            </Pressable>
            <Text className="text-white text-3xl font-bold">
              {selectedMovie ? 'Review' : 'Add Movie'}
            </Text>
          </View>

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
                onSubmitEditing={() => saveSearchToHistory(searchQuery)}
                placeholder="Movie title..."
                placeholderTextColor="#9CA3AF"
                className="bg-gray-900 text-white rounded-xl p-3 border border-gray-700 mb-4 font-medium text-sm"
                editable={!loading}
                returnKeyType="search"
              />

              {!searchQuery && searchHistory.length > 0 && (
                <View className="mb-6 bg-black/40 rounded-xl border border-gray-900 p-2">
                  <View className="flex-row justify-between items-center mb-2 px-2 pt-2">
                    <Text className="text-gray-400 font-semibold text-xs uppercase tracking-wider">Recent Searches</Text>
                    <Pressable onPress={clearSearchHistory}>
                      <Text className="text-red-400/80 text-xs font-semibold hover:text-red-400">Clear All</Text>
                    </Pressable>
                  </View>
                  {searchHistory.slice(0, showAllHistory ? undefined : 5).map((historyItem, idx) => (
                    <Pressable
                      key={idx}
                      onPress={() => setSearchQuery(historyItem)}
                      className="flex-row items-center py-3 px-2 border-b border-gray-900 active:bg-gray-900 rounded-lg"
                    >
                      <MaterialIcons name="history" size={20} color="#6B7280" style={{ marginRight: 12 }} />
                      <Text className="text-gray-300 flex-1">{historyItem}</Text>
                      <MaterialIcons name="north-west" size={14} color="#4B5563" />
                    </Pressable>
                  ))}
                  {searchHistory.length > 5 && !showAllHistory && (
                    <Pressable 
                      onPress={() => setShowAllHistory(true)}
                      className="py-3 items-center active:bg-gray-900 rounded-lg mt-1"
                    >
                      <Text className="text-yellow-500/80 text-xs font-semibold uppercase tracking-wider">Show All</Text>
                    </Pressable>
                  )}
                  {searchHistory.length > 5 && showAllHistory && (
                    <Pressable 
                      onPress={() => setShowAllHistory(false)}
                      className="py-3 items-center active:bg-gray-900 rounded-lg mt-1"
                    >
                      <Text className="text-yellow-500/80 text-xs font-semibold uppercase tracking-wider">Show Less</Text>
                    </Pressable>
                  )}
                </View>
              )}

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
                <Text className="text-white font-semibold mb-2">Your Review (Public)</Text>
                <TextInput
                  value={review}
                  onChangeText={setReview}
                  placeholder="What did you think?"
                  placeholderTextColor="#9CA3AF"
                  className="bg-gray-900 text-white rounded-xl p-3 border border-gray-700 font-medium text-sm"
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

              {/* Private Memories (Private to User) */}
              <Text className="text-yellow-500 font-bold text-lg mb-3">🔒 Private Memories</Text>
              <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
                <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Memory Notes</Text>
                <TextInput
                  value={memoryText}
                  onChangeText={setMemoryText}
                  placeholder="Record your personal memories, who you watched it with, or how it made you feel..."
                  placeholderTextColor="#9CA3AF"
                  className="bg-black/50 text-white rounded-xl p-3 border border-gray-800 mb-4 font-medium text-sm min-h-[80px]"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  editable={!loading}
                />

                {/* Photos attachment */}
                <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Photos</Text>
                <View className="flex-row flex-wrap gap-2 mb-4">
                  {memoryPhotos.map((uri, index) => (
                    <View key={index} className="relative w-16 h-16 rounded-xl overflow-hidden border border-gray-800">
                      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                      <Pressable
                        onPress={() => handleRemovePhoto(index)}
                        className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5"
                      >
                        <MaterialCommunityIcons name="close-circle" size={16} color="#EF4444" />
                      </Pressable>
                    </View>
                  ))}
                  <Pressable
                    onPress={handlePickPhotos}
                    className="w-16 h-16 rounded-xl bg-black/50 border border-dashed border-gray-805 justify-center items-center active:bg-black/80"
                  >
                    <MaterialCommunityIcons name="image-plus" size={20} color="#D4AF37" />
                  </Pressable>
                </View>

                {/* Voice notes attachment */}
                <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Voice Note</Text>
                {voiceNoteUri ? (
                  <View className="bg-black/50 border border-gray-800 rounded-xl p-3 mb-2">
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center">
                        <MaterialCommunityIcons name="microphone" size={18} color="#D4AF37" className="mr-2" />
                        <Text className="text-white text-xs font-semibold">Voice Note Recorded</Text>
                      </View>
                      <Pressable onPress={handleRemoveVoiceNote} className="p-1">
                        <MaterialCommunityIcons name="trash-can-outline" size={18} color="#EF4444" />
                      </Pressable>
                    </View>
                    <View className="flex-row items-center">
                      <Pressable onPress={handlePlayPause} className="bg-yellow-500 rounded-full p-2 mr-3 active:opacity-70">
                        <MaterialCommunityIcons name={isPlaying ? "pause" : "play"} size={20} color="#000" />
                      </Pressable>
                      <View className="flex-1 bg-gray-800 h-2 rounded-full overflow-hidden">
                        <View 
                          className="bg-yellow-500 h-full" 
                          style={{ width: playbackDuration > 0 ? `${(playbackPosition / playbackDuration) * 100}%` : '0%' }} 
                        />
                      </View>
                      <Text className="text-gray-400 text-xs ml-3 font-medium">
                        {Math.floor(playbackPosition / 1000)}s / {Math.floor(playbackDuration / 1000)}s
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Pressable
                    onPressIn={handleStartRecording}
                    onPressOut={handleStopRecording}
                    className={`flex-row items-center justify-center border rounded-xl py-3 mb-2 ${
                      isRecording
                        ? 'bg-red-950/30 border-red-500'
                        : 'bg-black/50 border-gray-800 active:bg-black/80'
                    }`}
                  >
                    <MaterialCommunityIcons
                      name={isRecording ? 'record' : 'microphone'}
                      size={18}
                      color={isRecording ? '#EF4444' : '#D4AF37'}
                      className="mr-2"
                    />
                    <Text className={`text-xs font-bold ${isRecording ? 'text-red-500' : 'text-gray-400'}`}>
                      {isRecording ? 'Recording... Release to Stop' : 'Hold to Record Voice Note'}
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* Action Buttons */}
              <Pressable
                onPress={handleAddMovie}
                disabled={loading || rating === 0}
                className={`rounded-xl py-3 mb-3 active:opacity-75 ${
                  loading || rating === 0 ? 'bg-gray-605' : 'bg-yellow-500'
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

import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { MovieCard } from '@/components/MovieCard';
import { PinModal } from '@/components/PinModal';
import { Movie } from '@/types';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeIn } from 'react-native-reanimated';

interface TargetUser {
  uid: string;
  displayName: string;
  username: string;
  visibility: 'PRIVATE' | 'PUBLIC' | 'PROTECTED';
  pinHash?: string | null;
}

export default function UserJournalProfile() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { username } = useLocalSearchParams<{ username: string }>();

  const [loading, setLoading] = useState(true);
  const [targetUser, setTargetUser] = useState<TargetUser | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [error, setError] = useState('');

  // 1. Fetch user profile from Firestore by username
  useEffect(() => {
    if (!username) return;

    const fetchTargetUser = async () => {
      setLoading(true);
      setError('');
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username_lowercase', '==', username.toLowerCase()));
        const snap = await getDocs(q);

        if (snap.empty) {
          setError('User not found');
          setLoading(false);
          return;
        }

        const profileData = snap.docs[0].data() as TargetUser;
        setTargetUser(profileData);

        // If PUBLIC, immediately unlock and fetch movies
        if (profileData.visibility === 'PUBLIC') {
          setIsUnlocked(true);
        } else if (profileData.visibility === 'PROTECTED') {
          // Open PIN modal automatically
          setPinModalVisible(true);
        }
      } catch (err) {
        console.error('Error fetching target user:', err);
        setError('Failed to load user profile');
      } finally {
        setLoading(false);
      }
    };

    fetchTargetUser();
  }, [username]);

  // 2. Fetch movies once unlocked
  useEffect(() => {
    if (!targetUser || !isUnlocked) return;

    const fetchUserMovies = async () => {
      setLoadingMovies(true);
      try {
        const moviesRef = collection(db, 'users', targetUser.uid, 'movies');
        const q = query(moviesRef, orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);

        const movieData = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Movie[];

        setMovies(movieData);
      } catch (err) {
        console.error('Error fetching movies for user:', err);
      } finally {
        setLoadingMovies(false);
      }
    };

    fetchUserMovies();
  }, [targetUser, isUnlocked]);

  const handlePinSuccess = () => {
    setPinModalVisible(false);
    setIsUnlocked(true);
  };

  if (loading) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D4AF37" />
        </View>
      </LinearGradient>
    );
  }

  if (error || !targetUser) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center px-6">
          <MaterialCommunityIcons name="account-alert" size={60} color="#EF4444" />
          <Text className="text-white text-xl font-bold mt-4 mb-2">Profile Error</Text>
          <Text className="text-gray-400 text-center mb-6">{error || 'User details not found.'}</Text>
          <Pressable
            onPress={() => router.back()}
            className="bg-yellow-500 rounded-xl px-6 py-3"
          >
            <Text className="text-black font-bold text-center">Go Back</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  // Handle PRIVATE profile
  if (targetUser.visibility === 'PRIVATE') {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center px-6">
          {/* Header */}
          <Pressable
            onPress={() => router.back()}
            className="absolute top-12 left-4 p-2.5 bg-gray-900 rounded-full border border-gray-800"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
          </Pressable>

          <View className="bg-red-500/10 rounded-full p-5 mb-4">
            <MaterialCommunityIcons name="lock" size={48} color="#EF4444" />
          </View>
          <Text className="text-white text-xl font-bold mb-2">Private Journal</Text>
          <Text className="text-gray-400 text-center text-sm mb-6 leading-relaxed max-w-xs">
            @{targetUser.username}'s movie journal is private and visible only to the owner.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="bg-gray-800 rounded-xl px-6 py-3"
          >
            <Text className="text-white font-bold text-center">Back to Search</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  // Handle PROTECTED profile (not unlocked yet)
  if (targetUser.visibility === 'PROTECTED' && !isUnlocked) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center px-6">
          {/* Header */}
          <Pressable
            onPress={() => router.back()}
            className="absolute top-12 left-4 p-2.5 bg-gray-900 rounded-full border border-gray-800"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
          </Pressable>

          <View className="bg-yellow-500/10 rounded-full p-5 mb-4">
            <MaterialCommunityIcons name="key-variant" size={48} color="#D4AF37" />
          </View>
          <Text className="text-white text-xl font-bold mb-2">Protected Journal</Text>
          <Text className="text-gray-400 text-center text-sm mb-6 leading-relaxed max-w-xs">
            @{targetUser.username}'s journal is PIN protected. Enter the PIN to view their logs.
          </Text>
          <Pressable
            onPress={() => setPinModalVisible(true)}
            className="bg-yellow-500 rounded-xl px-6 py-3 w-full max-w-xs mb-3"
          >
            <Text className="text-black font-bold text-center">Enter PIN</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            className="bg-gray-900 rounded-xl px-6 py-3 w-full max-w-xs border border-gray-800"
          >
            <Text className="text-white font-semibold text-center">Cancel</Text>
          </Pressable>

          {targetUser.pinHash && (
            <PinModal
              visible={pinModalVisible}
              correctPinHash={targetUser.pinHash}
              onSuccess={handlePinSuccess}
              onClose={() => setPinModalVisible(false)}
            />
          )}
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top }} className="px-4 pb-4">
        <View className="flex-row items-center mb-6">
          <Pressable
            onPress={() => router.back()}
            className="bg-gray-900 rounded-full p-2.5 mr-3 border border-gray-800"
          >
            <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
          </Pressable>
          <View className="flex-1">
            <Text className="text-white text-2xl font-bold">{targetUser.displayName}</Text>
            <Text className="text-gray-400 text-sm mt-0.5">@{targetUser.username}'s Journal</Text>
          </View>
        </View>

        {/* Stats Summary */}
        <Animated.View entering={FadeIn.duration(400)} className="bg-gray-900/80 border border-gray-800 rounded-2xl p-4 flex-row justify-between mb-2">
          <View className="items-center flex-1">
            <Text className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Logged</Text>
            <Text className="text-white text-lg font-black mt-1">{movies.length}</Text>
          </View>
          <View className="w-px bg-gray-800 my-1" />
          <View className="items-center flex-1">
            <Text className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Favorites</Text>
            <Text className="text-white text-lg font-black mt-1">
              {movies.filter((m) => m.isFavorite).length}
            </Text>
          </View>
          <View className="w-px bg-gray-800 my-1" />
          <View className="items-center flex-1">
            <Text className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Avg Rating</Text>
            <Text className="text-white text-lg font-black mt-1">
              {movies.length > 0
                ? (movies.reduce((sum, m) => sum + (m.rating || 0), 0) / movies.length).toFixed(1)
                : '0.0'}★
            </Text>
          </View>
        </Animated.View>
      </View>

      {/* Movie Grid */}
      {loadingMovies ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D4AF37" />
        </View>
      ) : (
        <FlatList
          data={movies}
          numColumns={2}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MovieCard
              movie={item}
              // Route to movie details passing targetUid to avoid "not found" error
              onPress={() =>
                router.push({
                  pathname: `/movie/${item.id}`,
                  params: { userId: targetUser.uid },
                })
              }
            />
          )}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <MaterialCommunityIcons name="movie-roll" size={48} color="#4B5563" />
              <Text className="text-gray-400 text-sm mt-3 text-center px-6">
                No movies logged in this journal yet.
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        />
      )}
    </LinearGradient>
  );
}

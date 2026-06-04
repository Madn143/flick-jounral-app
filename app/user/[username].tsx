import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Alert,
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
import { ChevronLeft } from 'lucide-react-native';
import { Image } from 'expo-image';
import { useAuth } from '@/context/AuthContext';

interface TargetUser {
  uid: string;
  displayName: string;
  username: string;
  visibility: 'PRIVATE' | 'PUBLIC' | 'PROTECTED';
  pinHash?: string | null;
  avatarUrl?: string | null;
  shortBio?: string | null;
  followers?: string[];
  following?: string[];
}

export default function UserJournalProfile() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { username } = useLocalSearchParams<{ username: string }>();
  const { user } = useAuth(); // Logged-in user

  const [loading, setLoading] = useState(true);
  const [targetUser, setTargetUser] = useState<TargetUser | null>(null);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [error, setError] = useState('');
  const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);

  // Listen to current user's profile to track following list in real-time
  useEffect(() => {
    if (!user) return;
    const { doc, onSnapshot } = require('firebase/firestore');
    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (snap: any) => {
      if (snap.exists()) {
        setCurrentUserProfile(snap.data());
      }
    });
    return unsubscribe;
  }, [user]);

  // Fetch target user profile and set up real-time listener for their followers/bio/avatar
  useEffect(() => {
    if (!username) return;

    let unsubscribe: () => void;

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

        const userDoc = snap.docs[0];
        const profileData = userDoc.data() as TargetUser;
        setTargetUser(profileData);

        // If PUBLIC, immediately unlock and fetch movies
        if (profileData.visibility === 'PUBLIC') {
          setIsUnlocked(true);
        } else if (profileData.visibility === 'PROTECTED') {
          // Open PIN modal automatically
          setPinModalVisible(true);
        }

        // Setup real-time listener for follow count updates
        const { onSnapshot } = require('firebase/firestore');
        unsubscribe = onSnapshot(userDoc.ref, (docSnap: any) => {
          if (docSnap.exists()) {
            setTargetUser(docSnap.data() as TargetUser);
          }
        });
      } catch (err) {
        console.error('Error fetching target user:', err);
        setError('Failed to load user profile');
      } finally {
        setLoading(false);
      }
    };

    fetchTargetUser();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [username]);

  // Fetch movies once unlocked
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

  const isFollowing = currentUserProfile?.following?.includes(targetUser?.uid) || false;

  const handleFollowToggle = async () => {
    if (!user || !targetUser) return;
    try {
      const { writeBatch, arrayUnion, arrayRemove, doc } = require('firebase/firestore');
      const batch = writeBatch(db);
      const currentUserRef = doc(db, 'users', user.uid);
      const targetUserRef = doc(db, 'users', targetUser.uid);

      if (isFollowing) {
        batch.update(currentUserRef, {
          following: arrayRemove(targetUser.uid),
        });
        batch.update(targetUserRef, {
          followers: arrayRemove(user.uid),
        });
      } else {
        batch.update(currentUserRef, {
          following: arrayUnion(targetUser.uid),
        });
        batch.update(targetUserRef, {
          followers: arrayUnion(user.uid),
        });
      }
      await batch.commit();
    } catch (err) {
      console.error('Failed to update follow status:', err);
      Alert.alert('Error', 'Failed to update follow status');
    }
  };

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
            <ChevronLeft size={20} color="#D4AF37" />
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

  // Common Header component for public & protected screens to display avatar, counts, bio, and follow button
  const renderProfileHeader = () => {
    const initials = targetUser.displayName?.[0]?.toUpperCase() || '?';
    return (
      <View className="px-4 pb-4">
        <View className="flex-row items-center mb-4">
          <Pressable
            onPress={() => router.back()}
            className="bg-gray-900 rounded-full p-2.5 mr-3 border border-gray-800"
          >
            <ChevronLeft size={20} color="#D4AF37" />
          </Pressable>

          {targetUser.avatarUrl ? (
            <Image
              source={{ uri: targetUser.avatarUrl }}
              style={{ width: 52, height: 52 }}
              className="rounded-full mr-3.5 border border-gray-800"
              contentFit="cover"
            />
          ) : (
            <View className="bg-yellow-500 rounded-full w-13 h-13 justify-center items-center mr-3.5">
              <Text className="text-black text-xl font-bold">{initials}</Text>
            </View>
          )}

          <View className="flex-1">
            <Text className="text-white text-xl font-bold" numberOfLines={1}>
              {targetUser.displayName}
            </Text>
            <Text className="text-gray-400 text-xs mt-0.5">@{targetUser.username}</Text>
          </View>

          {targetUser.uid !== user?.uid && (
            <Pressable
              onPress={handleFollowToggle}
              className={`px-4 py-1.5 rounded-full border ${
                isFollowing ? 'bg-transparent border-gray-700' : 'bg-yellow-500 border-yellow-500'
              }`}
            >
              <Text className={`text-xs font-bold ${isFollowing ? 'text-gray-400' : 'text-black'}`}>
                {isFollowing ? 'Following' : 'Follow'}
              </Text>
            </Pressable>
          )}
        </View>

        {targetUser.shortBio ? (
          <Text className="text-gray-300 text-sm mb-3 px-1 leading-snug">
            {targetUser.shortBio}
          </Text>
        ) : null}

        <View className="flex-row gap-6 px-1">
          <Text className="text-gray-400 text-xs">
            <Text className="text-white font-bold">{targetUser.following?.length || 0}</Text> Following
          </Text>
          <Text className="text-gray-400 text-xs">
            <Text className="text-white font-bold">{targetUser.followers?.length || 0}</Text> Followers
          </Text>
        </View>
      </View>
    );
  };

  // Handle PROTECTED profile (not unlocked yet)
  if (targetUser.visibility === 'PROTECTED' && !isUnlocked) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View style={{ paddingTop: insets.top }} className="flex-1">
          {renderProfileHeader()}

          <View className="flex-1 justify-center items-center px-6">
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
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top }}>
        {renderProfileHeader()}

        {/* Stats Summary */}
        <Animated.View
          entering={FadeIn.duration(400)}
          className="bg-gray-900/80 border border-gray-800 rounded-2xl p-4 flex-row justify-between mx-4 mb-4 mt-2"
        >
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

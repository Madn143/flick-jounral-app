import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { useDebounce } from '@/hooks/useDebounce';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Image } from 'expo-image';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  username: string;
  visibility: 'PRIVATE' | 'PUBLIC' | 'PROTECTED';
  avatarUrl?: string | null;
  shortBio?: string | null;
}

export default function SearchUsers() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(searchQuery, 500);

  useEffect(() => {
    const performSearch = async () => {
      const trimmed = debouncedQuery.trim().toLowerCase();
      if (trimmed.length < 2) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const usersRef = collection(db, 'users');
        // Firestore case-insensitive prefix match query
        const q = query(
          usersRef,
          where('username_lowercase', '>=', trimmed),
          where('username_lowercase', '<=', trimmed + '\uf8ff'),
          limit(25)
        );

        const snap = await getDocs(q);
        const results = snap.docs
          .map((doc) => doc.data() as UserProfile)
          // Exclude current user from search
          .filter((u) => u.uid !== user?.uid);

        setSearchResults(results);
      } catch (err) {
        console.error('Error searching users:', err);
        setError('Failed to search users. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    performSearch();
  }, [debouncedQuery, user]);

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={{ paddingTop: insets.top }} className="flex-1 px-4">
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <Pressable
              onPress={() => router.back()}
              className="bg-gray-900 rounded-full p-2.5 mr-3 border border-gray-800"
            >
              <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
            </Pressable>
            <Text className="text-white text-2xl font-bold">Search Users</Text>
          </View>

          {/* Search Input */}
          <View className="relative mb-6">
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by username..."
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
              className="bg-gray-900 text-white rounded-xl py-3.5 pl-11 pr-4 border border-gray-800 font-medium text-sm"
              editable={!loading}
            />
            <View className="absolute left-4 top-3.5">
              <MaterialCommunityIcons name="magnify" size={20} color="#9CA3AF" />
            </View>
          </View>

          {error && (
            <View className="bg-red-950/40 border border-red-900/50 rounded-xl p-3 mb-4">
              <Text className="text-red-300 text-center text-sm">{error}</Text>
            </View>
          )}

          {/* Loading */}
          {loading && (
            <View className="py-8 justify-center items-center">
              <ActivityIndicator size="large" color="#D4AF37" />
            </View>
          )}

          {/* Search Results */}
          {!loading && (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.uid}
              renderItem={({ item, index }) => {
                const initials = item.displayName?.[0]?.toUpperCase() || '?';
                let visibilityIcon = 'lock';
                if (item.visibility === 'PUBLIC') visibilityIcon = 'earth';
                if (item.visibility === 'PROTECTED') visibilityIcon = 'key-variant';

                return (
                  <Animated.View
                    entering={FadeInRight.duration(300).delay(index * 50)}
                  >
                    <Pressable
                      onPress={() => router.push(`/user/${item.username}`)}
                      className="flex-row items-center bg-gray-900/60 border border-gray-800/80 rounded-2xl p-3 mb-3 active:bg-gray-900"
                    >
                      {/* Avatar */}
                      {item.avatarUrl ? (
                        <Image
                          source={{ uri: item.avatarUrl }}
                          style={{ width: 44, height: 44 }}
                          className="rounded-full mr-3.5"
                          contentFit="cover"
                        />
                      ) : (
                        <View className="bg-yellow-500 rounded-full w-11 h-11 justify-center items-center mr-3.5">
                          <Text className="text-black text-lg font-bold">{initials}</Text>
                        </View>
                      )}

                      {/* Info */}
                      <View className="flex-1 justify-center pr-2">
                        <Text className="text-white font-bold text-base leading-snug">
                          {item.displayName}
                        </Text>
                        <Text className="text-gray-400 text-xs mt-0.5">
                          @{item.username}
                        </Text>
                        {item.shortBio ? (
                          <Text className="text-gray-500 text-xs mt-1" numberOfLines={1}>
                            {item.shortBio}
                          </Text>
                        ) : null}
                      </View>

                      {/* Visibility Badge */}
                      <View className="flex-row items-center bg-black/40 border border-gray-850 px-2.5 py-1.5 rounded-xl">
                        <MaterialCommunityIcons
                          name={visibilityIcon as any}
                          size={14}
                          color={item.visibility === 'PUBLIC' ? '#10B981' : '#D4AF37'}
                        />
                        <Text className="text-[9px] font-bold text-gray-300 ml-1 uppercase tracking-wider">
                          {item.visibility}
                        </Text>
                      </View>
                    </Pressable>
                  </Animated.View>
                );
              }}
              ListEmptyComponent={
                searchQuery.trim().length >= 2 ? (
                  <View className="py-12 justify-center items-center">
                    <MaterialCommunityIcons name="account-search-outline" size={48} color="#4B5563" />
                    <Text className="text-gray-400 text-sm mt-3 text-center">
                      No users found matching "@{searchQuery}"
                    </Text>
                  </View>
                ) : (
                  <View className="py-12 justify-center items-center">
                    <MaterialCommunityIcons name="account-multiple-plus" size={48} color="#4B5563" />
                    <Text className="text-gray-400 text-sm mt-3 text-center px-6 leading-relaxed">
                      Type at least 2 characters to discover other users' journals.
                    </Text>
                  </View>
                )
              }
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

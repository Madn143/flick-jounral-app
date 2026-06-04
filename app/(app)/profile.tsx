import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useMovies } from '@/hooks/useMovies';
import { LinearGradient } from 'expo-linear-gradient';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { movies } = useMovies();

  const initials = user?.email?.[0].toUpperCase() || '?';
  const memberSince = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      })
    : 'Unknown';

  const avgRating = movies.length > 0
    ? (movies.reduce((sum, m) => sum + (m.rating || 0), 0) / movies.length).toFixed(1)
    : 0;

  const uniqueGenres = new Set(movies.map((m) => m.genre).filter(Boolean)).size;

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <ScrollView
        style={{ paddingTop: insets.top }}
        className="px-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <Text className="text-white text-3xl font-bold mb-8">Profile</Text>

        {/* Avatar and Basic Info */}
        <View className="items-center mb-8">
          <View className="bg-yellow-500 rounded-full w-24 h-24 justify-center items-center mb-4">
            <Text className="text-black text-4xl font-bold">{initials}</Text>
          </View>

          <Text className="text-white text-2xl font-bold text-center mb-2">
            {user?.displayName || user?.email}
          </Text>

          <Text className="text-gray-400">Member since {memberSince}</Text>
        </View>

        {/* Stats */}
        <View className="bg-gray-900 rounded-lg p-6 mb-6">
          <Text className="text-yellow-500 font-semibold mb-4">Your Stats</Text>

          <View className="flex-row justify-between mb-4">
            <View>
              <Text className="text-gray-400 text-sm">Movies Watched</Text>
              <Text className="text-white text-3xl font-bold">{movies.length}</Text>
            </View>
            <View>
              <Text className="text-gray-400 text-sm">Avg Rating</Text>
              <Text className="text-white text-3xl font-bold">{avgRating}★</Text>
            </View>
          </View>

          <View className="flex-row justify-between">
            <View>
              <Text className="text-gray-400 text-sm">Favorites</Text>
              <Text className="text-white text-3xl font-bold">
                {movies.filter((m) => m.isFavorite).length}
              </Text>
            </View>
            <View>
              <Text className="text-gray-400 text-sm">Genres Tracked</Text>
              <Text className="text-white text-3xl font-bold">{uniqueGenres}</Text>
            </View>
          </View>
        </View>

        {/* Account Email */}
        <View className="bg-gray-900 rounded-lg p-4 mb-6">
          <Text className="text-gray-400 text-sm mb-2">Email</Text>
          <Text className="text-white">{user?.email}</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

import { View, Text, FlatList, Pressable, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMovies } from '@/hooks/useMovies';
import { MovieCard } from '@/components/MovieCard';
import { StatsCard } from '@/components/StatsCard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { movies, favoriteMovies, loading } = useMovies();
  const [showFavorites, setShowFavorites] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const displayMovies = showFavorites ? favoriteMovies : movies;

  const avgRating = movies.length > 0
    ? (movies.reduce((sum, m) => sum + (m.rating || 0), 0) / movies.length).toFixed(1)
    : 0;

  const totalHours = Math.floor(
    movies.reduce((sum, m) => sum + (m.runtime || 0), 0) / 60
  );

  const onRefresh = async () => {
    setRefreshing(true);
    // The useMovies hook already listens to real-time updates
    await new Promise(resolve => setTimeout(resolve, 500));
    setRefreshing(false);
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

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <FlatList
        data={displayMovies}
        numColumns={2}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            onPress={() => router.push(`/movie/${item.id}`)}
          />
        )}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top }} className="px-4 pb-4">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-white text-3xl font-bold">Dashboard</Text>
              <Pressable
                onPress={() => router.push('/(app)/search-users')}
                className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-3.5 py-2 flex-row items-center gap-1.5 active:opacity-70"
              >
                <MaterialCommunityIcons name="account-search" size={18} color="#D4AF37" />
                <Text className="text-yellow-500 font-bold text-xs">Find Users</Text>
              </Pressable>
            </View>

            {/* Stats Cards */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
              <StatsCard icon="movie" value={movies.length} label="Movies" index={0} />
              <StatsCard icon="star" value={avgRating} label="Avg Rating" index={1} />
              <StatsCard icon="clock" value={totalHours} label="Hours" index={2} />
              <StatsCard icon="heart" value={favoriteMovies.length} label="Favorites" index={3} />
            </ScrollView>

            {/* Toggle Buttons */}
            <View className="flex-row gap-3 mb-6">
              <Pressable
                onPress={() => setShowFavorites(false)}
                className={`flex-1 rounded-lg py-2 active:opacity-85 ${
                  !showFavorites ? 'bg-yellow-500' : 'bg-gray-800'
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    !showFavorites ? 'text-black' : 'text-white'
                  }`}
                >
                  All Movies
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setShowFavorites(true)}
                className={`flex-1 rounded-lg py-2 active:opacity-85 ${
                  showFavorites ? 'bg-yellow-500' : 'bg-gray-800'
                }`}
              >
                <Text
                  className={`text-center font-semibold ${
                    showFavorites ? 'text-black' : 'text-white'
                  }`}
                >
                  Favorites
                </Text>
              </Pressable>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="flex-1 justify-center items-center py-12">
            <Text className="text-gray-400 text-base text-center">
              No movies yet. Tap + to add your first one!
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#D4AF37"
          />
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      />
    </LinearGradient>
  );
}

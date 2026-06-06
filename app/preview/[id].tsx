import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft } from 'lucide-react-native';
import { Movie } from '@/types';

export default function MoviePreview() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  
  let movie: Movie | null = null;
  try {
    if (params.movie) {
      movie = JSON.parse(params.movie as string);
    }
  } catch (e) {
    console.error("Failed to parse movie preview data");
  }

  if (!movie) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#D4AF37" />
        </View>
      </LinearGradient>
    );
  }

  const handleAddToJournal = () => {
    // Replace the current modal/preview screen with the Add Movie tab
    // We navigate to the app tab layout explicitly
    router.replace({
      pathname: '/(app)/add-movie',
      params: { search: movie?.title },
    });
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <View style={{ paddingTop: insets.top }} className="bg-[#0a0a0a] flex-row items-center p-4 border-b border-gray-800">
        <Pressable onPress={() => router.back()} className="mr-3 p-1">
          <ChevronLeft size={24} color="#D4AF37" />
        </Pressable>
        <Text className="text-white text-lg font-bold">Preview</Text>
      </View>

      <ScrollView
        className="px-4 pb-4 pt-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* Poster */}
        {movie.poster ? (
          <Image
            source={{ uri: movie.poster }}
            style={{ width: '100%', height: 380 }}
            contentFit="cover"
            className="rounded-xl mb-6 border border-gray-800 shadow-xl"
          />
        ) : (
          <View className="w-full h-80 bg-gray-800 rounded-xl justify-center items-center mb-6">
            <MaterialCommunityIcons name="image-off" size={60} color="#6b7280" />
          </View>
        )}

        {/* Header */}
        <View className="mb-4">
          <Text className="text-white text-3xl font-bold mb-1">{movie.title}</Text>
          <Text className="text-gray-400 text-base font-medium">
            {movie.year || 'Unknown Year'} • {movie.genre || 'Various'}
          </Text>
        </View>

        {/* Where to Watch */}
        {movie.watch_providers && movie.watch_providers.length > 0 && (
          <View className="bg-gray-900/80 rounded-xl p-4 mb-6 border border-gray-800">
            <Text className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-3">
              Available to Stream On
            </Text>
            <View className="flex-row flex-wrap gap-3">
              {movie.watch_providers.map((provider: any) => (
                <View key={provider.provider_id} className="items-center mr-2">
                  <Image
                    source={{ uri: `https://image.tmdb.org/t/p/w92${provider.logo_path}` }}
                    style={{ width: 44, height: 44, borderRadius: 10 }}
                    className="border border-gray-700"
                  />
                  <Text className="text-gray-400 text-[10px] mt-1 font-medium" numberOfLines={1}>
                    {provider.provider_name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Plot */}
        {movie.plot && (
          <View className="mb-8">
            <Text className="text-gray-400 text-xs uppercase tracking-wider font-semibold mb-2">
              Synopsis
            </Text>
            <Text className="text-gray-300 text-base leading-relaxed">
              {movie.plot}
            </Text>
          </View>
        )}

        {/* Action Button */}
        <Pressable
          onPress={handleAddToJournal}
          className="bg-yellow-500 rounded-xl py-4 active:opacity-80 shadow-lg shadow-yellow-500/20"
        >
          <Text className="text-black font-bold text-center text-lg">Add to Journal</Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

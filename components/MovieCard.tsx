import { View, Text, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Movie } from '@/types';
import { StarRating } from './StarRating';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface MovieCardProps {
  movie: Movie;
  onPress: () => void;
}

export const MovieCard = ({ movie, onPress }: MovieCardProps) => {
  return (
    <Animated.View
      entering={FadeInDown.duration(400).springify().damping(12)}
      className="flex-1 m-2"
    >
      <Pressable
        onPress={onPress}
        className="flex-1 bg-gray-900/80 border border-gray-800 rounded-2xl overflow-hidden shadow-lg shadow-black/30 active:opacity-80"
      >
        <View className="relative aspect-[2/3] w-full">
          {movie.poster ? (
            <Image
              source={{ uri: movie.poster }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={350}
              className="w-full h-full"
            />
          ) : (
            <View className="w-full h-full bg-gray-800 justify-center items-center">
              <MaterialCommunityIcons name="image-off" size={40} color="#6b7280" />
            </View>
          )}

          {movie.isFavorite && (
            <View className="absolute top-3 right-3 bg-yellow-500 rounded-full p-2 shadow-md">
              <MaterialCommunityIcons name="heart" size={16} color="#000" />
            </View>
          )}
        </View>

        <View className="p-3 justify-between flex-1">
          <View>
            <Text className="text-white font-bold text-sm leading-snug" numberOfLines={1}>
              {movie.title}
            </Text>

            <Text className="text-gray-400 text-xs mt-1">
              {movie.year || 'N/A'}
            </Text>
          </View>

          <View className="flex-row items-center justify-between mt-3 pt-2 border-t border-gray-800/60">
            {movie.genre ? (
              <View className="bg-gray-800/80 rounded px-2 py-0.5 max-w-[50%]">
                <Text className="text-gray-300 text-[10px] font-medium" numberOfLines={1}>
                  {movie.genre}
                </Text>
              </View>
            ) : (
              <View />
            )}

            <StarRating rating={movie.rating || 0} size={12} />
          </View>
          
          {movie.watch_providers && movie.watch_providers.length > 0 && (
            <View className="flex-row mt-2 pt-2 border-t border-gray-800/60 items-center">
              <Text className="text-[9px] text-gray-500 mr-1 uppercase">Watch On</Text>
              <View className="flex-row gap-1">
                {movie.watch_providers.slice(0, 3).map((provider: any) => (
                  <Image 
                    key={provider.provider_id} 
                    source={{ uri: `https://image.tmdb.org/t/p/w92${provider.logo_path}` }} 
                    style={{ width: 14, height: 14, borderRadius: 2 }} 
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

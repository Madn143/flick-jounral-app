import { View, Text, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMovies } from '@/hooks/useMovies';
import { LinearGradient } from 'expo-linear-gradient';

const staticRecommendations: { [key: string]: Array<{ title: string; year: string }> } = {
  Action: [
    { title: 'Die Hard', year: '1988' },
    { title: 'Mad Max: Fury Road', year: '2015' },
    { title: 'John Wick', year: '2014' },
  ],
  Drama: [
    { title: 'The Shawshank Redemption', year: '1994' },
    { title: 'Forrest Gump', year: '1994' },
    { title: 'The Green Mile', year: '1999' },
  ],
  Comedy: [
    { title: 'The Grand Budapest Hotel', year: '2014' },
    { title: 'Superbad', year: '2007' },
    { title: 'Knives Out', year: '2019' },
  ],
  Horror: [
    { title: 'The Shining', year: '1980' },
    { title: 'Hereditary', year: '2018' },
    { title: 'Get Out', year: '2017' },
  ],
  Sci_Fi: [
    { title: 'Inception', year: '2010' },
    { title: 'Interstellar', year: '2014' },
    { title: 'The Matrix', year: '1999' },
  ],
  Romance: [
    { title: 'The Notebook', year: '2004' },
    { title: 'Titanic', year: '1997' },
    { title: 'La La Land', year: '2016' },
  ],
};

export default function Recommendations() {
  const insets = useSafeAreaInsets();
  const { movies } = useMovies();

  // Derive top 2 genres
  const genreCounts: { [key: string]: number } = {};
  movies.forEach((movie) => {
    if (movie.genre) {
      genreCounts[movie.genre] = (genreCounts[movie.genre] || 0) + 1;
    }
  });

  const topGenres = Object.entries(genreCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([genre]) => genre);

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <ScrollView
        style={{ paddingTop: insets.top }}
        className="px-4 pb-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        <Text className="text-white text-3xl font-bold mb-6">For You</Text>

        {movies.length === 0 ? (
          <View className="flex-1 justify-center items-center py-12">
            <Text className="text-gray-400 text-center">
              Add some movies first to get personalized recommendations!
            </Text>
          </View>
        ) : topGenres.length === 0 ? (
          <Text className="text-gray-400 text-center">
            Couldn't find genre recommendations. Keep watching!
          </Text>
        ) : (
          topGenres.map((genre) => (
            <View key={genre} className="mb-8">
              <Text className="text-yellow-500 text-lg font-semibold mb-4">
                Because you watch {genre}
              </Text>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {staticRecommendations[genre.replace(/[- ]/g, '_')]?.map((movie, idx) => (
                  <View
                    key={idx}
                    className="bg-gray-900 rounded-lg p-3 mr-3 w-40"
                  >
                    <Text className="text-white font-semibold text-sm" numberOfLines={2}>
                      {movie.title}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-1">{movie.year}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ))
        )}
      </ScrollView>
    </LinearGradient>
  );
}

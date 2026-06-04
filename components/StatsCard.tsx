import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface StatsCardProps {
  icon: string;
  value: string | number;
  label: string;
  index?: number;
}

export const StatsCard = ({ icon, value, label, index = 0 }: StatsCardProps) => {
  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(index * 80).springify().damping(15)}
      className="bg-gray-900/95 border border-gray-800 rounded-2xl p-4 flex-1 items-center justify-center min-w-[100px] mx-1.5 shadow-md shadow-black/20"
    >
      <View className="bg-yellow-500/10 rounded-full p-2.5 items-center justify-center">
        <MaterialCommunityIcons name={icon as any} size={22} color="#D4AF37" />
      </View>
      <Text className="text-white text-xl font-black mt-3 tracking-tight">{value}</Text>
      <Text className="text-gray-400 text-[10px] font-semibold uppercase tracking-wider mt-1">{label}</Text>
    </Animated.View>
  );
};

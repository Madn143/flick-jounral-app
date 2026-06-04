import { View, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';

interface StarRatingProps {
  rating: number;
  onRate?: (n: number) => void;
  size?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const StarButton = ({
  star,
  rating,
  onRate,
  size,
}: {
  star: number;
  rating: number;
  onRate?: (n: number) => void;
  size: number;
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (!onRate) return;
    
    // Smooth spring scaling sequence on tap
    scale.value = withSequence(
      withSpring(1.4, { damping: 5, stiffness: 200 }),
      withSpring(1, { damping: 10, stiffness: 100 })
    );
    onRate(star);
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      disabled={!onRate}
      style={animatedStyle}
      className="p-0.5"
    >
      <MaterialCommunityIcons
        name={star <= rating ? 'star' : 'star-outline'}
        size={size}
        color={star <= rating ? '#D4AF37' : '#6b7280'}
      />
    </AnimatedPressable>
  );
};

export const StarRating = ({ rating, onRate, size = 24 }: StarRatingProps) => {
  return (
    <View className="flex-row items-center">
      {[1, 2, 3, 4, 5].map((star) => (
        <StarButton
          key={star}
          star={star}
          rating={rating}
          onRate={onRate}
          size={size}
        />
      ))}
    </View>
  );
};


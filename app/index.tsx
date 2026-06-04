import { View, Text, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useEffect } from 'react';

export default function Landing() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace('/(app)/dashboard');
    }
  }, [isAuthenticated, loading]);

  const handleSignIn = () => {
    router.push('/(auth)/sign-in');
  };

  const handleSignUp = () => {
    router.push('/(auth)/sign-up');
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <View className="flex-1 justify-center items-center px-6">
        <Image
          source={require('../assets/logo.png')}
          className="w-48 h-48 mb-6"
          resizeMode="contain"
        />
        <Text className="text-4xl font-bold text-yellow-500 text-center mb-2">
          Flick Journal
        </Text>
        <Text className="text-gray-400 text-center text-base mb-12">
          Your personal movie journal
        </Text>

        <Pressable
          onPress={handleSignIn}
          className="bg-yellow-500 rounded-lg px-8 py-3 w-full mb-4 active:opacity-75"
        >
          <Text className="text-black font-bold text-center text-base">Sign In</Text>
        </Pressable>

        <Pressable
          onPress={handleSignUp}
          className="bg-gray-800 rounded-lg px-8 py-3 w-full active:opacity-75"
        >
          <Text className="text-white font-bold text-center text-base">
            Create Account
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

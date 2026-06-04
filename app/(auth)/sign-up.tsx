import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface SignUpFormData {
  email: string;
  password: string;
  confirmPassword: string;
}

export default function SignUp() {
  const router = useRouter();
  const { signUp, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generalError, setGeneralError] = useState('');
  const { control, handleSubmit, watch, formState: { errors } } = useForm<SignUpFormData>({
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const password = watch('password');

  const onSubmit = async (data: SignUpFormData) => {
    setLoading(true);
    setGeneralError('');
    
    if (data.password !== data.confirmPassword) {
      setGeneralError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      await signUp(data.email, data.password);
      router.replace('/(app)/dashboard');
    } catch (error: any) {
      const code = error.code;
      let message = 'Sign up failed. Please try again.';
      
      if (code === 'auth/email-already-in-use') {
        message = 'An account with this email already exists';
      } else if (code === 'auth/weak-password') {
        message = 'Password is too weak';
      } else if (code === 'auth/invalid-email') {
        message = 'Invalid email address';
      }
      
      setGeneralError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setGeneralError('');
    try {
      await signInWithGoogle();
      router.replace('/(app)/dashboard');
    } catch (error: any) {
      setGeneralError(error.message || 'Google Sign-In failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="flex-1 justify-center px-6 py-12">
            <Text className="text-4xl font-bold text-yellow-500 mb-8 text-center">
              Create Account
            </Text>

            {generalError && (
              <View className="bg-red-900 rounded-lg p-3 mb-4">
                <Text className="text-red-100 text-center">{generalError}</Text>
              </View>
            )}

            <View className="mb-4">
              <Text className="text-white font-semibold mb-2">Email</Text>
              <Controller
                control={control}
                name="email"
                rules={{
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Invalid email format',
                  },
                }}
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="your@email.com"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-900 text-white rounded-lg p-3 border border-gray-700"
                    keyboardType="email-address"
                    editable={!loading}
                  />
                )}
              />
              {errors.email && (
                <Text className="text-red-400 text-sm mt-1">{errors.email.message}</Text>
              )}
            </View>

            <View className="mb-4">
              <Text className="text-white font-semibold mb-2">Password</Text>
              <Controller
                control={control}
                name="password"
                rules={{
                  required: 'Password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                }}
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="••••••••"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-900 text-white rounded-lg p-3 border border-gray-700"
                    secureTextEntry
                    editable={!loading}
                  />
                )}
              />
              {errors.password && (
                <Text className="text-red-400 text-sm mt-1">{errors.password.message}</Text>
              )}
            </View>

            <View className="mb-6">
              <Text className="text-white font-semibold mb-2">Confirm Password</Text>
              <Controller
                control={control}
                name="confirmPassword"
                rules={{
                  required: 'Please confirm your password',
                  validate: (value) => value === password || 'Passwords do not match',
                }}
                render={({ field: { value, onChange } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    placeholder="••••••••"
                    placeholderTextColor="#9CA3AF"
                    className="bg-gray-900 text-white rounded-lg p-3 border border-gray-700"
                    secureTextEntry
                    editable={!loading}
                  />
                )}
              />
              {errors.confirmPassword && (
                <Text className="text-red-400 text-sm mt-1">{errors.confirmPassword.message}</Text>
              )}
            </View>

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={loading}
              className={`rounded-lg py-3 mb-4 active:opacity-75 ${loading ? 'bg-gray-600' : 'bg-yellow-500'}`}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text className="text-black font-bold text-center text-base">Create Account</Text>
              )}
            </Pressable>

            <View className="flex-row items-center my-4">
              <View className="flex-1 h-px bg-gray-800" />
              <Text className="text-gray-500 px-3 text-sm">or</Text>
              <View className="flex-1 h-px bg-gray-800" />
            </View>

            <Pressable
              onPress={handleGoogleSignIn}
              disabled={loading}
              className="bg-gray-900 border border-gray-700 rounded-lg py-3 flex-row justify-center items-center mb-2 active:opacity-75"
            >
              <MaterialCommunityIcons
                name="google"
                size={18}
                color="#EA4335"
                style={{ marginRight: 8 }}
              />
              <Text className="text-white font-bold text-center text-base">
                Continue with Google
              </Text>
            </Pressable>

            <View className="flex-row justify-center">
              <Text className="text-gray-400">Already have an account? </Text>
              <Pressable
                onPress={() => router.push('/(auth)/sign-in')}
                disabled={loading}
              >
                <Text className="text-yellow-500 font-semibold">Sign In</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

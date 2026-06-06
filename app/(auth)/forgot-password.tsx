import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { LinearGradient } from 'expo-linear-gradient';

interface ForgotPasswordFormData {
  email: string;
}

export default function ForgotPassword() {
  const router = useRouter();
  const { resetPassword } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormData>({
    defaultValues: { email: '' },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setLoading(true);
    setError('');
    try {
      await resetPassword(data.email);
      setSuccess(true);
      setTimeout(() => {
        router.push('/(auth)/sign-in');
      }, 2000);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-green-900 rounded-lg p-6 text-center">
            <Text className="text-green-100 text-center text-lg mb-2">
              Check your email!
            </Text>
            <Text className="text-green-100 text-center">
              We've sent a password reset link. Redirecting to sign in...
            </Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#000000', '#111111']} style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }}>
          <View className="flex-1 justify-center px-6 py-12">
            <Text className="text-4xl font-bold text-yellow-500 mb-4 text-center">
              Reset Password
            </Text>
            <Text className="text-gray-400 text-center mb-8">
              Enter your email to receive a password reset link
            </Text>

            {error && (
              <View className="bg-red-900 rounded-lg p-3 mb-4">
                <Text className="text-red-100 text-center">{error}</Text>
              </View>
            )}

            <View className="mb-6">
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

            <Pressable
              onPress={handleSubmit(onSubmit)}
              disabled={loading}
              className={`rounded-lg py-3 mb-4 active:opacity-75 ${loading ? 'bg-gray-600' : 'bg-yellow-500'}`}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text className="text-black font-bold text-center text-base">
                  Send Reset Link
                </Text>
              )}
            </Pressable>

            <Pressable onPress={() => router.push('/(auth)/sign-in')} disabled={loading}>
              <Text className="text-yellow-500 text-center">Back to Sign In</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

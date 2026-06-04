import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useMovies } from '@/hooks/useMovies';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, useEffect } from 'react';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/lib/firebase';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { movies } = useMovies();

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [shortBio, setShortBio] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setAvatarUrl(data.avatarUrl || null);
          setShortBio(data.shortBio || '');
          setDisplayName(data.displayName || data.username || user.displayName || '');
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handlePickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'We need camera roll permissions to upload an avatar.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled && result.assets[0].uri) {
        uploadAvatarImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const uploadAvatarImage = async (uri: string) => {
    if (!user) return;
    setSaving(true);
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const fileRef = ref(storage, `users/${user.uid}/avatar.jpg`);
      await uploadBytes(fileRef, blob);
      const downloadUrl = await getDownloadURL(fileRef);
      setAvatarUrl(downloadUrl);

      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { avatarUrl: downloadUrl });
      Alert.alert('Success', 'Avatar updated successfully!');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to upload avatar image');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (shortBio.length > 150) {
      Alert.alert('Error', 'Bio must be under 150 characters.');
      return;
    }

    setSaving(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        displayName: displayName.trim(),
        shortBio: shortBio.trim(),
      });
      Alert.alert('Success', 'Profile details updated!');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to save profile settings.');
    } finally {
      setSaving(false);
    }
  };

  const initials = displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?';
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

  if (loadingProfile) {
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
      <ScrollView
        style={{ paddingTop: insets.top }}
        className="px-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="text-white text-3xl font-bold mb-6">Profile</Text>

        {/* Avatar and Basic Info */}
        <View className="items-center mb-8">
          <Pressable onPress={handlePickImage} className="relative mb-4">
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={{ width: 96, height: 96 }}
                className="rounded-full border border-gray-800"
                contentFit="cover"
              />
            ) : (
              <View className="bg-yellow-500 rounded-full w-24 h-24 justify-center items-center border border-gray-850">
                <Text className="text-black text-4xl font-bold">{initials}</Text>
              </View>
            )}
            <View className="absolute bottom-0 right-0 bg-yellow-500 rounded-full p-2 border-2 border-black">
              <MaterialCommunityIcons name="camera" size={16} color="#000" />
            </View>
          </Pressable>

          <Text className="text-gray-400 text-sm">Member since {memberSince}</Text>
        </View>

        {/* Edit Fields */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Edit Profile</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
          {/* Display Name Input */}
          <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Display Name</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Display Name"
            placeholderTextColor="#9CA3AF"
            className="bg-black/50 text-white rounded-xl p-3 border border-gray-800 mb-4 font-medium text-sm"
            editable={!saving}
          />

          {/* Bio Input */}
          <View className="flex-row justify-between mb-2">
            <Text className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Short Bio</Text>
            <Text className={`text-[10px] ${shortBio.length > 150 ? 'text-red-500' : 'text-gray-500'}`}>
              {shortBio.length}/150
            </Text>
          </View>
          <TextInput
            value={shortBio}
            onChangeText={setShortBio}
            placeholder="Tell us about yourself..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={3}
            maxLength={150}
            className="bg-black/50 text-white rounded-xl p-3 border border-gray-800 mb-4 font-medium text-sm min-h-[80px]"
            textAlignVertical="top"
            editable={!saving}
          />

          <Pressable
            onPress={handleSaveProfile}
            disabled={saving}
            className={`rounded-xl py-3 justify-center items-center ${
              saving ? 'bg-gray-800' : 'bg-yellow-500'
            }`}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#000" />
            ) : (
              <Text className="text-black font-bold text-sm">Save Changes</Text>
            )}
          </Pressable>
        </View>

        {/* Stats */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Your Stats</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-6 mb-6">
          <View className="flex-row justify-between mb-4">
            <View>
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Movies Logged</Text>
              <Text className="text-white text-3xl font-black mt-1">{movies.length}</Text>
            </View>
            <View>
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Avg Rating</Text>
              <Text className="text-white text-3xl font-black mt-1">{avgRating}★</Text>
            </View>
          </View>

          <View className="flex-row justify-between pt-2 border-t border-gray-800/50">
            <View>
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Favorites</Text>
              <Text className="text-white text-3xl font-black mt-1">
                {movies.filter((m) => m.isFavorite).length}
              </Text>
            </View>
            <View>
              <Text className="text-gray-400 text-xs uppercase tracking-wider font-bold">Genres Tracked</Text>
              <Text className="text-white text-3xl font-black mt-1">{uniqueGenres}</Text>
            </View>
          </View>
        </View>

        {/* Account Details */}
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
          <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Account Email</Text>
          <Text className="text-white text-sm font-medium">{user?.email}</Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

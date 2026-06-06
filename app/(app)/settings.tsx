import {
  View,
  Text,
  ScrollView,
  Switch,
  Pressable,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { sha256 } from '@/lib/sha256';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const [pushNotifications, setPushNotifications] = useState(false);
  const [emailDigest, setEmailDigest] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Firestore profile states
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [username, setUsername] = useState('');
  const [currentUsername, setCurrentUsername] = useState('');
  const [visibility, setVisibility] = useState<'PRIVATE' | 'PUBLIC' | 'PROTECTED'>('PRIVATE');
  const [pin, setPin] = useState('');
  const [currentPinSet, setCurrentPinSet] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchProfile = async () => {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUsername(data.username || '');
          setCurrentUsername(data.username || '');
          setVisibility(data.visibility || 'PRIVATE');
          setCurrentPinSet(!!data.pinHash);
        }
      } catch (err) {
        console.error('Error fetching settings profile:', err);
      } finally {
        setLoadingProfile(false);
      }
    };

    fetchProfile();
  }, [user]);

  const handleSaveUsername = async () => {
    if (!user || !username.trim()) return;

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanUsername.length < 3) {
      Alert.alert('Invalid Username', 'Username must be at least 3 alphanumeric characters/underscores.');
      return;
    }

    setUpdatingProfile(true);
    try {
      if (cleanUsername !== currentUsername) {
        // Check uniqueness
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username_lowercase', '==', cleanUsername));
        const querySnap = await getDocs(q);

        if (!querySnap.empty) {
          Alert.alert('Taken', 'This username is already taken. Please try another.');
          setUpdatingProfile(false);
          return;
        }
      }

      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, {
        username: cleanUsername,
        username_lowercase: cleanUsername,
      });

      setCurrentUsername(cleanUsername);
      setUsername(cleanUsername);
      Alert.alert('Success', 'Username updated successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to update username. Please try again.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdateVisibility = async (newVisibility: 'PRIVATE' | 'PUBLIC' | 'PROTECTED') => {
    if (!user) return;

    if (newVisibility === 'PROTECTED' && !currentPinSet && pin.length !== 4) {
      setVisibility('PROTECTED');
      Alert.alert('PIN Required', 'Please set a 4-digit PIN below to enable Protected visibility.');
      return;
    }

    setUpdatingProfile(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const updates: any = { visibility: newVisibility };

      if (newVisibility === 'PROTECTED' && pin.length === 4) {
        const pinHash = sha256(pin);
        updates.pinHash = pinHash;
        setCurrentPinSet(true);
        setPin('');
      }

      await updateDoc(userDocRef, updates);
      setVisibility(newVisibility);
      Alert.alert('Success', `Visibility set to ${newVisibility}`);
    } catch (err) {
      Alert.alert('Error', 'Failed to update visibility settings.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdatePinOnly = async () => {
    if (!user || pin.length !== 4) {
      Alert.alert('Invalid PIN', 'Please enter a valid 4-digit PIN.');
      return;
    }

    setUpdatingProfile(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const pinHash = sha256(pin);
      await updateDoc(userDocRef, { pinHash });
      setCurrentPinSet(true);
      setPin('');
      Alert.alert('Success', 'PIN updated successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to update PIN.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      {
        text: 'Cancel',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Sign Out',
        onPress: async () => {
          setSigningOut(true);
          try {
            await signOut();
            router.replace('/');
          } catch (error) {
            Alert.alert('Error', 'Failed to sign out. Please try again.');
            setSigningOut(false);
          }
        },
        style: 'destructive',
      },
    ]);
  };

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
        <Text className="text-white text-3xl font-bold mb-8">Settings</Text>

        {/* Profile Details */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Profile Identity</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
          <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Username</Text>
          <View className="flex-row items-center mb-3">
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="choose_username"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              autoCorrect={false}
              className="flex-1 bg-black/50 text-white rounded-xl p-3 border border-gray-800 mr-3 font-medium text-sm"
              editable={!updatingProfile}
            />
            <Pressable
              onPress={handleSaveUsername}
              disabled={updatingProfile || username === currentUsername}
              className={`rounded-xl px-4 py-3 justify-center items-center ${
                username === currentUsername || updatingProfile ? 'bg-gray-800' : 'bg-yellow-500'
              }`}
            >
              {updatingProfile ? (
                <ActivityIndicator size="small" color="#000" />
              ) : (
                <Text
                  className={`font-bold text-sm ${
                    username === currentUsername ? 'text-gray-500' : 'text-black'
                  }`}
                >
                  Save
                </Text>
              )}
            </Pressable>
          </View>
          <Text className="text-gray-400 text-xs font-medium">
            Your public handle: <Text className="text-yellow-500 font-semibold">@{currentUsername || 'none'}</Text>
          </Text>
        </View>

        {/* Journal Privacy & Visibility Controls */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Journal Privacy</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
          <Text className="text-gray-400 text-xs mb-3 uppercase tracking-wider font-semibold">Who can see your movie logs?</Text>
          
          <View className="flex-row gap-2 mb-4">
            {(['PRIVATE', 'PROTECTED', 'PUBLIC'] as const).map((tier) => {
              const isActive = visibility === tier;
              let iconName = 'lock';
              if (tier === 'PUBLIC') iconName = 'earth';
              if (tier === 'PROTECTED') iconName = 'key-variant';

              return (
                <Pressable
                  key={tier}
                  onPress={() => handleUpdateVisibility(tier)}
                  disabled={updatingProfile}
                  className={`flex-1 rounded-xl p-3 items-center border ${
                    isActive
                      ? 'bg-yellow-500 border-yellow-500'
                      : 'bg-black/35 border-gray-800'
                  }`}
                >
                  <MaterialCommunityIcons
                    name={iconName as any}
                    size={18}
                    color={isActive ? '#000' : '#9CA3AF'}
                  />
                  <Text
                    className={`text-[10px] font-bold mt-1.5 uppercase tracking-wider ${
                      isActive ? 'text-black' : 'text-gray-400'
                    }`}
                  >
                    {tier}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Render PIN setup if PROTECTED is active or chosen */}
          {(visibility === 'PROTECTED' || currentPinSet) && (
            <View className="mt-2 pt-3 border-t border-gray-800/80">
              <Text className="text-white text-sm font-semibold mb-1">
                {currentPinSet ? 'Update 4-Digit PIN' : 'Set 4-Digit PIN'}
              </Text>
              <Text className="text-gray-400 text-xs mb-3 leading-snug">
                Protected journals require other users to enter this PIN to unlock and read.
              </Text>

              <View className="flex-row items-center">
                <TextInput
                  value={pin}
                  onChangeText={(val) => setPin(val.replace(/[^0-9]/g, '').slice(0, 4))}
                  placeholder="••••"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  secureTextEntry
                  className="bg-black/50 text-white rounded-xl p-3 border border-gray-800 w-32 mr-3 font-semibold text-center text-lg tracking-widest"
                  editable={!updatingProfile}
                />
                <Pressable
                  onPress={visibility === 'PROTECTED' ? () => handleUpdateVisibility('PROTECTED') : handleUpdatePinOnly}
                  disabled={updatingProfile || pin.length !== 4}
                  className={`rounded-xl px-5 py-3 justify-center items-center flex-1 ${
                    pin.length !== 4 || updatingProfile ? 'bg-gray-800' : 'bg-yellow-500'
                  }`}
                >
                  {updatingProfile ? (
                    <ActivityIndicator size="small" color="#000" />
                  ) : (
                    <Text
                      className={`font-bold text-sm ${
                        pin.length !== 4 ? 'text-gray-500' : 'text-black'
                      }`}
                    >
                      Update PIN
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        </View>

        {/* Notifications Section */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Preferences</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl mb-6 overflow-hidden">
          <View className="flex-row items-center justify-between p-4 border-b border-gray-800/60">
            <Text className="text-white font-medium text-sm">Push Notifications</Text>
            <Switch
              value={pushNotifications}
              onValueChange={setPushNotifications}
              trackColor={{ false: '#6b7280', true: '#D4AF37' }}
              thumbColor={pushNotifications ? '#D4AF37' : '#9CA3AF'}
            />
          </View>
          <View className="flex-row items-center justify-between p-4">
            <Text className="text-white font-medium text-sm">Email Digest</Text>
            <Switch
              value={emailDigest}
              onValueChange={setEmailDigest}
              trackColor={{ false: '#6b7280', true: '#D4AF37' }}
              thumbColor={emailDigest ? '#D4AF37' : '#9CA3AF'}
            />
          </View>
        </View>

        {/* Developer Note */}
        <Text className="text-yellow-500 font-semibold text-lg mb-3">Developer Note</Text>
        <View className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 mb-6">
          <Text className="text-gray-400 text-sm leading-relaxed mb-3">
            This app is an open-source project. We welcome developers to contribute! Whether it's fixing bugs, adding new features, or improving the design, your help is appreciated.
          </Text>
          <Pressable
            onPress={() => {
              const { Linking } = require('react-native');
              Linking.openURL('https://github.com/Madn143/flick-jounral-app');
            }}
            className="flex-row items-center justify-center bg-gray-800 rounded-xl py-3 border border-gray-700 active:opacity-75"
          >
            <MaterialCommunityIcons name="github" size={20} color="#D4AF37" />
            <Text className="text-yellow-500 font-bold ml-2">Contribute on GitHub</Text>
          </Pressable>
        </View>

        {/* Danger Zone */}
        <Text className="text-red-500 font-semibold text-lg mb-3">Account</Text>
        <Pressable
          onPress={handleSignOut}
          disabled={signingOut}
          className={`rounded-xl py-3.5 border border-red-900/30 active:opacity-70 ${
            signingOut ? 'bg-gray-800' : 'bg-red-900/25'
          }`}
        >
          <Text className="text-red-400 font-bold text-center text-sm">Sign Out Session</Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

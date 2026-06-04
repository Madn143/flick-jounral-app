import React, { useState } from 'react';
import { View, Text, Modal, Pressable, Vibration, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { sha256 } from '@/lib/sha256';

interface PinModalProps {
  visible: boolean;
  correctPinHash: string;
  onSuccess: () => void;
  onClose: () => void;
}

export const PinModal = ({ visible, correctPinHash, onSuccess, onClose }: PinModalProps) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = async (num: string) => {
    if (pin.length >= 4) return;
    setError(false);

    const newPin = pin + num;
    setPin(newPin);

    if (newPin.length === 4) {
      // Validate PIN hash
      const hash = sha256(newPin);
      if (hash === correctPinHash) {
        onSuccess();
        setPin('');
      } else {
        setError(true);
        Vibration.vibrate(200);
        // Auto-clear after feedback
        setTimeout(() => {
          setPin('');
        }, 400);
      }
    }
  };

  const handleDelete = () => {
    if (pin.length === 0) return;
    setPin(pin.slice(0, -1));
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={65} tint="dark" style={StyleSheet.absoluteFill}>
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-gray-950/85 border border-gray-800 rounded-3xl p-6 w-full max-w-sm items-center shadow-2xl">
            {/* Header */}
            <Pressable onPress={onClose} className="absolute top-4 right-4 p-2 bg-gray-900 rounded-full">
              <MaterialCommunityIcons name="close" size={20} color="#fff" />
            </Pressable>

            <View className="bg-yellow-500/10 rounded-full p-4 mb-4 mt-2">
              <MaterialCommunityIcons name="shield-key" size={32} color="#D4AF37" />
            </View>

            <Text className="text-white text-xl font-bold mb-2">Enter PIN</Text>
            <Text className="text-gray-400 text-xs text-center mb-6 leading-relaxed">
              This movie journal is protected. Please enter the 4-digit PIN to unlock.
            </Text>

            {/* PIN Indicators */}
            <View className="flex-row gap-5 mb-8">
              {[0, 1, 2, 3].map((index) => {
                const filled = pin.length > index;
                return (
                  <View
                    key={index}
                    className={`w-4.5 h-4.5 rounded-full border-2 ${
                      error
                        ? 'border-red-500 bg-red-500'
                        : filled
                        ? 'border-yellow-500 bg-yellow-500'
                        : 'border-gray-700 bg-transparent'
                    }`}
                  />
                );
              })}
            </View>

            {error && (
              <Text className="text-red-500 text-xs font-semibold mb-4 uppercase tracking-wider">
                Incorrect PIN. Try again.
              </Text>
            )}

            {/* Keypad */}
            <View className="w-full gap-3">
              {[
                ['1', '2', '3'],
                ['4', '5', '6'],
                ['7', '8', '9'],
              ].map((row, rowIndex) => (
                <View key={rowIndex} className="flex-row justify-between gap-3">
                  {row.map((digit) => (
                    <Pressable
                      key={digit}
                      onPress={() => handleKeyPress(digit)}
                      className="flex-1 bg-gray-900/60 border border-gray-800 rounded-2xl py-3.5 items-center active:bg-gray-800/80"
                    >
                      <Text className="text-white text-xl font-bold">{digit}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}

              <View className="flex-row justify-between gap-3">
                {/* Back button */}
                <Pressable
                  onPress={onClose}
                  className="flex-1 bg-gray-900/30 rounded-2xl py-3.5 items-center justify-center"
                >
                  <Text className="text-gray-400 text-sm font-semibold">Cancel</Text>
                </Pressable>

                {/* 0 button */}
                <Pressable
                  onPress={() => handleKeyPress('0')}
                  className="flex-1 bg-gray-900/60 border border-gray-800 rounded-2xl py-3.5 items-center active:bg-gray-800/80"
                >
                  <Text className="text-white text-xl font-bold">0</Text>
                </Pressable>

                {/* Backspace button */}
                <Pressable
                  onPress={handleDelete}
                  className="flex-1 bg-gray-900/30 rounded-2xl py-3.5 items-center justify-center active:bg-gray-800/60"
                >
                  <MaterialCommunityIcons name="keyboard-backspace" size={24} color="#fff" />
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
};

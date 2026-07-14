import './src/utils/registerGlobals';
import React, { useEffect, useState } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import { AudioSession } from '@livekit/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import CallScreen from './src/screens/CallScreen';

export type RootStackParamList = {
  Home: undefined;
  Call: { roomName: string; mode: 'scripted' | 'autonomous'; businessName: string; script?: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    const startAudio = async () => {
      await AudioSession.startAudioSession();
      setAudioReady(true);
    };
    startAudio();
    return () => {
      AudioSession.stopAudioSession();
    };
  }, []);

  if (!audioReady) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#0a0a0a' }}>
      <StatusBar barStyle="light-content" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Call" component={CallScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

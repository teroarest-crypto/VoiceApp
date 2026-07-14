import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ActivityIndicator, FlatList } from 'react-native';
import { LiveKitRoom, useParticipants } from '@livekit/react-native';
import { Participant, RoomEvent } from 'livekit-client';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Call'>;

// Point this at your deployed token server (see /server).
const API_BASE = 'http://localhost:3000';
// Point this at your LiveKit Cloud (or self-hosted) instance.
const LIVEKIT_URL = 'wss://YOUR_LIVEKIT_INSTANCE.livekit.cloud';

async function getToken(room: string): Promise<string> {
  const r = await fetch(`${API_BASE}/api/token?room=${room}&identity=user_${Date.now()}`);
  if (!r.ok) throw new Error('token request failed');
  return (await r.json()).token;
}

function AudioBar({ active }: { active: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4, marginTop: 12, height: 30, alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View
          key={i}
          style={{
            width: 4,
            borderRadius: 2,
            height: active ? 20 + Math.random() * 40 : 8,
            backgroundColor: active ? '#22c55e' : '#333',
          }}
        />
      ))}
    </View>
  );
}

function ParticipantCard({ p, isLocal }: { p: Participant; isLocal: boolean }) {
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => {
    const h = () => setSpeaking(p.isSpeaking);
    p.on(RoomEvent.IsSpeakingChanged, h);
    return () => {
      p.off(RoomEvent.IsSpeakingChanged, h);
    };
  }, [p]);
  return (
    <View style={cs.card}>
      <Text style={cs.name}>{isLocal ? 'You' : p.name || 'Customer'}</Text>
      <Text style={cs.status}>{speaking ? '🔊 Speaking...' : '🎤 Connected'}</Text>
      <AudioBar active={speaking} />
    </View>
  );
}

function RoomView({ onEnd }: { onEnd: () => void }) {
  const participants = useParticipants();
  const [dur, setDur] = useState(0);
  const [transcripts] = useState<string[]>([]);

  useEffect(() => {
    const i = setInterval(() => setDur((d) => d + 1), 1000);
    return () => clearInterval(i);
  }, []);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <View style={{ flex: 1, justifyContent: 'space-between', padding: 20 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: '#22c55e', fontWeight: 'bold' }}>🟢 Live</Text>
        <Text style={{ color: '#888', fontVariant: ['tabular-nums'] }}>{fmt(dur)}</Text>
      </View>

      <View style={{ gap: 12, marginVertical: 24 }}>
        <View style={cs.card}>
          <Text style={cs.name}>🤖 AI Agent</Text>
          <Text style={cs.status}>🟢 Ready</Text>
        </View>
        {participants.map((p) => (
          <ParticipantCard key={p.identity} p={p} isLocal={p.isLocal} />
        ))}
      </View>

      <View style={{ backgroundColor: '#1a1a2e', borderRadius: 12, padding: 16, minHeight: 80 }}>
        <FlatList
          data={transcripts}
          keyExtractor={(_, idx) => String(idx)}
          renderItem={({ item }) => <Text style={{ color: '#ccc', fontSize: 14, marginBottom: 4 }}>{item}</Text>}
        />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24, paddingVertical: 20 }}>
        <TouchableOpacity style={circleBtn(56, 56, 28, '#1a1a2e')}>
          <Text style={{ fontSize: 22 }}>🔇</Text>
        </TouchableOpacity>
        <TouchableOpacity style={circleBtn(56, 56, 28, '#dc2626')} onPress={onEnd}>
          <Text style={{ fontSize: 22 }}>🔴</Text>
        </TouchableOpacity>
        <TouchableOpacity style={circleBtn(56, 56, 28, '#1a1a2e')}>
          <Text style={{ fontSize: 22 }}>📊</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const circleBtn = (w: number, h: number, br: number, bg: string) => ({
  width: w,
  height: h,
  borderRadius: br,
  backgroundColor: bg,
  justifyContent: 'center' as const,
  alignItems: 'center' as const,
});

export default function CallScreen({ route, navigation }: Props) {
  const { roomName } = route.params;
  const [token, setToken] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setToken(await getToken(roomName));
      } catch (e) {
        setErr('Backend not running? Check the token server at ' + API_BASE);
      }
    })();
  }, []);

  if (err) {
    return (
      <SafeAreaView style={cs.base}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: '#ef4444', textAlign: 'center' }}>❌ {err}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!token) {
    return (
      <SafeAreaView style={cs.base}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator color="#22c55e" />
          <Text style={{ color: '#888', marginTop: 12 }}>Connecting...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={cs.base}>
      <LiveKitRoom
        serverUrl={LIVEKIT_URL}
        token={token}
        connect={true}
        audio={true}
        video={false}
        options={{ adaptiveStream: true, dynacast: true }}
      >
        <RoomView onEnd={() => navigation.goBack()} />
      </LiveKitRoom>
    </SafeAreaView>
  );
}

const cs = StyleSheet.create({
  base: { flex: 1, backgroundColor: '#0a0a0a' },
  card: { backgroundColor: '#1a1a2e', borderRadius: 16, padding: 16, alignItems: 'center' },
  name: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  status: { color: '#888', fontSize: 12, marginTop: 4 },
});

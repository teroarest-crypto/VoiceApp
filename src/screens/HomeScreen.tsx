import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';

type Props = { navigation: NativeStackNavigationProp<RootStackParamList, 'Home'> };

export default function HomeScreen({ navigation }: Props) {
  const [mode, setMode] = useState<'scripted' | 'autonomous'>('scripted');
  const [script, setScript] = useState('');
  const [businessName, setBusinessName] = useState('');

  return (
    <View style={s.container}>
      <Text style={s.title}>📞 Business Voice AI</Text>

      <View style={s.row}>
        <TouchableOpacity
          style={[s.modeBtn, mode === 'scripted' && s.modeActive]}
          onPress={() => setMode('scripted')}
        >
          <Text style={s.modeText}>📝 Scripted</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.modeBtn, mode === 'autonomous' && s.modeActive]}
          onPress={() => setMode('autonomous')}
        >
          <Text style={s.modeText}>🤖 Autonomous</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={s.input}
        placeholder="Business Name"
        placeholderTextColor="#666"
        value={businessName}
        onChangeText={setBusinessName}
      />

      {mode === 'scripted' ? (
        <TextInput
          style={[s.input, s.scriptInput]}
          placeholder="Write what the AI should say..."
          placeholderTextColor="#666"
          value={script}
          onChangeText={setScript}
          multiline
          numberOfLines={6}
        />
      ) : (
        <Text style={s.hint}>AI will handle the conversation automatically</Text>
      )}

      <TouchableOpacity
        style={[s.callBtn, !businessName && s.disabled]}
        disabled={!businessName}
        onPress={() =>
          navigation.navigate('Call', {
            roomName: `call-${Date.now()}`,
            mode,
            businessName,
            script,
          })
        }
      >
        <Text style={s.callBtnText}>▶ Start Call</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#0a0a0a', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 32 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 20, justifyContent: 'center' },
  modeBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, backgroundColor: '#1a1a2e' },
  modeActive: { backgroundColor: '#4f46e5' },
  modeText: { color: '#fff', fontWeight: '600' },
  input: { backgroundColor: '#1a1a2e', color: '#fff', padding: 16, borderRadius: 12, marginBottom: 12, fontSize: 16 },
  scriptInput: { minHeight: 120, textAlignVertical: 'top' },
  hint: { color: '#666', fontSize: 13, marginBottom: 20, textAlign: 'center' },
  callBtn: { backgroundColor: '#22c55e', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  disabled: { opacity: 0.4 },
  callBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});

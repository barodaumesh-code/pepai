import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRef, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import {
  sendChatMessage,
  ChatMessage,
  checkAndIncrementChatUsage,
  FREE_MONTHLY_MESSAGE_LIMIT,
} from '../../../src/services/chat';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { buildUserContext } from '../../../src/services/chatContext';
import { useEntitlementStore } from '../../../src/services/purchases';
import { router } from 'expo-router';

export default function Chat() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const { isPro } = useEntitlementStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hi! I can answer general questions about tracking and how this app works. I can't give dosing advice — for that, please talk to a healthcare provider.",
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  async function handleSend() {
    if (!input.trim() || sending || !user) return;

    if (!isPro) {
      try {
        const { allowed } = await checkAndIncrementChatUsage(user.id);
        if (!allowed) {
          Alert.alert(
            'Monthly limit reached',
            `You've used your ${FREE_MONTHLY_MESSAGE_LIMIT} free messages this month. Upgrade for unlimited chat.`,
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'See plans', onPress: () => router.push('/paywall') },
            ]
          );
          return;
        }
      } catch {
        // fail open rather than blocking the user if the usage check itself errors
      }
    }

    const userMessage: ChatMessage = { role: 'user', content: input.trim() };
    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput('');
    setSending(true);

    try {
      const context = await buildUserContext(user.id).catch(() => undefined);
      const reply = await sendChatMessage(updated, context);
      setMessages([...updated, { role: 'assistant', content: reply }]);
    } catch {
      setMessages([
        ...updated,
        { role: 'assistant', content: "Sorry, I couldn't respond just now. Please try again." },
      ]);
    } finally {
      setSending(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <Text
        style={[
          styles.pageTitle,
          { color: theme.colors.ink, fontFamily: theme.fonts.extrabold },
        ]}
      >
        Assistant
      </Text>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 10 }}
        renderItem={({ item }) => (
          <View
            style={[
              styles.bubble,
              item.role === 'user'
                ? [styles.bubbleUser, { backgroundColor: theme.colors.ink }]
                : [styles.bubbleAssistant, theme.shadow],
            ]}
          >
            <Text
              style={{
                color: item.role === 'user' ? '#fff' : theme.colors.ink,
                fontSize: 12,
                fontFamily: theme.fonts.semibold,
                lineHeight: 18,
              }}
            >
              {item.content}
            </Text>
          </View>
        )}
      />

      <View style={styles.inputWrap}>
        <View style={[styles.micPill, theme.shadow]}>
          <TextInput
            placeholder="Ask a question..."
            placeholderTextColor={theme.colors.textMuted}
            value={input}
            onChangeText={setInput}
            style={[styles.input, { color: theme.colors.ink, fontFamily: theme.fonts.semibold }]}
            multiline
          />
          <Pressable
            onPress={handleSend}
            disabled={sending}
            style={[styles.micBtn, { backgroundColor: theme.colors.ink }]}
          >
            <Feather name={sending ? 'more-horizontal' : 'arrow-up'} size={14} color="#fff" />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pageTitle: { fontSize: 19, paddingHorizontal: 20, paddingTop: 16 },
  bubble: { maxWidth: '80%', paddingVertical: 11, paddingHorizontal: 14, borderRadius: 18 },
  bubbleAssistant: { alignSelf: 'flex-start', backgroundColor: '#fff' },
  bubbleUser: { alignSelf: 'flex-end' },
  inputWrap: { paddingHorizontal: 16, paddingBottom: 100, paddingTop: 6 },
  micPill: {
    backgroundColor: '#fff',
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 18,
    paddingRight: 6,
    paddingVertical: 6,
    gap: 8,
  },
  input: { flex: 1, fontSize: 12.5, maxHeight: 90, paddingVertical: 8 },
  micBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

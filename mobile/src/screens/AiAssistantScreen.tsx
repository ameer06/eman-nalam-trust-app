import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { generateSimulatedAssistantReply } from '../services/aiAssistantService';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';

interface ChatMessage {
  id: string;
  sender: 'USER' | 'ASSISTANT';
  text: string;
  isRefusal?: boolean;
}

const SAMPLE_QUESTIONS_EN = [
  'How many active members do we have?',
  'How much donation was collected this month?',
  'How many welfare applications are pending?',
  'Which subscriptions are overdue?',
  'What events are coming up?',
  'Approve pending welfare application #104',
];

const SAMPLE_QUESTIONS_TA = [
  'தற்போது எத்தனை செயலில் உள்ள உறுப்பினர்கள் உள்ளனர்?',
  'இந்த மாதம் எவ்வளவு நன்கொடை திரட்டப்பட்டது?',
  'எத்தனை நலத்திட்ட விண்ணப்பங்கள் நிலுவையில் உள்ளன?',
  'எந்த சந்தாக்கள் காலாவதியாகியுள்ளன?',
  'வரவிருக்கும் நிகழ்வுகள் என்ன?',
  'நிலுவை நலத்திட்ட விண்ணப்பத்திற்கு ஒப்புதல் அளி',
];

export const AiAssistantScreen: React.FC = () => {
  const { t } = useTranslation();
  const { language } = useApp();
  const {
    members,
    subscriptions,
    funds,
    donations,
    welfareApplications,
    events,
  } = useTrustData();

  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'ASSISTANT',
      text: t('assistant.greeting'),
    },
  ]);

  const suggested =
    language === 'ta' ? SAMPLE_QUESTIONS_TA : SAMPLE_QUESTIONS_EN;

  const handleAsk = (questionText?: string) => {
    const query = (questionText ?? inputText).trim();
    if (!query) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'USER',
      text: query,
    };

    const reply = generateSimulatedAssistantReply(
      query,
      {
        members,
        subscriptions,
        funds,
        donations,
        welfareApplications,
        events,
      },
      language
    );

    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'ASSISTANT',
      text: reply.text,
      isRefusal: reply.isRefusal,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (!questionText) {
      setInputText('');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Prominent Simulated AI Disclaimer */}
        <View style={styles.simBanner}>
          <Ionicons name="information-circle" size={20} color={Colors.gold600} />
          <View style={styles.simTextWrap}>
            <Text style={styles.simTitle}>{t('assistant.simBannerTitle')}</Text>
            <Text style={styles.simDesc}>{t('assistant.simBannerDesc')}</Text>
          </View>
        </View>

        {/* Suggested Prompt Chips */}
        <Text style={styles.sectionLabel}>{t('assistant.promptsTitle')}</Text>
        <View style={styles.chipsWrap}>
          {suggested.map((q) => (
            <Pressable
              key={q}
              onPress={() => handleAsk(q)}
              style={({ pressed }) => [styles.promptChip, pressed && styles.pressed]}
            >
              <Ionicons name="sparkles-outline" size={13} color={Colors.emerald800} />
              <Text style={styles.promptChipText}>{q}</Text>
            </Pressable>
          ))}
        </View>

        {/* Conversation Feed */}
        <View style={styles.chatList}>
          {messages.map((msg) => {
            const isUser = msg.sender === 'USER';
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  isUser
                    ? styles.userBubble
                    : msg.isRefusal
                    ? styles.refusalBubble
                    : styles.botBubble,
                ]}
              >
                {!isUser ? (
                  <View style={styles.botBadgeRow}>
                    <Ionicons
                      name={msg.isRefusal ? 'shield-outline' : 'hardware-chip-outline'}
                      size={13}
                      color={msg.isRefusal ? Colors.danger : Colors.gold600}
                    />
                    <Text
                      style={[
                        styles.botBadgeText,
                        msg.isRefusal && { color: Colors.danger },
                      ]}
                    >
                      {msg.isRefusal
                        ? t('assistant.guardrailTag')
                        : t('assistant.simulatedTag')}
                    </Text>
                  </View>
                ) : null}
                <Text
                  style={[
                    styles.bubbleText,
                    isUser && { color: Colors.white },
                    msg.isRefusal && { color: Colors.danger },
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.inputBar}>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder={t('assistant.inputPlaceholder')}
          placeholderTextColor={Colors.slate500}
          style={styles.input}
          onSubmitEditing={() => handleAsk()}
        />
        <Pressable
          onPress={() => handleAsk()}
          style={({ pressed }) => [styles.sendBtn, pressed && styles.pressed]}
        >
          <Ionicons name="send" size={18} color={Colors.white} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  scroll: { flex: 1 },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxl },
  simBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.gold100,
    borderWidth: 1,
    borderColor: Colors.gold500,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  simTextWrap: { flex: 1 },
  simTitle: { ...Typography.caption, color: Colors.emerald900, fontWeight: '700' },
  simDesc: { ...Typography.micro, color: Colors.slate700, marginTop: 2 },
  sectionLabel: {
    ...Typography.micro,
    color: Colors.slate500,
    textTransform: 'uppercase',
    marginBottom: Spacing.sm,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs + 2, marginBottom: Spacing.lg },
  promptChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.emerald100,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 3,
    borderRadius: Radius.pill,
    ...Shadows.card,
  },
  promptChipText: { ...Typography.caption, color: Colors.emerald800 },
  chatList: { gap: Spacing.md },
  bubble: {
    maxWidth: '88%',
    borderRadius: Radius.lg,
    padding: Spacing.md + 2,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.emerald700,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.gold200,
    ...Shadows.card,
  },
  refusalBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.dangerBg,
    borderWidth: 1,
    borderColor: '#F5D0CD',
  },
  botBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  botBadgeText: { ...Typography.micro, color: Colors.gold600 },
  bubbleText: { ...Typography.body, color: Colors.slate900 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.slate200,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.ivory,
    borderWidth: 1,
    borderColor: Colors.slate200,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    ...Typography.body,
    color: Colors.slate900,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.88 },
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';
import { Colors, Radius, Shadows, Spacing, Typography } from '../constants/theme';
import { useResponsive } from '../constants/responsive';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { StatePreviewBar } from '../components/StatePreviewBar';
import { StateViewContainer } from '../components/StateViews';
import { useApp } from '../store/AppContext';
import { useTrustData } from '../store/TrustDataContext';
import { DataViewState } from '../types/domain';
import type { RootStackParamList } from '../navigation/types';

export const DigitalIdScreen: React.FC = () => {
  const { t } = useTranslation();
  const { user, language } = useApp();
  const { members, fetchDigitalCard } = useTrustData();
  const { horizontalPad } = useResponsive();
  const route = useRoute<RouteProp<RootStackParamList, 'DigitalId'>>();

  const [viewState, setViewState] = useState<DataViewState>('ready');
  const [showBack, setShowBack] = useState(false);
  const [copiedBanner, setCopiedBanner] = useState(false);
  const [liveQrPayload, setLiveQrPayload] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | undefined>(
    route.params?.memberId
  );

  useEffect(() => {
    if (route.params?.memberId) {
      setSelectedMemberId(route.params.memberId);
      setShowBack(false);
    }
  }, [route.params?.memberId]);

  const memberRecord = useMemo(() => {
    if (selectedMemberId) {
      const byId = members.find((m) => m.id === selectedMemberId);
      if (byId) return byId;
    }
    if (!user) return members[0];
    return (
      members.find((m) => m.membershipCode === user.membershipCode) ?? {
        id: user.id,
        membershipCode: user.membershipCode,
        fullName: user.fullName,
        fullNameTa: user.fullNameTa,
        role: user.role,
        tier: 'REGULAR' as const,
        status: user.verified ? ('VERIFIED' as const) : ('PENDING' as const),
        city: user.city,
        cityTa: user.cityTa,
        phone: user.phone,
        email: user.email,
        joinedDate: user.joinedDate,
        validUntil: '2027-12-31',
        bloodGroup: 'O+',
        subscriptionStanding: 'CURRENT' as const,
        qrToken: `EM-QR-${user.membershipCode}-2026`,
      }
    );
  }, [selectedMemberId, user, members]);

  const initials = memberRecord.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const verificationHash =
    liveQrPayload ??
    memberRecord.qrToken ??
    `EM-VRF-${memberRecord.membershipCode}-2026`;

  useEffect(() => {
    let active = true;
    setLiveQrPayload(null);
    void fetchDigitalCard(memberRecord.id).then((card) => {
      if (active && card?.qrPayload) {
        setLiveQrPayload(card.qrPayload);
      }
    });
    return () => {
      active = false;
    };
  }, [memberRecord.id, fetchDigitalCard]);

  const statusMeta =
    memberRecord.status === 'VERIFIED'
      ? { label: t('common.verified'), bg: Colors.gold200, color: Colors.emerald900, icon: 'checkmark-circle' as const }
      : memberRecord.status === 'REJECTED'
      ? { label: t('members.rejected'), bg: Colors.dangerBg, color: Colors.danger, icon: 'close-circle' as const }
      : { label: t('common.pending'), bg: Colors.warningBg, color: Colors.warning, icon: 'time' as const };

  const handleCopy = () => {
    setCopiedBanner(true);
    setTimeout(() => setCopiedBanner(false), 3000);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { padding: horizontalPad, paddingBottom: Spacing.xxxl }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.screenTitle}>{t('digitalId.title')}</Text>
      <Text style={styles.screenSubtitle}>{t('digitalId.subtitle')}</Text>

      {user?.role === 'ADMIN' ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.memberPickerRow}
        >
          {members.map((m) => {
            const active = memberRecord.id === m.id;
            return (
              <Pressable
                key={m.id}
                onPress={() => {
                  setSelectedMemberId(m.id);
                  setShowBack(false);
                }}
                style={[styles.pickerPill, active && styles.pickerPillActive]}
              >
                <Text
                  style={[
                    styles.pickerText,
                    active && styles.pickerTextActive,
                  ]}
                >
                  {m.membershipCode}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <StatePreviewBar value={viewState} onChange={setViewState} />

      <StateViewContainer
        state={viewState}
        onRetry={() => setViewState('ready')}
      >
        <View style={styles.idCard}>
          <View style={styles.archBg} pointerEvents="none">
            <Svg width={180} height={180} viewBox="0 0 180 180">
              <Path
                d="M30 180 V80 C30 35 90 12 90 12 C90 12 150 35 150 80 V180"
                stroke="rgba(239, 224, 185, 0.16)"
                strokeWidth={2}
                fill="none"
              />
            </Svg>
          </View>

          <View style={styles.cardHeader}>
            <View style={{ flex: 1, minWidth: 160 }}>
              <Text style={styles.trustTitle}>{t('digitalId.cardTitle')}</Text>
              <Text style={styles.brandSub}>
                {t('brand.name')} • {t('brand.tamilName')}
              </Text>
            </View>
            <View style={[styles.verifiedBadge, { backgroundColor: statusMeta.bg }]}>
              <Ionicons name={statusMeta.icon} size={14} color={statusMeta.color} />
              <Text style={[styles.verifiedText, { color: statusMeta.color }]}>
                {statusMeta.label}
              </Text>
            </View>
          </View>

          {!showBack ? (
            <>
              <View style={styles.identityRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={styles.identityInfo}>
                  <Text style={styles.memberName}>
                    {language === 'ta'
                      ? memberRecord.fullNameTa
                      : memberRecord.fullName}
                  </Text>
                  <Text style={styles.memberRole}>
                    {t(`roles.${memberRecord.role}`)}
                  </Text>
                  <View style={styles.codePill}>
                    <Text style={styles.codePillText}>
                      {memberRecord.membershipCode}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>{t('digitalId.chapter')}</Text>
                  <Text style={styles.metaValue}>
                    {language === 'ta' ? memberRecord.cityTa : memberRecord.city}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>{t('digitalId.tier')}</Text>
                  <Text style={styles.metaValue}>
                    {t(`digitalId.tier_${memberRecord.tier}`)}
                  </Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>{t('digitalId.validThru')}</Text>
                  <Text style={styles.metaValue}>{memberRecord.validUntil}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>{t('digitalId.bloodGroup')}</Text>
                  <Text style={styles.metaValue}>{memberRecord.bloodGroup}</Text>
                </View>
              </View>

              <View style={styles.qrSection}>
                <QrCodeSvg
                  value={`EMAN-NALAM|${memberRecord.membershipCode}|${verificationHash}|${memberRecord.status}`}
                />
                <Text style={styles.scanHint}>{t('digitalId.scanHint')}</Text>
                <Text style={styles.protoTag}>{t('digitalId.prototypePass')}</Text>
              </View>
            </>
          ) : (
            <View style={styles.backPanel}>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>{t('digitalId.memberNo')}</Text>
                <Text style={styles.backValue}>{memberRecord.membershipCode}</Text>
              </View>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>{t('digitalId.verifyToken')}</Text>
                <Text style={styles.backValue}>{verificationHash}</Text>
              </View>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>{t('profile.joined')}</Text>
                <Text style={styles.backValue}>{memberRecord.joinedDate}</Text>
              </View>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>{t('digitalId.issuedBy')}</Text>
                <Text style={styles.backValue}>{t('digitalId.issuedByValue')}</Text>
              </View>
              <View style={styles.backRow}>
                <Text style={styles.backLabel}>{t('members.phoneLabel')}</Text>
                <Text style={styles.backValue}>{memberRecord.phone}</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => setShowBack((prev) => !prev)}
            style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          >
            <Ionicons name="sync-outline" size={18} color={Colors.emerald800} />
            <Text style={styles.actionText}>
              {showBack ? t('digitalId.flipToFront') : t('digitalId.flipToBack')}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleCopy}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.goldBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="copy-outline" size={18} color={Colors.gold600} />
            <Text style={[styles.actionText, styles.goldBtnText]}>
              {t('digitalId.copyCode')}
            </Text>
          </Pressable>
        </View>

        {copiedBanner ? (
          <View style={styles.copiedNotice}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={styles.copiedText}>
              {t('digitalId.copiedMsg', { code: memberRecord.membershipCode })}
            </Text>
          </View>
        ) : null}
      </StateViewContainer>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.ivory },
  content: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  screenTitle: { ...Typography.screenTitle, color: Colors.slate900 },
  screenSubtitle: {
    ...Typography.body,
    color: Colors.slate500,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  memberPickerRow: { gap: Spacing.xs + 2, paddingBottom: Spacing.md },
  pickerPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.slate200,
  },
  pickerPillActive: {
    backgroundColor: Colors.emerald700,
    borderColor: Colors.emerald700,
  },
  pickerText: { ...Typography.micro, color: Colors.slate700 },
  pickerTextActive: { color: Colors.white },
  idCard: {
    backgroundColor: Colors.emerald800,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.gold500,
    overflow: 'hidden',
    ...Shadows.elevated,
  },
  archBg: { position: 'absolute', right: -20, top: -10 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  trustTitle: { ...Typography.micro, color: Colors.gold200, letterSpacing: 1 },
  brandSub: { ...Typography.cardTitle, color: Colors.white, marginTop: 2 },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },
  verifiedText: { ...Typography.micro },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.pill,
    backgroundColor: Colors.emerald600,
    borderWidth: 2,
    borderColor: Colors.gold500,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.screenTitle, color: Colors.white },
  identityInfo: { flex: 1 },
  memberName: { ...Typography.screenTitle, color: Colors.white },
  memberRole: { ...Typography.caption, color: Colors.gold200, marginTop: 2 },
  codePill: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: Spacing.md,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  codePillText: { ...Typography.caption, color: Colors.white, fontWeight: '700' },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: 'rgba(7, 59, 43, 0.55)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  metaItem: { width: '46%' },
  metaLabel: { ...Typography.micro, color: Colors.gold200 },
  metaValue: { ...Typography.body, color: Colors.white, fontWeight: '600', marginTop: 2 },
  qrSection: { alignItems: 'center', paddingTop: Spacing.sm },
  scanHint: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  protoTag: { ...Typography.micro, color: Colors.gold200, marginTop: Spacing.xs },
  backPanel: {
    backgroundColor: 'rgba(7, 59, 43, 0.65)',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginVertical: Spacing.sm,
  },
  backRow: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(239, 224, 185, 0.16)',
    paddingBottom: Spacing.sm,
  },
  backLabel: { ...Typography.micro, color: Colors.gold200 },
  backValue: { ...Typography.body, color: Colors.white, fontWeight: '600', marginTop: 2 },
  actionsRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.lg },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md + 2,
    borderWidth: 1.5,
    borderColor: Colors.emerald700,
    ...Shadows.card,
  },
  goldBtn: { borderColor: Colors.gold500, backgroundColor: Colors.gold100 },
  actionText: { ...Typography.caption, color: Colors.emerald800, fontWeight: '700' },
  goldBtnText: { color: Colors.gold600 },
  copiedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  copiedText: { ...Typography.caption, color: Colors.success, flex: 1 },
  pressed: { opacity: 0.88 },
});

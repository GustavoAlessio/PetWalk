import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import LevelBadge from '../../components/common/LevelBadge';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { getLevelByKm } from '../../utils/levels';
import { LEVELS } from '../../utils/constants';
import { RankingEntry } from '../../types';

const MOCK_RANKING: RankingEntry[] = [
  {
    userId: 'user-001',
    petId: 'pet-001',
    petName: 'Apollo',
    petPhotoURL: null,
    ownerDisplayName: 'Carlos Lima',
    value: 156.3,
    rank: 1,
    level: LEVELS[2],
    badges: ['🏆', '🔥'],
  },
  {
    userId: 'user-002',
    petId: 'pet-002',
    petName: 'Bella',
    petPhotoURL: null,
    ownerDisplayName: 'Ana Torres',
    value: 134.7,
    rank: 2,
    level: LEVELS[2],
    badges: ['🌟'],
  },
  {
    userId: 'user-003',
    petId: 'pet-003',
    petName: 'Zeus',
    petPhotoURL: null,
    ownerDisplayName: 'Pedro Souza',
    value: 112.5,
    rank: 3,
    level: LEVELS[1],
    badges: [],
  },
  {
    userId: 'user-004',
    petId: 'pet-004',
    petName: 'Mia',
    petPhotoURL: null,
    ownerDisplayName: 'Lucia Fernandes',
    value: 98.2,
    rank: 4,
    level: LEVELS[0],
    badges: [],
  },
  {
    userId: 'user-005',
    petId: 'pet-005',
    petName: 'Thor',
    petPhotoURL: null,
    ownerDisplayName: 'Rafael Costa',
    value: 87.1,
    rank: 5,
    level: LEVELS[0],
    badges: [],
  },
  {
    userId: 'user-006',
    petId: 'pet-006',
    petName: 'Luna',
    petPhotoURL: null,
    ownerDisplayName: 'Gabriela Mendes',
    value: 75.4,
    rank: 6,
    level: LEVELS[0],
    badges: [],
  },
];

const TABS = [
  { key: 'km', label: 'Mais KM', unit: 'km', icon: '🗺️' },
  { key: 'points', label: 'Mais Pontos', unit: 'pts', icon: '⭐' },
  { key: 'likes', label: 'Mais Curtidos', unit: 'likes', icon: '🐾' },
] as const;

const MEDAL_COLORS = ['#FFD700', '#C0C0C0', '#CD7F32'];
const MEDAL_EMOJIS = ['🥇', '🥈', '🥉'];

export default function RankingScreen() {
  const { user, pet } = useSelector((state: RootState) => state.auth);
  const [activeTab, setActiveTab] = useState<'km' | 'points' | 'likes'>('km');

  const activeTabInfo = TABS.find((t) => t.key === activeTab)!;

  const top3 = MOCK_RANKING.slice(0, 3);
  const rest = MOCK_RANKING.slice(3);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <LinearGradient
        colors={[Colors.warning, '#FF6B35']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>🏆 Ranking Semanal</Text>
        <Text style={styles.headerSubtitle}>Os campeões desta semana</Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.tabActive]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.85}
          >
            <Text style={styles.tabEmoji}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Podium */}
      <View style={styles.podiumContainer}>
        {/* 2nd place */}
        <View style={[styles.podiumItem, styles.secondPlace]}>
          <View style={styles.podiumAvatar}>
            <Text style={styles.podiumAvatarEmoji}>🐾</Text>
          </View>
          <Text style={styles.medalEmoji}>{MEDAL_EMOJIS[1]}</Text>
          <Text style={styles.podiumPetName} numberOfLines={1}>{top3[1]?.petName}</Text>
          <Text style={styles.podiumOwner} numberOfLines={1}>{top3[1]?.ownerDisplayName}</Text>
          <View style={[styles.podiumBlock, styles.podiumBlock2]}>
            <Text style={styles.podiumValue}>
              {top3[1]?.value.toFixed(1)} {activeTabInfo.unit}
            </Text>
            <Text style={styles.podiumRankText}>#2</Text>
          </View>
        </View>

        {/* 1st place */}
        <View style={[styles.podiumItem, styles.firstPlace]}>
          <Text style={styles.crownEmoji}>👑</Text>
          <View style={[styles.podiumAvatar, styles.firstAvatar]}>
            <Text style={[styles.podiumAvatarEmoji, styles.firstAvatarEmoji]}>🐾</Text>
          </View>
          <Text style={styles.medalEmoji}>{MEDAL_EMOJIS[0]}</Text>
          <Text style={[styles.podiumPetName, styles.firstPetName]} numberOfLines={1}>
            {top3[0]?.petName}
          </Text>
          <Text style={styles.podiumOwner} numberOfLines={1}>{top3[0]?.ownerDisplayName}</Text>
          <View style={[styles.podiumBlock, styles.podiumBlock1]}>
            <Text style={[styles.podiumValue, styles.firstValue]}>
              {top3[0]?.value.toFixed(1)} {activeTabInfo.unit}
            </Text>
            <Text style={styles.podiumRankText}>#1</Text>
          </View>
        </View>

        {/* 3rd place */}
        <View style={[styles.podiumItem, styles.thirdPlace]}>
          <View style={styles.podiumAvatar}>
            <Text style={styles.podiumAvatarEmoji}>🐾</Text>
          </View>
          <Text style={styles.medalEmoji}>{MEDAL_EMOJIS[2]}</Text>
          <Text style={styles.podiumPetName} numberOfLines={1}>{top3[2]?.petName}</Text>
          <Text style={styles.podiumOwner} numberOfLines={1}>{top3[2]?.ownerDisplayName}</Text>
          <View style={[styles.podiumBlock, styles.podiumBlock3]}>
            <Text style={styles.podiumValue}>
              {top3[2]?.value.toFixed(1)} {activeTabInfo.unit}
            </Text>
            <Text style={styles.podiumRankText}>#3</Text>
          </View>
        </View>
      </View>

      {/* Rest of ranking */}
      <View style={styles.listSection}>
        {rest.map((entry) => (
          <View key={entry.userId} style={styles.rankItem}>
            <Text style={styles.rankNumber}>#{entry.rank}</Text>
            <View style={styles.rankAvatar}>
              {entry.petPhotoURL ? (
                <Image source={{ uri: entry.petPhotoURL }} style={styles.rankAvatarImage} />
              ) : (
                <View style={styles.rankAvatarPlaceholder}>
                  <Text style={styles.rankAvatarEmoji}>🐾</Text>
                </View>
              )}
            </View>
            <View style={styles.rankInfo}>
              <View style={styles.rankNameRow}>
                <Text style={styles.rankPetName}>{entry.petName}</Text>
                {entry.badges.length > 0 && (
                  <Text style={styles.rankBadges}>{entry.badges.join(' ')}</Text>
                )}
              </View>
              <Text style={styles.rankOwner}>{entry.ownerDisplayName}</Text>
              <LevelBadge level={entry.level} size="small" style={styles.rankLevel} />
            </View>
            <Text style={styles.rankValue}>
              {entry.value.toFixed(1)}{'\n'}
              <Text style={styles.rankUnit}>{activeTabInfo.unit}</Text>
            </Text>
          </View>
        ))}
      </View>

      {/* User Badges Section */}
      <View style={styles.badgesSection}>
        <Text style={styles.badgesSectionTitle}>Badges Especiais 🎖️</Text>
        <View style={styles.badgesList}>
          {[
            { emoji: '📸', name: 'Pet Influencer', desc: 'Top curtidas' },
            { emoji: '🗺️', name: 'Explorador Popular', desc: 'Top seguidores' },
            { emoji: '⏰', name: 'Rotina de Ouro', desc: 'Melhor sequência' },
          ].map((badge) => (
            <View key={badge.name} style={styles.badgeCard}>
              <Text style={styles.badgeEmoji}>{badge.emoji}</Text>
              <Text style={styles.badgeName}>{badge.name}</Text>
              <Text style={styles.badgeDesc}>{badge.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 20,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.extrabold,
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: Spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  tabActive: { backgroundColor: `${Colors.warning}20` },
  tabEmoji: { fontSize: 14 },
  tabLabel: { fontSize: Typography.sizes.xs, color: Colors.text.secondary, fontWeight: Typography.weights.medium },
  tabLabelActive: { color: Colors.warning, fontWeight: Typography.weights.bold },
  podiumContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Shadows.md,
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  podiumItem: { alignItems: 'center', flex: 1 },
  firstPlace: { marginBottom: 0 },
  secondPlace: { marginBottom: 20 },
  thirdPlace: { marginBottom: 30 },
  crownEmoji: { fontSize: 24 },
  podiumAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.border,
  },
  firstAvatar: { width: 64, height: 64, borderRadius: 32, borderColor: '#FFD700' },
  podiumAvatarEmoji: { fontSize: 26 },
  firstAvatarEmoji: { fontSize: 32 },
  medalEmoji: { fontSize: 22, marginTop: 4 },
  podiumPetName: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  firstPetName: { fontSize: Typography.sizes.base },
  podiumOwner: { fontSize: Typography.sizes.xs, color: Colors.text.secondary },
  podiumBlock: {
    width: '100%',
    borderRadius: BorderRadius.md,
    padding: Spacing.xs,
    alignItems: 'center',
    marginTop: 6,
  },
  podiumBlock1: { backgroundColor: `${Colors.warning}30`, borderWidth: 1, borderColor: `${Colors.warning}50` },
  podiumBlock2: { backgroundColor: `${Colors.text.secondary}20` },
  podiumBlock3: { backgroundColor: `${Colors.warning}15` },
  podiumValue: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  firstValue: { color: Colors.warning },
  podiumRankText: { fontSize: Typography.sizes.xs, color: Colors.text.secondary },
  listSection: { paddingHorizontal: Spacing.base },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  rankNumber: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.secondary,
    width: 28,
  },
  rankAvatar: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  rankAvatarImage: { width: '100%', height: '100%' },
  rankAvatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankAvatarEmoji: { fontSize: 22 },
  rankInfo: { flex: 1 },
  rankNameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rankPetName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  rankBadges: { fontSize: 14 },
  rankOwner: { fontSize: Typography.sizes.xs, color: Colors.text.secondary },
  rankLevel: { marginTop: 2, alignSelf: 'flex-start' },
  rankValue: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
    textAlign: 'right',
  },
  rankUnit: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.regular, color: Colors.text.secondary },
  badgesSection: { padding: Spacing.base },
  badgesSectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  badgesList: { flexDirection: 'row', gap: Spacing.sm },
  badgeCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  badgeEmoji: { fontSize: 28, marginBottom: 4 },
  badgeName: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    textAlign: 'center',
  },
  badgeDesc: { fontSize: Typography.sizes.xs, color: Colors.text.secondary, textAlign: 'center' },
});

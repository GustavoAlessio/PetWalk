import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import { useGamification } from '../../hooks/useGamification';
import { useReminders } from '../../hooks/useReminders';
import LevelBadge from '../../components/common/LevelBadge';
import ProgressBar from '../../components/common/ProgressBar';
import StatsCard from '../../components/dashboard/StatsCard';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { formatDistanceKm, formatDurationShort, getTimeUntil } from '../../utils/formatters';
import { ACHIEVEMENTS } from '../../utils/constants';

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { user, pet } = useSelector((state: RootState) => state.auth);
  const { stats, currentLevel, progressToNextLevel, currentStreak, totalPoints, totalKm, isLoading, loadStats } = useGamification();
  const { walkReminders, feedingReminders } = useReminders();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const nextWalk = walkReminders.find((r) => !r.completedToday);
  const nextFeeding = feedingReminders.find((r) => !r.completedToday);

  const unlockedAchievements = (stats?.achievements || []).filter((a) => a.isUnlocked);

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight, Colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.greetingRow}>
            <View>
              <Text style={styles.greeting}>{greeting()}, {user?.displayName?.split(' ')[0]}! 👋</Text>
              <Text style={styles.subtitle}>Pronto para aventurar?</Text>
            </View>
            <TouchableOpacity style={styles.petAvatarContainer}>
              {pet?.photoURL ? (
                <Image source={{ uri: pet.photoURL }} style={styles.petAvatar} />
              ) : (
                <View style={styles.petAvatarPlaceholder}>
                  <Text style={styles.petAvatarEmoji}>🐾</Text>
                </View>
              )}
              <View style={styles.streakBadge}>
                <Text style={styles.streakText}>🔥{currentStreak}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Level Card */}
          <View style={styles.levelCard}>
            <View style={styles.levelHeader}>
              <LevelBadge level={currentLevel} size="medium" />
              <Text style={styles.levelKm}>{totalKm.toFixed(1)} km total</Text>
            </View>
            <View style={styles.progressRow}>
              <ProgressBar
                progress={progressToNextLevel}
                colors={[Colors.white, 'rgba(255,255,255,0.6)']}
                height={8}
                backgroundColor="rgba(255,255,255,0.3)"
                style={styles.progressBar}
              />
              <Text style={styles.progressLabel}>
                {Math.round(progressToNextLevel * 100)}%
              </Text>
            </View>
            {progressToNextLevel < 1 && (
              <Text style={styles.levelHint}>
                para o próximo nível
              </Text>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <StatsCard
          icon="🗺️"
          value={`${totalKm.toFixed(1)}`}
          label="Total KM"
          color={Colors.primary}
        />
        <StatsCard
          icon="⭐"
          value={`${totalPoints}`}
          label="Pontos"
          color={Colors.warning}
        />
        <StatsCard
          icon="🔥"
          value={`${currentStreak}d`}
          label="Sequência"
          color={Colors.error}
        />
      </View>

      {/* Reminder Cards */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Próximos Lembretes</Text>
        <View style={styles.remindersRow}>
          {/* Next Feeding */}
          <TouchableOpacity
            style={[styles.reminderCard, { borderLeftColor: Colors.success }]}
            onPress={() => navigation.navigate('Reminders')}
            activeOpacity={0.85}
          >
            <Text style={styles.reminderEmoji}>🍽️</Text>
            <View>
              <Text style={styles.reminderLabel}>Próxima Ração</Text>
              <Text style={styles.reminderTime}>
                {nextFeeding ? getTimeUntil(nextFeeding.time) : 'Tudo em dia! ✅'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Next Walk */}
          <TouchableOpacity
            style={[styles.reminderCard, { borderLeftColor: Colors.primary }]}
            onPress={() => navigation.navigate('Reminders')}
            activeOpacity={0.85}
          >
            <Text style={styles.reminderEmoji}>🐾</Text>
            <View>
              <Text style={styles.reminderLabel}>Próximo Passeio</Text>
              <Text style={styles.reminderTime}>
                {nextWalk ? getTimeUntil(nextWalk.time) : 'Tudo em dia! ✅'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* CTA Button */}
      <View style={styles.ctaSection}>
        <TouchableOpacity
          onPress={() => navigation.navigate('WalkStack')}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaEmoji}>🐾</Text>
            <View>
              <Text style={styles.ctaTitle}>Iniciar Caminhada</Text>
              <Text style={styles.ctaSubtitle}>Registre seus passeios e ganhe pontos!</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={Colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Weekly Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Esta Semana</Text>
        <View style={styles.weeklyCard}>
          <View style={styles.weeklyItem}>
            <Text style={styles.weeklyValue}>{stats?.weeklyKm?.toFixed(1) || '0.0'} km</Text>
            <Text style={styles.weeklyLabel}>Percorridos</Text>
          </View>
          <View style={styles.weeklyDivider} />
          <View style={styles.weeklyItem}>
            <Text style={styles.weeklyValue}>{stats?.weeklyWalks || 0}</Text>
            <Text style={styles.weeklyLabel}>Passeios</Text>
          </View>
          <View style={styles.weeklyDivider} />
          <View style={styles.weeklyItem}>
            <Text style={styles.weeklyValue}>{stats?.totalWalks || 0}</Text>
            <Text style={styles.weeklyLabel}>Total</Text>
          </View>
        </View>
      </View>

      {/* Recent Achievements */}
      {unlockedAchievements.length > 0 && (
        <View style={[styles.section, styles.lastSection]}>
          <Text style={styles.sectionTitle}>Conquistas Recentes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsScroll}>
            {unlockedAchievements.slice(0, 5).map((ach) => (
              <View key={ach.id} style={styles.achievementBadge}>
                <Text style={styles.achievementEmoji}>{ach.emoji}</Text>
                <Text style={styles.achievementName} numberOfLines={2}>{ach.name}</Text>
              </View>
            ))}
            <TouchableOpacity
              style={styles.moreAchievements}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="trophy" size={24} color={Colors.warning} />
              <Text style={styles.moreText}>Ver todas</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}

      {/* Ranking CTA */}
      <View style={[styles.section, styles.lastSection]}>
        <TouchableOpacity
          style={styles.rankingCard}
          onPress={() => navigation.navigate('FeedStack', { screen: 'Ranking' })}
          activeOpacity={0.85}
        >
          <View>
            <Text style={styles.rankingTitle}>🏆 Ver Ranking</Text>
            <Text style={styles.rankingSubtitle}>Compare seu progresso com a comunidade!</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerContent: { gap: Spacing.base },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  subtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  petAvatarContainer: { position: 'relative' },
  petAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  petAvatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  petAvatarEmoji: { fontSize: 26 },
  streakBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  streakText: { fontSize: Typography.sizes.xs, fontWeight: Typography.weights.bold },
  levelCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelKm: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: Typography.weights.medium,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  progressBar: { flex: 1 },
  progressLabel: {
    fontSize: Typography.sizes.sm,
    color: Colors.white,
    fontWeight: Typography.weights.bold,
    minWidth: 36,
    textAlign: 'right',
  },
  levelHint: {
    fontSize: Typography.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    gap: Spacing.sm,
  },
  section: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
  },
  lastSection: { paddingBottom: Spacing.xl },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  remindersRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  reminderCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderLeftWidth: 4,
    ...Shadows.sm,
  },
  reminderEmoji: { fontSize: 24 },
  reminderLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    fontWeight: Typography.weights.medium,
  },
  reminderTime: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginTop: 2,
  },
  ctaSection: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
  },
  ctaButton: {
    borderRadius: 20,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.primary,
  },
  ctaEmoji: { fontSize: 36 },
  ctaTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  ctaSubtitle: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  weeklyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    ...Shadows.sm,
  },
  weeklyItem: { flex: 1, alignItems: 'center' },
  weeklyValue: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  weeklyLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  weeklyDivider: { width: 1, backgroundColor: Colors.divider },
  achievementsScroll: { marginHorizontal: -Spacing.base, paddingHorizontal: Spacing.base },
  achievementBadge: {
    width: 80,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    marginRight: Spacing.sm,
    ...Shadows.sm,
  },
  achievementEmoji: { fontSize: 28, marginBottom: 4 },
  achievementName: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 14,
  },
  moreAchievements: {
    width: 80,
    backgroundColor: `${Colors.warning}15`,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
  },
  moreText: {
    fontSize: Typography.sizes.xs,
    color: Colors.warning,
    fontWeight: Typography.weights.semibold,
  },
  rankingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    ...Shadows.sm,
  },
  rankingTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  rankingSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
});

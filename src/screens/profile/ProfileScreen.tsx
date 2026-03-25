import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute } from '@react-navigation/native';
import { RootState } from '../../store';
import { logout } from '../../store/authSlice';
import { signOut } from '../../services/authService';
import { getMockStats } from '../../services/gamificationService';
import { getMockPosts } from '../../services/feedService';
import LevelBadge from '../../components/common/LevelBadge';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { getLevelByKm } from '../../utils/levels';
import { UserStats, Post } from '../../types';

const { width } = Dimensions.get('window');
const GRID_ITEM_SIZE = (width - Spacing.base * 2 - Spacing.sm * 2) / 3;

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { user, pet } = useSelector((state: RootState) => state.auth);

  const isOwnProfile = !route.params?.userId || route.params?.userId === user?.id;

  const [stats, setStats] = useState<UserStats | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    if (user) {
      const mockStats = getMockStats(user.id);
      setStats(mockStats);
      const mockPosts = getMockPosts();
      setPosts(mockPosts.filter((p) => p.ownerId !== 'user-001'));
    }
    setIsLoading(false);
  };

  const handleLogout = async () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          dispatch(logout());
        },
      },
    ]);
  };

  const level = getLevelByKm(pet?.totalKm || 0);
  const unlockedAchievements = (stats?.achievements || []).filter((a) => a.isUnlocked);

  const renderPostItem = ({ item }: { item: Post }) => (
    <TouchableOpacity style={styles.gridItem} activeOpacity={0.85}>
      {item.mediaURL ? (
        <Image source={{ uri: item.mediaURL }} style={styles.gridItemImage} />
      ) : (
        <View style={[styles.gridItemPlaceholder, { backgroundColor: `${Colors.primary}15` }]}>
          <Text style={styles.gridItemEmoji}>
            {item.postType === 'walk' ? '🐾' :
             item.postType === 'feeding' ? '🍽️' :
             item.postType === 'achievement' ? '🏆' : '📸'}
          </Text>
        </View>
      )}
      <View style={styles.gridItemOverlay}>
        <Ionicons name="heart" size={12} color={Colors.white} />
        <Text style={styles.gridItemLikes}>{item.likes.length}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Cover + Avatar */}
      <View style={styles.coverContainer}>
        <LinearGradient
          colors={[Colors.primary, Colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cover}
        />
        <View style={styles.avatarContainer}>
          {pet?.photoURL ? (
            <Image source={{ uri: pet.photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarEmoji}>🐾</Text>
            </View>
          )}
          {isOwnProfile && (
            <TouchableOpacity style={styles.editAvatarButton}>
              <Ionicons name="camera" size={14} color={Colors.white} />
            </TouchableOpacity>
          )}
        </View>

        {isOwnProfile && (
          <TouchableOpacity style={styles.settingsButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color={Colors.white} />
          </TouchableOpacity>
        )}
      </View>

      {/* Pet Info */}
      <View style={styles.petInfo}>
        <Text style={styles.petName}>{pet?.name || 'Seu Pet'}</Text>
        <View style={styles.petMeta}>
          <Text style={styles.petBreed}>{pet?.breed}</Text>
          {pet?.age && (
            <Text style={styles.petAge}> • {pet.age} {pet.age === 1 ? 'ano' : 'anos'}</Text>
          )}
          {pet?.weight && <Text style={styles.petWeight}> • {pet.weight}kg</Text>}
        </View>
        <Text style={styles.ownerName}>{user?.displayName}</Text>

        <LevelBadge level={level} size="medium" style={styles.levelBadge} />

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{posts.length}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.followers?.length || 0}</Text>
            <Text style={styles.statLabel}>Seguidores</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.following?.length || 0}</Text>
            <Text style={styles.statLabel}>Seguindo</Text>
          </View>
        </View>

        {/* KM Badge */}
        <View style={styles.kmBadge}>
          <Text style={styles.kmValue}>{(pet?.totalKm || 0).toFixed(1)} km</Text>
          <Text style={styles.kmLabel}>percorridos com {pet?.name}</Text>
        </View>

        {!isOwnProfile && (
          <TouchableOpacity
            style={[styles.followButton, isFollowing && styles.followingButton]}
            onPress={() => setIsFollowing(!isFollowing)}
            activeOpacity={0.85}
          >
            <Text style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
              {isFollowing ? 'Seguindo ✓' : 'Seguir'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Achievements */}
      {unlockedAchievements.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conquistas 🏆</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {unlockedAchievements.map((ach) => (
              <View key={ach.id} style={styles.achievementBadge}>
                <Text style={styles.achievementEmoji}>{ach.emoji}</Text>
                <Text style={styles.achievementName} numberOfLines={2}>{ach.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Posts Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Publicações</Text>
        {isLoading ? (
          <ActivityIndicator color={Colors.primary} style={{ padding: Spacing.xl }} />
        ) : posts.length === 0 ? (
          <View style={styles.emptyPosts}>
            <Text style={styles.emptyEmoji}>📸</Text>
            <Text style={styles.emptyText}>Nenhuma publicação ainda</Text>
          </View>
        ) : (
          <View style={styles.postsGrid}>
            {posts.map((post, index) => (
              <TouchableOpacity key={post.id} style={styles.gridItem} activeOpacity={0.85}>
                {post.mediaURL ? (
                  <Image source={{ uri: post.mediaURL }} style={styles.gridItemImage} />
                ) : (
                  <View style={[styles.gridItemPlaceholder, { backgroundColor: `${Colors.primary}15` }]}>
                    <Text style={styles.gridItemEmoji}>
                      {post.postType === 'walk' ? '🐾' :
                       post.postType === 'feeding' ? '🍽️' :
                       post.postType === 'achievement' ? '🏆' : '📸'}
                    </Text>
                  </View>
                )}
                <View style={styles.gridItemOverlay}>
                  <Ionicons name="heart" size={12} color={Colors.white} />
                  <Text style={styles.gridItemLikes}>{post.likes.length}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  coverContainer: { position: 'relative', height: 180 },
  cover: { height: 180 },
  avatarContainer: { position: 'absolute', bottom: -50, left: Spacing.base },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: Colors.surface,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: Colors.surface,
  },
  avatarEmoji: { fontSize: 44 },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  settingsButton: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  petInfo: {
    paddingHorizontal: Spacing.base,
    paddingTop: 60,
    paddingBottom: Spacing.base,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  petName: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.extrabold,
    color: Colors.text.primary,
  },
  petMeta: { flexDirection: 'row', marginTop: 4, marginBottom: 4 },
  petBreed: { fontSize: Typography.sizes.base, color: Colors.text.secondary },
  petAge: { fontSize: Typography.sizes.base, color: Colors.text.secondary },
  petWeight: { fontSize: Typography.sizes.base, color: Colors.text.secondary },
  ownerName: { fontSize: Typography.sizes.sm, color: Colors.text.hint, marginBottom: Spacing.sm },
  levelBadge: { alignSelf: 'flex-start', marginBottom: Spacing.base },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.divider,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  statLabel: { fontSize: Typography.sizes.xs, color: Colors.text.secondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.divider },
  kmBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: `${Colors.primary}15`,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
  },
  kmValue: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  kmLabel: { fontSize: Typography.sizes.sm, color: Colors.text.secondary },
  followButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
  },
  followingButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  followButtonText: { color: Colors.white, fontWeight: Typography.weights.bold, fontSize: Typography.sizes.base },
  followingButtonText: { color: Colors.primary },
  section: { padding: Spacing.base },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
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
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  gridItem: {
    width: GRID_ITEM_SIZE,
    height: GRID_ITEM_SIZE,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  gridItemImage: { width: '100%', height: '100%' },
  gridItemPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridItemEmoji: { fontSize: 32 },
  gridItemOverlay: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 2,
  },
  gridItemLikes: { fontSize: 10, color: Colors.white, fontWeight: Typography.weights.bold },
  emptyPosts: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyEmoji: { fontSize: 40, marginBottom: Spacing.sm },
  emptyText: { fontSize: Typography.sizes.base, color: Colors.text.secondary },
});

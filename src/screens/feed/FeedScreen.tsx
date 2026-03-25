import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import {
  setPosts,
  appendPosts,
  setLoading,
  setActiveFilter,
  toggleLike,
} from '../../store/feedSlice';
import { getPosts, likePost } from '../../services/feedService';
import PostCard from '../../components/feed/PostCard';
import CommentModal from '../../components/feed/CommentModal';
import { Post } from '../../types';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

const FILTERS = [
  { key: 'recent', label: 'Recentes' },
  { key: 'popular', label: 'Mais Curtidos' },
  { key: 'friends', label: 'Amigos' },
] as const;

export default function FeedScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { posts, isLoading, hasMore, activeFilter } = useSelector(
    (state: RootState) => state.feed
  );

  const [refreshing, setRefreshing] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadPosts = useCallback(
    async (refresh = false) => {
      if (!user) return;
      dispatch(setLoading(true));

      const { posts: fetchedPosts } = await getPosts(
        activeFilter,
        user.following || [],
        undefined,
        10
      );

      if (refresh) {
        dispatch(setPosts(fetchedPosts));
      } else {
        dispatch(setPosts(fetchedPosts));
      }
      dispatch(setLoading(false));
    },
    [user, activeFilter, dispatch]
  );

  useEffect(() => {
    loadPosts();
  }, [activeFilter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPosts(true);
    setRefreshing(false);
  };

  const handleLike = async (postId: string, isLiked: boolean) => {
    if (!user) return;
    dispatch(toggleLike({ postId, userId: user.id }));
    await likePost(postId, user.id, isLiked);
  };

  const handleComment = (post: Post) => {
    setSelectedPost(post);
    setShowComments(true);
  };

  const handleFilterChange = (filter: typeof activeFilter) => {
    if (filter !== activeFilter) {
      dispatch(setActiveFilter(filter));
    }
  };

  const renderPost = ({ item }: { item: Post }) => (
    <PostCard
      post={item}
      currentUserId={user?.id || ''}
      onLike={handleLike}
      onComment={handleComment}
      onUserPress={(userId) =>
        navigation.navigate('UserProfile', { userId })
      }
    />
  );

  const renderHeader = () => (
    <View style={styles.feedHeader}>
      <Text style={styles.feedTitle}>Feed 📸</Text>
      <View style={styles.filterRow}>
        {FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterTab,
              activeFilter === filter.key && styles.filterTabActive,
            ]}
            onPress={() => handleFilterChange(filter.key)}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.filterLabel,
                activeFilter === filter.key && styles.filterLabelActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📸</Text>
      <Text style={styles.emptyTitle}>Nenhuma publicação</Text>
      <Text style={styles.emptySubtitle}>
        {activeFilter === 'friends'
          ? 'Siga outros tutores para ver suas publicações!'
          : 'Seja o primeiro a compartilhar um momento com seu pet!'}
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => navigation.navigate('CreatePost', {})}
      >
        <Text style={styles.emptyButtonText}>Criar Publicação</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!isLoading ? renderEmpty : null}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={posts.length === 0 ? styles.emptyContainer : undefined}
      />

      {isLoading && posts.length === 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreatePost', {})}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.secondary]}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color={Colors.white} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Comment Modal */}
      <CommentModal
        post={selectedPost}
        visible={showComments}
        onClose={() => {
          setShowComments(false);
          setSelectedPost(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  feedHeader: {
    paddingTop: 60,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    marginBottom: Spacing.sm,
  },
  feedTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  filterTab: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  filterTabActive: {
    backgroundColor: `${Colors.primary}15`,
    borderColor: Colors.primary,
  },
  filterLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
    color: Colors.text.secondary,
  },
  filterLabelActive: {
    color: Colors.primary,
    fontWeight: Typography.weights.bold,
  },
  emptyContainer: { flexGrow: 1 },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['2xl'],
    paddingTop: Spacing['4xl'],
  },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.base },
  emptyTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontSize: Typography.sizes.base,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
  },
  emptyButtonText: {
    color: Colors.white,
    fontWeight: Typography.weights.bold,
    fontSize: Typography.sizes.base,
  },
  footer: { padding: Spacing.xl, alignItems: 'center' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(248,249,250,0.8)',
    marginTop: 120,
  },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: Spacing.base,
    borderRadius: 28,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  fabGradient: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

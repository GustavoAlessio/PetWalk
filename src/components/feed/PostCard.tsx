import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../../types';
import LevelBadge from '../common/LevelBadge';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { formatTimeAgo, formatDistance, formatDurationShort } from '../../utils/formatters';

interface PostCardProps {
  post: Post;
  currentUserId: string;
  onLike: (postId: string, isLiked: boolean) => void;
  onComment: (post: Post) => void;
  onUserPress?: (userId: string) => void;
}

const POST_TYPE_LABELS: Record<string, { label: string; color: string; emoji: string }> = {
  walk: { label: 'Passeio', color: Colors.primary, emoji: '🐾' },
  feeding: { label: 'Alimentação', color: Colors.success, emoji: '🍽️' },
  achievement: { label: 'Conquista', color: Colors.warning, emoji: '🏆' },
  daily: { label: 'Dia a dia', color: Colors.secondary, emoji: '📸' },
};

export default function PostCard({
  post,
  currentUserId,
  onLike,
  onComment,
  onUserPress,
}: PostCardProps) {
  const isLiked = post.likes.includes(currentUserId);
  const pawScale = useRef(new Animated.Value(1)).current;

  const handleLike = () => {
    Animated.sequence([
      Animated.timing(pawScale, {
        toValue: 1.4,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(pawScale, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
    onLike(post.id, isLiked);
  };

  const typeInfo = POST_TYPE_LABELS[post.postType] || POST_TYPE_LABELS.daily;

  return (
    <View style={styles.card}>
      {/* Header */}
      <TouchableOpacity
        style={styles.header}
        onPress={() => onUserPress?.(post.ownerId)}
        activeOpacity={0.8}
      >
        <View style={styles.avatar}>
          {post.petPhotoURL ? (
            <Image source={{ uri: post.petPhotoURL }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarEmoji}>🐾</Text>
            </View>
          )}
        </View>
        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.petName}>{post.petName}</Text>
            <LevelBadge level={post.level} size="small" showName={false} />
          </View>
          <Text style={styles.ownerName}>{post.ownerDisplayName}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={[styles.typeTag, { backgroundColor: `${typeInfo.color}20` }]}>
            <Text style={styles.typeEmoji}>{typeInfo.emoji}</Text>
            <Text style={[styles.typeLabel, { color: typeInfo.color }]}>{typeInfo.label}</Text>
          </View>
          <Text style={styles.timeAgo}>{formatTimeAgo(post.createdAt)}</Text>
        </View>
      </TouchableOpacity>

      {/* Content */}
      <Text style={styles.content}>{post.content}</Text>

      {/* Walk Stats */}
      {post.postType === 'walk' && post.walkData && (
        <View style={styles.walkStats}>
          <View style={styles.walkStatItem}>
            <Text style={styles.walkStatValue}>
              {formatDistance(post.walkData.distance)}
            </Text>
            <Text style={styles.walkStatLabel}>Distância</Text>
          </View>
          <View style={styles.walkStatDivider} />
          <View style={styles.walkStatItem}>
            <Text style={styles.walkStatValue}>
              {formatDurationShort(post.walkData.duration)}
            </Text>
            <Text style={styles.walkStatLabel}>Duração</Text>
          </View>
          <View style={styles.walkStatDivider} />
          <View style={styles.walkStatItem}>
            <Text style={styles.walkStatValue}>
              {(post.walkData.avgSpeed * 3.6).toFixed(1)} km/h
            </Text>
            <Text style={styles.walkStatLabel}>Velocidade</Text>
          </View>
        </View>
      )}

      {/* Achievement Data */}
      {post.postType === 'achievement' && post.achievementData && (
        <View style={styles.achievementBox}>
          <Text style={styles.achievementEmoji}>{post.achievementData.achievementEmoji}</Text>
          <Text style={styles.achievementName}>{post.achievementData.achievementName}</Text>
        </View>
      )}

      {/* Media */}
      {post.mediaURL && post.mediaType === 'image' && (
        <Image
          source={{ uri: post.mediaURL }}
          style={styles.mediaImage}
          resizeMode="cover"
        />
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleLike} activeOpacity={0.7}>
          <Animated.Text
            style={[styles.pawIcon, { transform: [{ scale: pawScale }] }]}
          >
            {isLiked ? '🐾' : '🤍'}
          </Animated.Text>
          <Text style={[styles.actionCount, isLiked && styles.likedCount]}>
            {post.likes.length}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onComment(post)}
          activeOpacity={0.7}
        >
          <Ionicons name="chatbubble-outline" size={20} color={Colors.text.secondary} />
          <Text style={styles.actionCount}>{post.commentCount}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadows.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    marginRight: Spacing.sm,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  headerInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  petName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  ownerName: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginTop: 1,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  typeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    gap: 3,
    marginBottom: 4,
  },
  typeEmoji: {
    fontSize: 11,
  },
  typeLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  timeAgo: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.hint,
  },
  content: {
    fontSize: Typography.sizes.base,
    color: Colors.text.primary,
    lineHeight: 22,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  walkStats: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    alignItems: 'center',
  },
  walkStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  walkStatValue: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  walkStatLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  walkStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  achievementBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${Colors.warning}15`,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: `${Colors.warning}40`,
  },
  achievementEmoji: {
    fontSize: 28,
  },
  achievementName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.warning,
  },
  mediaImage: {
    width: '100%',
    height: 240,
    marginBottom: Spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    gap: Spacing.base,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pawIcon: {
    fontSize: 20,
  },
  actionCount: {
    fontSize: Typography.sizes.base,
    color: Colors.text.secondary,
    fontWeight: Typography.weights.medium,
  },
  likedCount: {
    color: Colors.primary,
  },
});

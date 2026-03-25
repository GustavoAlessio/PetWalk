import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Level } from '../../types';
import { Typography, Spacing, BorderRadius } from '../../theme';

interface LevelBadgeProps {
  level: Level;
  size?: 'small' | 'medium' | 'large';
  style?: ViewStyle;
  showName?: boolean;
}

export default function LevelBadge({
  level,
  size = 'medium',
  style,
  showName = true,
}: LevelBadgeProps) {
  const badgeStyle = [
    styles.badge,
    styles[size],
    { backgroundColor: `${level.color}20`, borderColor: level.color },
    style,
  ];

  const emojiSize =
    size === 'small' ? Typography.sizes.sm :
    size === 'medium' ? Typography.sizes.base :
    Typography.sizes.xl;

  const textSize =
    size === 'small' ? Typography.sizes.xs :
    size === 'medium' ? Typography.sizes.sm :
    Typography.sizes.base;

  return (
    <View style={badgeStyle}>
      <Text style={{ fontSize: emojiSize }}>{level.emoji}</Text>
      {showName && (
        <Text
          style={[
            styles.levelName,
            { color: level.color, fontSize: textSize },
          ]}
          numberOfLines={1}
        >
          {level.name}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    gap: 4,
  },
  small: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  medium: {
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
  },
  large: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  levelName: {
    fontWeight: '600',
  },
});

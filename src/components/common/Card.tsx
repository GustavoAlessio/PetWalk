import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Colors, BorderRadius, Spacing, Shadows } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  elevation?: 'sm' | 'md' | 'lg';
  padding?: number;
  borderRadius?: number;
  backgroundColor?: string;
}

export default function Card({
  children,
  style,
  onPress,
  elevation = 'sm',
  padding = Spacing.base,
  borderRadius = BorderRadius.lg,
  backgroundColor = Colors.surface,
}: CardProps) {
  const cardStyle = [
    styles.card,
    Shadows[elevation],
    { padding, borderRadius, backgroundColor },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        style={cardStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    overflow: 'hidden',
  },
});

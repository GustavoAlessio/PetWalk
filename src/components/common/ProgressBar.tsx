import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius } from '../../theme';

interface ProgressBarProps {
  progress: number; // 0 to 1
  colors?: string[];
  height?: number;
  backgroundColor?: string;
  style?: ViewStyle;
  animated?: boolean;
  showLabel?: boolean;
  labelText?: string;
}

export default function ProgressBar({
  progress,
  colors = [Colors.primary, Colors.primaryLight],
  height = 8,
  backgroundColor = Colors.border,
  style,
  animated = true,
  showLabel = false,
  labelText,
}: ProgressBarProps) {
  const animatedWidth = useRef(new Animated.Value(0)).current;
  const clampedProgress = Math.min(Math.max(progress, 0), 1);

  useEffect(() => {
    if (animated) {
      Animated.timing(animatedWidth, {
        toValue: clampedProgress,
        duration: 800,
        useNativeDriver: false,
      }).start();
    } else {
      animatedWidth.setValue(clampedProgress);
    }
  }, [clampedProgress, animated, animatedWidth]);

  return (
    <View style={style}>
      {showLabel && (
        <Text style={styles.label}>
          {labelText || `${Math.round(clampedProgress * 100)}%`}
        </Text>
      )}
      <View
        style={[
          styles.track,
          { height, backgroundColor, borderRadius: height / 2 },
        ]}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              width: animatedWidth.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
              borderRadius: height / 2,
              overflow: 'hidden',
            },
          ]}
        >
          <LinearGradient
            colors={colors as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
    position: 'relative',
  },
  label: {
    fontSize: 11,
    color: Colors.text.secondary,
    marginBottom: 4,
    textAlign: 'right',
  },
});

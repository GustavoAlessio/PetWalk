import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Animated,
} from 'react-native';
import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootState } from '../../store';
import {
  startWalk as startWalkAction,
  pauseWalk,
  resumeWalk,
  finishWalk,
} from '../../store/walkSlice';
import { useGPS } from '../../hooks/useGPS';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { formatDistance, formatDuration, formatSpeed } from '../../utils/formatters';
import { WalkStackParamList } from '../../navigation/MainTabNavigator';

type WalkNavProp = NativeStackNavigationProp<WalkStackParamList, 'Walk'>;

export default function WalkScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<WalkNavProp>();
  const { isWalking, isPaused, currentWalk } = useSelector((state: RootState) => state.walk);
  const { user, pet } = useSelector((state: RootState) => state.auth);

  const { hasPermission, isTracking, currentLocation, error, requestPermission, startTracking, stopTracking } = useGPS();

  const mapRef = useRef<MapView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isWalking && !isPaused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isWalking, isPaused]);

  // Pan map to current location
  useEffect(() => {
    if (currentLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }, 500);
    }
  }, [currentLocation]);

  const handleStartWalk = async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert(
          'Permissão necessária',
          'O PetWalk precisa da sua localização para registrar os passeios. Por favor, habilite nas configurações.',
          [{ text: 'OK' }]
        );
        return;
      }
    }

    const walkId = `walk-${Date.now()}`;
    dispatch(startWalkAction({ id: walkId, startTime: Date.now() }));
    await startTracking();
  };

  const handlePauseResume = () => {
    if (isPaused) {
      dispatch(resumeWalk(Date.now()));
    } else {
      dispatch(pauseWalk(Date.now()));
    }
  };

  const handleStopWalk = () => {
    Alert.alert(
      'Encerrar Passeio',
      'Tem certeza que deseja encerrar o passeio?',
      [
        { text: 'Continuar', style: 'cancel' },
        {
          text: 'Encerrar',
          style: 'destructive',
          onPress: () => {
            dispatch(finishWalk());
            stopTracking();
            navigation.navigate('WalkSummary', {
              walkId: currentWalk.id || `walk-${Date.now()}`,
              distance: currentWalk.distance,
              duration: currentWalk.duration,
              coordinates: currentWalk.coordinates.map((c) => ({
                latitude: c.latitude,
                longitude: c.longitude,
              })),
            });
          },
        },
      ]
    );
  };

  const routeCoords = currentWalk.coordinates.map((c) => ({
    latitude: c.latitude,
    longitude: c.longitude,
  }));

  const initialRegion = currentLocation
    ? {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }
    : {
        latitude: -23.5505,
        longitude: -46.6333,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <LinearGradient
          colors={[Colors.primary, Colors.secondary]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.permissionContent}>
          <Text style={styles.permissionEmoji}>📍</Text>
          <Text style={styles.permissionTitle}>Localização Necessária</Text>
          <Text style={styles.permissionText}>
            O PetWalk Social precisa da sua localização para registrar os passeios do seu pet com precisão e garantir a autenticidade dos percursos.
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestPermission}
            activeOpacity={0.85}
          >
            <Text style={styles.permissionButtonText}>Habilitar Localização</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
        followsUserLocation={isWalking}
        mapType="standard"
      >
        {routeCoords.length > 1 && (
          <Polyline
            coordinates={routeCoords}
            strokeWidth={5}
            strokeColor={Colors.primary}
            lineCap="round"
            lineJoin="round"
          />
        )}
      </MapView>

      {/* Stats Overlay */}
      {isWalking && (
        <View style={styles.statsOverlay}>
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatDistance(currentWalk.distance)}
              </Text>
              <Text style={styles.statLabel}>Distância</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatDuration(currentWalk.duration)}
              </Text>
              <Text style={styles.statLabel}>Duração</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {formatSpeed(currentWalk.currentSpeed)}
              </Text>
              <Text style={styles.statLabel}>Velocidade</Text>
            </View>
          </View>
          {isPaused && (
            <View style={styles.pausedBadge}>
              <Text style={styles.pausedText}>⏸️ Pausado</Text>
            </View>
          )}
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        {!isWalking ? (
          <TouchableOpacity
            onPress={handleStartWalk}
            activeOpacity={0.9}
          >
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <LinearGradient
                colors={[Colors.primary, Colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButton}
              >
                <Text style={styles.startEmoji}>🐾</Text>
                <Text style={styles.startText}>Iniciar Passeio</Text>
              </LinearGradient>
            </Animated.View>
          </TouchableOpacity>
        ) : (
          <View style={styles.walkControls}>
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={handlePauseResume}
              activeOpacity={0.85}
            >
              <Ionicons
                name={isPaused ? 'play' : 'pause'}
                size={28}
                color={Colors.primary}
              />
              <Text style={styles.controlLabel}>{isPaused ? 'Retomar' : 'Pausar'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleStopWalk}
              activeOpacity={0.85}
            >
              <Ionicons name="stop" size={28} color={Colors.white} />
              <Text style={[styles.controlLabel, styles.stopLabel]}>Encerrar</Text>
            </TouchableOpacity>
          </View>
        )}

        {!isWalking && (
          <Text style={styles.hint}>
            🛡️ Sistema anti-fraude ativo • Mínimo 0.5 m/s para registrar
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  map: { flex: 1 },
  permissionContainer: { flex: 1 },
  permissionContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing['2xl'],
  },
  permissionEmoji: { fontSize: 72, marginBottom: Spacing.xl },
  permissionTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  permissionText: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing['2xl'],
  },
  permissionButton: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
  },
  permissionButtonText: {
    color: Colors.primary,
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
  },
  statsOverlay: {
    position: 'absolute',
    top: 60,
    left: Spacing.base,
    right: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    ...Shadows.lg,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  statDivider: { width: 1, height: 36, backgroundColor: Colors.divider },
  pausedBadge: {
    backgroundColor: `${Colors.warning}EE`,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
  },
  pausedText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  controls: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Platform.OS === 'ios' ? 34 : Spacing.base,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...Shadows.lg,
  },
  startButton: {
    borderRadius: 20,
    paddingVertical: Spacing.base,
    paddingHorizontal: Spacing['2xl'],
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadows.primary,
  },
  startEmoji: { fontSize: 28 },
  startText: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  walkControls: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  pauseButton: {
    flex: 1,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  stopButton: {
    flex: 1,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  controlLabel: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  stopLabel: { color: Colors.white },
  hint: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.hint,
    textAlign: 'center',
    marginTop: Spacing.sm,
    lineHeight: 16,
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Switch,
  Image,
  Platform,
} from 'react-native';
import MapView, { Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { RootState } from '../../store';
import { resetWalk } from '../../store/walkSlice';
import { addPost } from '../../store/feedSlice';
import { updatePetProfile } from '../../store/authSlice';
import { saveWalk } from '../../services/walkService';
import { createPost } from '../../services/feedService';
import { updateWalkStats, addPoints } from '../../services/gamificationService';
import { updateStreak, checkAchievements } from '../../services/gamificationService';
import { SCORING } from '../../utils/constants';
import { calculateWalkPoints } from '../../utils/levels';
import { getLevelByKm } from '../../utils/levels';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';
import { formatDistance, formatDuration, formatSpeed } from '../../utils/formatters';
import { WalkStackParamList } from '../../navigation/MainTabNavigator';
import { scheduleAchievementNotification } from '../../services/notificationService';

type SummaryRouteProp = RouteProp<WalkStackParamList, 'WalkSummary'>;

export default function WalkSummaryScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const route = useRoute<SummaryRouteProp>();
  const { walkId, distance, duration, coordinates } = route.params;

  const { user, pet } = useSelector((state: RootState) => state.auth);
  const { currentWalk } = useSelector((state: RootState) => state.walk);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [shareOnFeed, setShareOnFeed] = useState(true);
  const [postText, setPostText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const avgSpeed = duration > 0 ? distance / duration : 0;
  const distanceKm = distance / 1000;
  const pointsEarned = calculateWalkPoints(distanceKm);

  const getMapRegion = () => {
    if (coordinates.length === 0) {
      return {
        latitude: -23.5505,
        longitude: -46.6333,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      };
    }

    const lats = coordinates.map((c) => c.latitude);
    const lons = coordinates.map((c) => c.longitude);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);

    return {
      latitude: (minLat + maxLat) / 2,
      longitude: (minLon + maxLon) / 2,
      latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.003),
      longitudeDelta: Math.max((maxLon - minLon) * 1.5, 0.003),
    };
  };

  const pickPhoto = async () => {
    Alert.alert('Foto do Passeio', 'Como você quer tirar a foto?', [
      {
        text: 'Câmera',
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Habilite o acesso à câmera.');
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled) setPhotoUri(result.assets[0].uri);
        },
      },
      {
        text: 'Galeria',
        onPress: async () => {
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled) setPhotoUri(result.assets[0].uri);
        },
      },
      { text: 'Pular', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!user || !pet) return;

    if (!photoUri) {
      Alert.alert(
        'Foto obrigatória',
        'Tire uma foto do seu pet para registrar este passeio! 📸',
        [
          { text: 'Tirar Foto', onPress: pickPhoto },
          { text: 'Pular mesmo assim', style: 'destructive', onPress: saveWithoutPhoto },
        ]
      );
      return;
    }

    await saveWithPhoto();
  };

  const saveWithPhoto = async () => {
    await doSave(photoUri);
  };

  const saveWithoutPhoto = async () => {
    await doSave(null);
  };

  const doSave = async (photo: string | null) => {
    if (!user || !pet) return;
    setIsSaving(true);

    try {
      // Save walk
      const savedWalk = await saveWalk(user.id, pet.id, {
        startTime: currentWalk.startTime || Date.now() - duration * 1000,
        endTime: Date.now(),
        coordinates: currentWalk.coordinates,
        distance,
        duration,
        photoURL: photo,
        isShared: shareOnFeed,
      });

      // Update stats
      await updateWalkStats(user.id, distanceKm, duration);
      const newStreak = await updateStreak(user.id);
      await addPoints(user.id, pointsEarned, 'walk_completed');

      // Update pet in Redux
      const newTotalKm = (pet.totalKm || 0) + distanceKm;
      dispatch(
        updatePetProfile({
          totalKm: newTotalKm,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, pet.longestStreak),
          totalPoints: (pet.totalPoints || 0) + pointsEarned,
        })
      );

      // Check achievements
      const newAchievements = await checkAchievements(user.id);
      for (const ach of newAchievements) {
        await scheduleAchievementNotification(ach.name, ach.emoji);
      }

      // Create feed post
      if (shareOnFeed) {
        const newPost = await createPost(user.id, {
          ownerId: user.id,
          petId: pet.id,
          petName: pet.name,
          petPhotoURL: pet.photoURL,
          ownerDisplayName: user.displayName,
          content: postText || `${pet.name} e eu completamos mais um passeio incrível! 🐾`,
          mediaURL: photo,
          mediaType: photo ? 'image' : null,
          postType: 'walk',
          walkData: {
            distance,
            duration,
            avgSpeed,
            mapSnapshotURL: null,
          },
          level: getLevelByKm(newTotalKm),
        });
        dispatch(addPost(newPost));
      }

      dispatch(resetWalk());

      // Show success
      Alert.alert(
        '🎉 Passeio Salvo!',
        `Você ganhou ${pointsEarned} pontos e percorreu ${distanceKm.toFixed(2)} km${newAchievements.length > 0 ? `\n\n🏆 Nova conquista: ${newAchievements[0].name}!` : ''}`,
        [
          {
            text: 'Incrível!',
            onPress: () => navigation.navigate('Dashboard'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar o passeio. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <LinearGradient
        colors={[Colors.success, Colors.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.headerEmoji}>🎉</Text>
        <Text style={styles.headerTitle}>Passeio Concluído!</Text>
        <Text style={styles.headerSubtitle}>Parabéns, {user?.displayName?.split(' ')[0]}!</Text>

        {/* Points Badge */}
        <View style={styles.pointsBadge}>
          <Text style={styles.pointsText}>+{pointsEarned} pontos ⭐</Text>
        </View>
      </LinearGradient>

      {/* Map */}
      {coordinates.length > 0 && (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
            initialRegion={getMapRegion()}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
          >
            <Polyline
              coordinates={coordinates}
              strokeWidth={5}
              strokeColor={Colors.primary}
              lineCap="round"
            />
          </MapView>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>🗺️</Text>
            <Text style={styles.statValue}>{formatDistance(distance)}</Text>
            <Text style={styles.statLabel}>Distância</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⏱️</Text>
            <Text style={styles.statValue}>{formatDuration(duration)}</Text>
            <Text style={styles.statLabel}>Duração</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statEmoji}>⚡</Text>
            <Text style={styles.statValue}>{formatSpeed(avgSpeed)}</Text>
            <Text style={styles.statLabel}>Velocidade</Text>
          </View>
        </View>
      </View>

      {/* Photo Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Foto do Passeio 📸</Text>
        <Text style={styles.sectionSubtitle}>
          Registre este momento especial com seu pet!
        </Text>

        <TouchableOpacity
          style={[styles.photoPicker, photoUri && styles.photoPickerFilled]}
          onPress={pickPhoto}
          activeOpacity={0.85}
        >
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={40} color={Colors.primary} />
              <Text style={styles.photoPlaceholderText}>Tirar foto do pet</Text>
              <Text style={styles.photoRequired}>Recomendado para melhores resultados</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Share Toggle */}
      <View style={styles.section}>
        <View style={styles.shareRow}>
          <View>
            <Text style={styles.shareTitle}>Compartilhar no Feed</Text>
            <Text style={styles.shareSubtitle}>Mostre para a comunidade!</Text>
          </View>
          <Switch
            value={shareOnFeed}
            onValueChange={setShareOnFeed}
            trackColor={{ false: Colors.border, true: `${Colors.primary}80` }}
            thumbColor={shareOnFeed ? Colors.primary : Colors.text.disabled}
          />
        </View>
      </View>

      {/* Save Button */}
      <View style={styles.saveSection}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.success, Colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveGradient}
          >
            {isSaving ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={22} color={Colors.white} />
                <Text style={styles.saveButtonText}>Salvar Caminhada</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  headerEmoji: { fontSize: 56 },
  headerTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.extrabold,
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
  },
  pointsBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  pointsText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  mapContainer: {
    height: 200,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.base,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.md,
  },
  map: { flex: 1 },
  statsContainer: {
    paddingHorizontal: Spacing.base,
    marginTop: Spacing.base,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    ...Shadows.sm,
  },
  statEmoji: { fontSize: 24, marginBottom: 4 },
  statValue: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.primary,
  },
  statLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  section: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.base,
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    ...Shadows.sm,
  },
  sectionTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.md,
  },
  photoPicker: {
    height: 180,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  photoPickerFilled: { borderStyle: 'solid', borderColor: Colors.primary },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surfaceVariant,
    gap: 4,
  },
  photoPlaceholderText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.primary,
  },
  photoRequired: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.secondary,
  },
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  shareSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  saveSection: {
    padding: Spacing.base,
    paddingBottom: Platform.OS === 'ios' ? 40 : Spacing.xl,
  },
  saveButton: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.primary,
  },
  saveGradient: {
    paddingVertical: Spacing.base,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  saveButtonText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
  buttonDisabled: { opacity: 0.7 },
});

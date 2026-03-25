import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store';
import { addPost } from '../../store/feedSlice';
import { createPost } from '../../services/feedService';
import { addPoints } from '../../services/gamificationService';
import { SCORING } from '../../utils/constants';
import { getLevelByKm } from '../../utils/levels';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

const POST_TYPES = [
  { key: 'walk', label: 'Passeio', emoji: '🐾', color: Colors.primary },
  { key: 'feeding', label: 'Alimentação', emoji: '🍽️', color: Colors.success },
  { key: 'achievement', label: 'Conquista', emoji: '🏆', color: Colors.warning },
  { key: 'daily', label: 'Dia a dia', emoji: '📸', color: Colors.secondary },
] as const;

type PostTypeKey = 'walk' | 'feeding' | 'achievement' | 'daily';

export default function CreatePostScreen() {
  const dispatch = useDispatch();
  const navigation = useNavigation<any>();
  const { user, pet } = useSelector((state: RootState) => state.auth);

  const [selectedType, setSelectedType] = useState<PostTypeKey>('daily');
  const [content, setContent] = useState('');
  const [mediaUri, setMediaUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const pickMedia = async () => {
    Alert.alert('Adicionar Mídia', 'Escolha uma opção:', [
      {
        text: 'Câmera',
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Habilite a câmera nas configurações.');
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled) setMediaUri(result.assets[0].uri);
        },
      },
      {
        text: 'Galeria',
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Habilite o acesso à galeria.');
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
          });
          if (!result.canceled) setMediaUri(result.assets[0].uri);
        },
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const handlePublish = async () => {
    if (!content.trim() && !mediaUri) {
      Alert.alert('Publicação vazia', 'Escreva algo ou adicione uma foto para publicar!');
      return;
    }
    if (!user || !pet) return;

    setIsLoading(true);
    try {
      const newPost = await createPost(user.id, {
        ownerId: user.id,
        petId: pet.id,
        petName: pet.name,
        petPhotoURL: pet.photoURL,
        ownerDisplayName: user.displayName,
        content: content.trim(),
        mediaURL: mediaUri,
        mediaType: mediaUri ? 'image' : null,
        postType: selectedType,
        level: getLevelByKm(pet.totalKm || 0),
      });

      dispatch(addPost(newPost));
      await addPoints(user.id, SCORING.POINTS_PER_POST, 'post_created');

      Alert.alert('Publicado!', 'Sua publicação foi compartilhada com a comunidade! 🎉', [
        { text: 'Incrível!', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível publicar. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Type Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Tipo de publicação</Text>
          <View style={styles.typeGrid}>
            {POST_TYPES.map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.typeCard,
                  selectedType === type.key && {
                    borderColor: type.color,
                    backgroundColor: `${type.color}15`,
                  },
                ]}
                onPress={() => setSelectedType(type.key)}
                activeOpacity={0.85}
              >
                <Text style={styles.typeEmoji}>{type.emoji}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    selectedType === type.key && { color: type.color },
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Text Input */}
        <View style={styles.section}>
          <View style={styles.inputCard}>
            <View style={styles.inputHeader}>
              <View style={styles.petAvatar}>
                <Text style={styles.petAvatarEmoji}>🐾</Text>
              </View>
              <View>
                <Text style={styles.petName}>{pet?.name}</Text>
                <Text style={styles.ownerName}>{user?.displayName}</Text>
              </View>
            </View>
            <TextInput
              style={styles.textInput}
              placeholder="O que está acontecendo com seu pet? 🐾"
              placeholderTextColor={Colors.text.hint}
              value={content}
              onChangeText={setContent}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{content.length}/500</Text>
          </View>
        </View>

        {/* Media Preview */}
        {mediaUri && (
          <View style={styles.section}>
            <View style={styles.mediaPreview}>
              <Image source={{ uri: mediaUri }} style={styles.mediaImage} />
              <TouchableOpacity
                style={styles.removeMedia}
                onPress={() => setMediaUri(null)}
              >
                <Ionicons name="close-circle" size={28} color={Colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Media Button */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.mediaButton} onPress={pickMedia} activeOpacity={0.85}>
            <Ionicons name="image-outline" size={22} color={Colors.primary} />
            <Text style={styles.mediaButtonText}>
              {mediaUri ? 'Trocar foto' : 'Adicionar foto'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Publish Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.publishButton, isLoading && styles.publishButtonDisabled]}
          onPress={handlePublish}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.publishGradient}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Ionicons name="send" size={20} color={Colors.white} />
                <Text style={styles.publishText}>Publicar</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, paddingBottom: 100 },
  section: { marginBottom: Spacing.base },
  sectionLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeCard: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  typeEmoji: { fontSize: 22 },
  typeLabel: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.secondary,
  },
  inputCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    ...Shadows.sm,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  petAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
  },
  petAvatarEmoji: { fontSize: 20 },
  petName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  ownerName: { fontSize: Typography.sizes.sm, color: Colors.text.secondary },
  textInput: {
    fontSize: Typography.sizes.base,
    color: Colors.text.primary,
    minHeight: 120,
    lineHeight: 22,
  },
  charCount: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.hint,
    textAlign: 'right',
    marginTop: Spacing.xs,
  },
  mediaPreview: {
    position: 'relative',
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  mediaImage: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.lg,
  },
  removeMedia: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: 14,
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    gap: Spacing.sm,
  },
  mediaButtonText: {
    fontSize: Typography.sizes.base,
    color: Colors.primary,
    fontWeight: Typography.weights.semibold,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    paddingBottom: Platform.OS === 'ios' ? 34 : Spacing.base,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  publishButton: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.primary,
  },
  publishButtonDisabled: { opacity: 0.7 },
  publishGradient: {
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  publishText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.white,
  },
});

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
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firestore, storage } from '../../services/firebase';
import { setPet } from '../../store/authSlice';
import { RootState } from '../../store';
import { Pet } from '../../types';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

export default function PetSetupScreen() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [petName, setPetName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const pickImage = async () => {
    Alert.alert('Foto do Pet', 'Como você quer adicionar a foto?', [
      {
        text: 'Câmera',
        onPress: async () => {
          const { status } = await ImagePicker.requestCameraPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Por favor, habilite o acesso à câmera.');
            return;
          }
          const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            setPhotoUri(result.assets[0].uri);
          }
        },
      },
      {
        text: 'Galeria',
        onPress: async () => {
          const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permissão necessária', 'Por favor, habilite o acesso à galeria.');
            return;
          }
          const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });
          if (!result.canceled) {
            setPhotoUri(result.assets[0].uri);
          }
        },
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!petName.trim() || !breed.trim() || !age.trim() || !weight.trim()) {
      Alert.alert('Campos obrigatórios', 'Por favor, preencha todas as informações do pet.');
      return;
    }

    const ageNum = parseFloat(age);
    const weightNum = parseFloat(weight.replace(',', '.'));

    if (isNaN(ageNum) || ageNum < 0 || ageNum > 30) {
      Alert.alert('Idade inválida', 'Por favor, insira uma idade válida (0-30 anos).');
      return;
    }
    if (isNaN(weightNum) || weightNum < 0.1 || weightNum > 200) {
      Alert.alert('Peso inválido', 'Por favor, insira um peso válido em kg.');
      return;
    }

    if (!user) return;

    setIsLoading(true);
    try {
      let photoURL: string | null = null;

      if (photoUri) {
        try {
          const response = await fetch(photoUri);
          const blob = await response.blob();
          const storageRef = ref(storage, `pets/${user.id}/photo_${Date.now()}.jpg`);
          await uploadBytes(storageRef, blob);
          photoURL = await getDownloadURL(storageRef);
        } catch (uploadError) {
          console.warn('Could not upload pet photo:', uploadError);
        }
      }

      const petData = {
        ownerId: user.id,
        name: petName.trim(),
        breed: breed.trim(),
        age: ageNum,
        weight: weightNum,
        photoURL,
        totalKm: 0,
        totalPoints: 0,
        currentStreak: 0,
        longestStreak: 0,
        createdAt: serverTimestamp(),
      };

      let petId = `local-pet-${Date.now()}`;
      try {
        const docRef = await addDoc(collection(firestore, 'pets'), petData);
        petId = docRef.id;
      } catch (dbError) {
        console.warn('Could not save pet to Firebase, using local ID');
      }

      const newPet: Pet = {
        id: petId,
        ownerId: user.id,
        name: petName.trim(),
        breed: breed.trim(),
        age: ageNum,
        weight: weightNum,
        photoURL,
        totalKm: 0,
        totalPoints: 0,
        currentStreak: 0,
        longestStreak: 0,
        createdAt: new Date(),
      };

      dispatch(setPet(newPet));
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar as informações do pet. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FF9800', Colors.secondary, Colors.primary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.gradient}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerEmoji}>🐶</Text>
            <Text style={styles.title}>Cadastre seu Pet!</Text>
            <Text style={styles.subtitle}>
              Vamos conhecer seu melhor amigo para personalizar a experiência!
            </Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {/* Photo Picker */}
            <TouchableOpacity style={styles.photoPicker} onPress={pickImage} activeOpacity={0.8}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.petPhoto} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderEmoji}>📸</Text>
                  <Text style={styles.photoPlaceholderText}>Foto do Pet</Text>
                  <Text style={styles.photoPlaceholderSubtext}>Toque para adicionar</Text>
                </View>
              )}
              <View style={styles.photoEditBadge}>
                <Ionicons name="camera" size={16} color={Colors.white} />
              </View>
            </TouchableOpacity>

            {/* Form Fields */}
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Nome do Pet *</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Buddy, Luna, Max..."
                  placeholderTextColor={Colors.text.hint}
                  value={petName}
                  onChangeText={setPetName}
                  autoCapitalize="words"
                  maxLength={30}
                />
              </View>
            </View>

            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Raça *</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: Labrador, SRD, Golden..."
                  placeholderTextColor={Colors.text.hint}
                  value={breed}
                  onChangeText={setBreed}
                  autoCapitalize="words"
                  maxLength={50}
                />
              </View>
            </View>

            <View style={styles.rowFields}>
              <View style={[styles.fieldRow, styles.halfField]}>
                <Text style={styles.fieldLabel}>Idade (anos) *</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 3"
                    placeholderTextColor={Colors.text.hint}
                    value={age}
                    onChangeText={setAge}
                    keyboardType="decimal-pad"
                    maxLength={4}
                  />
                </View>
              </View>
              <View style={[styles.fieldRow, styles.halfField]}>
                <Text style={styles.fieldLabel}>Peso (kg) *</Text>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.input}
                    placeholder="Ex: 25.5"
                    placeholderTextColor={Colors.text.hint}
                    value={weight}
                    onChangeText={setWeight}
                    keyboardType="decimal-pad"
                    maxLength={6}
                  />
                </View>
              </View>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, isLoading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[Colors.secondary, Colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <>
                    <Text style={styles.saveButtonText}>Começar Aventura!</Text>
                    <Text style={styles.saveButtonEmoji}>🚀</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.hint}>
              * Campos obrigatórios. Você pode editar depois no perfil.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.base,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  headerEmoji: { fontSize: 56, marginBottom: Spacing.sm },
  title: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.extrabold,
    color: Colors.white,
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: Spacing.base,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 28,
    padding: Spacing.xl,
    ...Shadows.lg,
  },
  photoPicker: {
    alignSelf: 'center',
    marginBottom: Spacing.xl,
    position: 'relative',
  },
  petPhoto: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  photoPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.surfaceVariant,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  photoPlaceholderEmoji: { fontSize: 30, marginBottom: 4 },
  photoPlaceholderText: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    fontWeight: Typography.weights.semibold,
  },
  photoPlaceholderSubtext: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.hint,
  },
  photoEditBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  fieldRow: { marginBottom: Spacing.md },
  fieldLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  rowFields: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfField: { flex: 1 },
  inputWrapper: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    fontSize: Typography.sizes.base,
    color: Colors.text.primary,
  },
  saveButton: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginTop: Spacing.md,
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
  saveButtonEmoji: { fontSize: 20 },
  buttonDisabled: { opacity: 0.7 },
  hint: {
    fontSize: Typography.sizes.xs,
    color: Colors.text.hint,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});

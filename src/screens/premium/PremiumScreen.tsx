import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { PREMIUM_FEATURES } from '../../utils/constants';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../theme';

export default function PremiumScreen() {
  const { user } = useSelector((state: RootState) => state.auth);
  const [isLoading, setIsLoading] = useState(false);
  const [watchingAd, setWatchingAd] = useState(false);

  const freeFeatures = PREMIUM_FEATURES.filter((f) => f.availableInFree);
  const premiumOnlyFeatures = PREMIUM_FEATURES.filter((f) => !f.availableInFree);

  const handleSubscribe = async () => {
    setIsLoading(true);
    // In production: integrate with in-app purchases (expo-in-app-purchases or RevenueCat)
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        '🚀 Premium',
        'Integre com expo-in-app-purchases ou RevenueCat para habilitar compras reais.',
        [{ text: 'Entendi' }]
      );
    }, 1500);
  };

  const handleWatchAd = async () => {
    setWatchingAd(true);
    // In production: integrate with expo-ads-admob
    setTimeout(() => {
      setWatchingAd(false);
      Alert.alert(
        '🎉 Pontos Dobrados!',
        'Você ganhou pontos dobrados por 1 hora! Continue caminhando! 🐾',
        [{ text: 'Incrível!' }]
      );
    }, 2000);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <LinearGradient
        colors={[Colors.primary, Colors.secondary, '#FF9800']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.heroEmoji}>⭐</Text>
        <Text style={styles.heroTitle}>PetWalk Premium</Text>
        <Text style={styles.heroSubtitle}>
          Desbloqueie todo o potencial para você e seu pet!
        </Text>

        <View style={styles.priceCard}>
          <Text style={styles.pricePrefix}>apenas</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceCurrency}>R$</Text>
            <Text style={styles.priceAmount}>14</Text>
            <Text style={styles.priceCents}>,99</Text>
          </View>
          <Text style={styles.pricePeriod}>por mês</Text>
        </View>
      </LinearGradient>

      {/* Comparison */}
      <View style={styles.comparisonSection}>
        <Text style={styles.sectionTitle}>O que está incluído</Text>

        {/* Free Features */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planEmoji}>🆓</Text>
            <Text style={styles.planTitle}>Plano Gratuito</Text>
          </View>
          {freeFeatures.map((feature) => (
            <View key={feature.id} style={styles.featureRow}>
              <View style={[styles.featureCheck, styles.featureCheckFree]}>
                <Ionicons name="checkmark" size={14} color={Colors.success} />
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureName}>{feature.emoji} {feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Premium Features */}
        <View style={[styles.planCard, styles.premiumPlanCard]}>
          <LinearGradient
            colors={[`${Colors.primary}10`, `${Colors.secondary}10`]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.planHeader}>
            <Text style={styles.planEmoji}>⭐</Text>
            <Text style={[styles.planTitle, styles.premiumPlanTitle]}>Premium</Text>
            <View style={styles.popularBadge}>
              <Text style={styles.popularText}>Popular</Text>
            </View>
          </View>

          {/* Include free features */}
          <Text style={styles.includesAll}>Tudo do plano gratuito +</Text>

          {premiumOnlyFeatures.map((feature) => (
            <View key={feature.id} style={styles.featureRow}>
              <View style={[styles.featureCheck, styles.featureCheckPremium]}>
                <Ionicons name="checkmark" size={14} color={Colors.primary} />
              </View>
              <View style={styles.featureInfo}>
                <Text style={styles.featureName}>{feature.emoji} {feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.description}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Subscribe Button */}
      <View style={styles.ctaSection}>
        <TouchableOpacity
          style={[styles.subscribeButton, isLoading && styles.buttonDisabled]}
          onPress={handleSubscribe}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.subscribeGradient}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Text style={styles.subscribeText}>Assinar Premium ⭐</Text>
                <Text style={styles.subscribeSubtext}>R$14,99/mês • Cancele quando quiser</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.guarantee}>
          🔒 Pagamento seguro • Cancele a qualquer momento
        </Text>
      </View>

      {/* Reward Ad Section */}
      <View style={styles.adSection}>
        <View style={styles.adCard}>
          <View style={styles.adHeader}>
            <Text style={styles.adEmoji}>📺</Text>
            <View>
              <Text style={styles.adTitle}>Dobrar Pontos</Text>
              <Text style={styles.adSubtitle}>Assista um vídeo curto e ganhe pontos 2x por 1 hora!</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.watchAdButton, watchingAd && styles.buttonDisabled]}
            onPress={handleWatchAd}
            disabled={watchingAd}
            activeOpacity={0.85}
          >
            {watchingAd ? (
              <>
                <ActivityIndicator size="small" color={Colors.warning} />
                <Text style={styles.watchAdText}>Carregando...</Text>
              </>
            ) : (
              <>
                <Ionicons name="play-circle" size={20} color={Colors.warning} />
                <Text style={styles.watchAdText}>Assistir Anúncio</Text>
                <Text style={styles.watchAdBonus}>+2x pontos</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Testimonials */}
      <View style={styles.testimonialsSection}>
        <Text style={styles.sectionTitle}>O que dizem nossos usuários</Text>
        {[
          { name: 'Maria S.', pet: 'Buddy', text: 'Incrível! Buddy e eu já caminhamos mais de 200 km juntos!', emoji: '⭐⭐⭐⭐⭐' },
          { name: 'João R.', pet: 'Luna', text: 'As estatísticas avançadas me ajudaram muito a manter a rotina!', emoji: '⭐⭐⭐⭐⭐' },
        ].map((testimonial, index) => (
          <View key={index} style={styles.testimonialCard}>
            <Text style={styles.testimonialText}>"{testimonial.text}"</Text>
            <View style={styles.testimonialFooter}>
              <Text style={styles.testimonialName}>{testimonial.name} • {testimonial.pet}</Text>
              <Text style={styles.testimonialStars}>{testimonial.emoji}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  hero: {
    paddingTop: 20,
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroEmoji: { fontSize: 56 },
  heroTitle: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.extrabold,
    color: Colors.white,
  },
  heroSubtitle: {
    fontSize: Typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 22,
  },
  priceCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    alignItems: 'center',
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  pricePrefix: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end' },
  priceCurrency: { fontSize: Typography.sizes.xl, color: Colors.white, fontWeight: Typography.weights.bold, marginBottom: 8 },
  priceAmount: { fontSize: Typography.sizes['5xl'], color: Colors.white, fontWeight: Typography.weights.extrabold, lineHeight: 56 },
  priceCents: { fontSize: Typography.sizes.xl, color: Colors.white, fontWeight: Typography.weights.bold, marginBottom: 8 },
  pricePeriod: { fontSize: Typography.sizes.sm, color: 'rgba(255,255,255,0.8)' },
  comparisonSection: { padding: Spacing.base },
  sectionTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.base,
  },
  planCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    marginBottom: Spacing.md,
    ...Shadows.md,
    overflow: 'hidden',
    position: 'relative',
  },
  premiumPlanCard: {
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  planEmoji: { fontSize: 24 },
  planTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
    flex: 1,
  },
  premiumPlanTitle: { color: Colors.primary },
  popularBadge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  popularText: { fontSize: Typography.sizes.xs, color: Colors.white, fontWeight: Typography.weights.bold },
  includesAll: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    fontStyle: 'italic',
    marginBottom: Spacing.sm,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  featureCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  featureCheckFree: { backgroundColor: `${Colors.success}20` },
  featureCheckPremium: { backgroundColor: `${Colors.primary}20` },
  featureInfo: { flex: 1 },
  featureName: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.primary,
  },
  featureDesc: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    marginTop: 1,
  },
  ctaSection: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.base },
  subscribeButton: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.primary,
  },
  subscribeGradient: {
    paddingVertical: Spacing.base,
    alignItems: 'center',
    gap: 4,
  },
  subscribeText: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.extrabold,
    color: Colors.white,
  },
  subscribeSubtext: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  buttonDisabled: { opacity: 0.7 },
  guarantee: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  adSection: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.base },
  adCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.base,
    ...Shadows.sm,
    borderWidth: 1.5,
    borderColor: `${Colors.warning}40`,
  },
  adHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  adEmoji: { fontSize: 36 },
  adTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.text.primary,
  },
  adSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.text.secondary,
    lineHeight: 18,
  },
  watchAdButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${Colors.warning}15`,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.warning,
  },
  watchAdText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    color: Colors.warning,
    flex: 1,
  },
  watchAdBonus: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
    color: Colors.warning,
    backgroundColor: `${Colors.warning}20`,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  testimonialsSection: { padding: Spacing.base },
  testimonialCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  testimonialText: {
    fontSize: Typography.sizes.base,
    color: Colors.text.primary,
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: Spacing.sm,
  },
  testimonialFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  testimonialName: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
    color: Colors.text.secondary,
  },
  testimonialStars: { fontSize: 14 },
});

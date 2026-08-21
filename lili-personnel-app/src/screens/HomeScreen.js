import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getStats } from '../db/database';

const MENU = [
  { key: 'AddPerson', label: 'Ajouter une personne', emoji: '➕' },
  { key: 'Search', label: 'Rechercher', emoji: '🔎' },
  { key: 'PersonList', label: 'Toutes les personnes', emoji: '👥', params: {} },
  { key: 'PersonList', label: 'Disponibles', emoji: '⭐', params: { statut: 'disponible' } },
  { key: 'Documents', label: 'Documents', emoji: '📁' },
  { key: 'MissingDocs', label: 'Documents manquants', emoji: '⚠️' },
];

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({ total: 0, disponibles: 0, enMission: 0, incomplets: 0 });

  useFocusEffect(
    useCallback(() => {
      getStats().then(setStats);
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.title}>LILI SERVICES SPACE</Text>
      <Text style={styles.subtitle}>Gestion du personnel</Text>

      <View style={styles.statsGrid}>
        <StatBox label="Total personnes" value={stats.total} />
        <StatBox label="Disponibles" value={stats.disponibles} color={colors.disponible} />
        <StatBox label="En mission" value={stats.enMission} color={colors.enMission} />
        <StatBox label="Dossiers incomplets" value={stats.incomplets} color={colors.indisponible} />
      </View>

      <View style={styles.menu}>
        {MENU.map((item, idx) => (
          <TouchableOpacity
            key={idx}
            style={styles.menuButton}
            onPress={() => navigation.navigate(item.key, item.params)}
            activeOpacity={0.7}
          >
            <Text style={styles.menuEmoji}>{item.emoji}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

function StatBox({ label, value, color }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primaryDark,
    textAlign: 'center',
    marginTop: 24,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statValue: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginTop: 4, textAlign: 'center' },
  menu: { paddingHorizontal: 14, marginTop: 10 },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  menuEmoji: { fontSize: 20, marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  chevron: { fontSize: 22, color: colors.textSecondary },
});

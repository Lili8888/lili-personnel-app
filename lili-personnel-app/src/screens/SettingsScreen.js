import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paramètres</Text>
      <Text style={styles.item}>Lili Personnel — v1.0.0</Text>
      <Text style={styles.item}>Toutes les données et documents sont stockés localement sur cet appareil.</Text>
      <Text style={styles.item}>La sauvegarde cloud et la synchronisation multi-appareils seront ajoutées dans une prochaine version.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  title: { fontSize: 20, fontWeight: '800', color: colors.primaryDark, marginBottom: 16 },
  item: { color: colors.textSecondary, fontSize: 13, marginBottom: 10, lineHeight: 19 },
});

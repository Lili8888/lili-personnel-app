import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { colors, statusMeta, typeMeta } from '../theme/colors';

export default function PersonCard({ personne, onPress }) {
  const status = statusMeta[personne.statut] || statusMeta.attente;
  const type = typeMeta[personne.type_personnel] || typeMeta.autre;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {personne.photo_uri ? (
        <Image source={{ uri: personne.photo_uri }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.photoPlaceholder]}>
          <Text style={styles.photoInitial}>
            {(personne.prenom?.[0] || '') + (personne.nom?.[0] || '')}
          </Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name}>
          {personne.prenom} {personne.nom}
        </Text>
        <Text style={styles.detail}>📞 {personne.telephone || '—'}</Text>
        <Text style={styles.detail}>
          {type.emoji} {type.label} {personne.ville ? `· 📍 ${personne.ville}` : ''}
        </Text>
        <View style={styles.statusRow}>
          <Text style={{ color: status.color, fontWeight: '600' }}>
            {status.emoji} {status.label}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    marginHorizontal: 14,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  photo: { width: 64, height: 64, borderRadius: 32, marginRight: 12, backgroundColor: colors.border },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  photoInitial: { fontSize: 20, fontWeight: '700', color: colors.primaryDark },
  info: { flex: 1, justifyContent: 'center' },
  name: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  detail: { fontSize: 13, color: colors.textSecondary, marginBottom: 2 },
  statusRow: { marginTop: 4 },
});

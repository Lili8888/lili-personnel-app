import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, statusMeta, typeMeta } from '../theme/colors';
import { getAllPersonnes } from '../db/database';
import PersonCard from '../components/PersonCard';

export default function PersonListScreen({ navigation, route }) {
  const [personnes, setPersonnes] = useState([]);
  const [statutFilter, setStatutFilter] = useState(route.params?.statut || null);
  const [typeFilter, setTypeFilter] = useState(null);

  const load = useCallback(() => {
    getAllPersonnes({ statut: statutFilter, type_personnel: typeFilter }).then(setPersonnes);
  }, [statutFilter, typeFilter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        <Chip
          label="Tous"
          active={!statutFilter}
          onPress={() => setStatutFilter(null)}
        />
        {Object.entries(statusMeta).map(([key, meta]) => (
          <Chip
            key={key}
            label={`${meta.emoji} ${meta.label}`}
            active={statutFilter === key}
            onPress={() => setStatutFilter(statutFilter === key ? null : key)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
        {Object.entries(typeMeta).map(([key, meta]) => (
          <Chip
            key={key}
            label={`${meta.emoji} ${meta.label}`}
            active={typeFilter === key}
            onPress={() => setTypeFilter(typeFilter === key ? null : key)}
          />
        ))}
      </ScrollView>

      <FlatList
        data={personnes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <PersonCard
            personne={item}
            onPress={() => navigation.navigate('PersonDetail', { id: item.id })}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>Aucune personne trouvée.</Text>
        }
      />
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filterRow: { paddingHorizontal: 10, paddingTop: 10, maxHeight: 44 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.card,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 40 },
});

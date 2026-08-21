import React, { useCallback, useState } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getAllPersonnes, getDocumentsForPersonne } from '../db/database';
import PersonCard from '../components/PersonCard';

export default function MissingDocsScreen({ navigation }) {
  const [personnes, setPersonnes] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const all = await getAllPersonnes();
        const incomplete = [];
        for (const p of all) {
          const docs = await getDocumentsForPersonne(p.id);
          const types = docs.map((d) => d.type);
          if (!types.includes('cin_recto') || !types.includes('cin_verso') || !types.includes('cv')) {
            incomplete.push(p);
          }
        }
        setPersonnes(incomplete);
      })();
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Fiches avec CIN recto/verso ou CV manquant.</Text>
      <FlatList
        data={personnes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <PersonCard
            personne={item}
            onPress={() => navigation.navigate('PersonDetail', { id: item.id })}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>Tous les dossiers sont complets 🎉</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hint: { textAlign: 'center', color: colors.textSecondary, marginVertical: 12, paddingHorizontal: 20, fontSize: 13 },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 30 },
});

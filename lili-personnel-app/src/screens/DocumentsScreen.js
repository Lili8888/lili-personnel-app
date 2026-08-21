import React, { useCallback, useState } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors } from '../theme/colors';
import { getAllPersonnes } from '../db/database';
import PersonCard from '../components/PersonCard';

export default function DocumentsScreen({ navigation }) {
  const [personnes, setPersonnes] = useState([]);

  useFocusEffect(
    useCallback(() => {
      getAllPersonnes().then(setPersonnes);
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.hint}>Sélectionnez une personne pour voir et gérer ses documents.</Text>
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
        ListEmptyComponent={<Text style={styles.empty}>Aucune personne enregistrée.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  hint: { textAlign: 'center', color: colors.textSecondary, marginVertical: 12, paddingHorizontal: 20, fontSize: 13 },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 30 },
});

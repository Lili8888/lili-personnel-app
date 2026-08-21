import React, { useState } from 'react';
import { View, TextInput, FlatList, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';
import { searchPersonnes } from '../db/database';
import PersonCard from '../components/PersonCard';

export default function SearchScreen({ navigation }) {
  const [term, setTerm] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const onChange = async (text) => {
    setTerm(text);
    if (text.trim().length === 0) {
      setResults([]);
      setSearched(false);
      return;
    }
    const found = await searchPersonnes(text.trim());
    setResults(found);
    setSearched(true);
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Nom, téléphone, CIN, ville, métier…"
        placeholderTextColor={colors.textSecondary}
        value={term}
        onChangeText={onChange}
        autoFocus
      />
      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <PersonCard
            personne={item}
            onPress={() => navigation.navigate('PersonDetail', { id: item.id })}
          />
        )}
        ListEmptyComponent={
          searched ? (
            <Text style={styles.empty}>Aucun résultat pour « {term} ».</Text>
          ) : (
            <Text style={styles.empty}>Tapez un nom, un numéro ou une ville pour commencer.</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  input: {
    margin: 14,
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
  },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 30, paddingHorizontal: 20 },
});

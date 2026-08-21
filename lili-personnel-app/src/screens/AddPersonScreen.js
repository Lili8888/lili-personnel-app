import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PersonForm from '../components/PersonForm';
import { createPersonne } from '../db/database';
import { colors } from '../theme/colors';

export default function AddPersonScreen({ navigation }) {
  const [savedMsg, setSavedMsg] = useState(false);

  const handleSave = async (form) => {
    const id = await createPersonne(form);
    setSavedMsg(true);
    setTimeout(() => {
      navigation.replace('PersonDetail', { id });
    }, 500);
  };

  return (
    <View style={{ flex: 1 }}>
      {savedMsg && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✅ Enregistré</Text>
        </View>
      )}
      <PersonForm onSave={handleSave} saveLabel="ENREGISTRER LA FICHE" />
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', top: 10, alignSelf: 'center', zIndex: 10,
    backgroundColor: colors.disponible, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
  },
  toastText: { color: '#fff', fontWeight: '700' },
});

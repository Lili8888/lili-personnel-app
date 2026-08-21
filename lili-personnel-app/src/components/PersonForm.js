import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors, statusMeta, typeMeta } from '../theme/colors';

const TYPE_POSTE = ['journee', 'couchante', 'temps_partiel', 'temps_plein'];
const TYPE_POSTE_LABELS = {
  journee: 'Journée', couchante: 'Couchante', temps_partiel: 'Temps partiel', temps_plein: 'Temps plein',
};

export default function PersonForm({ initialValue, onSave, saveLabel = 'ENREGISTRER' }) {
  const [form, setForm] = useState(
    initialValue || {
      nom: '', prenom: '', date_naissance: '', cin: '', telephone: '', whatsapp: '',
      adresse: '', ville: '', situation: '', contact_urgence: '', telephone_urgence: '',
      photo_uri: '', type_personnel: '', experience: '', competences: '', langues: '',
      disponibilite: '', zone_travail: '', type_poste: '', salaire_souhaite: '',
      salaire_propose: '', date_disponibilite: '', observations: '', evaluation: '',
      statut: 'attente', notes: '',
    }
  );

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission requise', "Autorisez l'accès aux photos pour choisir une image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      set('photo_uri')(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission requise', "Autorisez la caméra pour prendre une photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      set('photo_uri')(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    if (!form.nom.trim() || !form.prenom.trim()) {
      Alert.alert('Champs requis', 'Le nom et le prénom sont obligatoires.');
      return;
    }
    onSave(form);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {/* PHOTO */}
      <View style={styles.photoSection}>
        {form.photo_uri ? (
          <Image source={{ uri: form.photo_uri }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <Text style={{ fontSize: 32 }}>📷</Text>
          </View>
        )}
        <View style={styles.photoButtons}>
          <TouchableOpacity style={styles.smallBtn} onPress={takePhoto}>
            <Text style={styles.smallBtnText}>Prendre une photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.smallBtn} onPress={pickPhoto}>
            <Text style={styles.smallBtnText}>Choisir dans la galerie</Text>
          </TouchableOpacity>
        </View>
      </View>

      <SectionTitle title="Informations personnelles" />
      <Field label="Nom *" value={form.nom} onChangeText={set('nom')} />
      <Field label="Prénom *" value={form.prenom} onChangeText={set('prenom')} />
      <Field label="Date de naissance" value={form.date_naissance} onChangeText={set('date_naissance')} placeholder="JJ/MM/AAAA" />
      <Field label="CIN" value={form.cin} onChangeText={set('cin')} keyboardType="number-pad" />
      <Field label="Téléphone" value={form.telephone} onChangeText={set('telephone')} keyboardType="phone-pad" />
      <Field label="WhatsApp" value={form.whatsapp} onChangeText={set('whatsapp')} keyboardType="phone-pad" />
      <Field label="Adresse" value={form.adresse} onChangeText={set('adresse')} />
      <Field label="Ville" value={form.ville} onChangeText={set('ville')} />
      <Field label="Situation" value={form.situation} onChangeText={set('situation')} placeholder="Mariée, célibataire…" />
      <Field label="Contact d'urgence" value={form.contact_urgence} onChangeText={set('contact_urgence')} />
      <Field label="Téléphone du contact d'urgence" value={form.telephone_urgence} onChangeText={set('telephone_urgence')} keyboardType="phone-pad" />

      <SectionTitle title="Informations professionnelles" />
      <Text style={styles.label}>Type de personnel</Text>
      <ChipSelector
        options={typeMeta}
        value={form.type_personnel}
        onChange={set('type_personnel')}
      />
      <Field label="Expérience" value={form.experience} onChangeText={set('experience')} />
      <Field label="Compétences" value={form.competences} onChangeText={set('competences')} multiline />
      <Field label="Langues" value={form.langues} onChangeText={set('langues')} />
      <Field label="Disponibilité" value={form.disponibilite} onChangeText={set('disponibilite')} />
      <Field label="Zone de travail souhaitée" value={form.zone_travail} onChangeText={set('zone_travail')} />

      <Text style={styles.label}>Type de poste</Text>
      <View style={styles.chipRow}>
        {TYPE_POSTE.map((key) => (
          <TouchableOpacity
            key={key}
            style={[styles.simpleChip, form.type_poste === key && styles.simpleChipActive]}
            onPress={() => set('type_poste')(form.type_poste === key ? '' : key)}
          >
            <Text style={[styles.simpleChipText, form.type_poste === key && styles.simpleChipTextActive]}>
              {TYPE_POSTE_LABELS[key]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Field label="Salaire souhaité" value={form.salaire_souhaite} onChangeText={set('salaire_souhaite')} keyboardType="numeric" />
      <Field label="Salaire proposé" value={form.salaire_propose} onChangeText={set('salaire_propose')} keyboardType="numeric" />
      <Field label="Date de disponibilité" value={form.date_disponibilite} onChangeText={set('date_disponibilite')} placeholder="JJ/MM/AAAA" />
      <Field label="Observations" value={form.observations} onChangeText={set('observations')} multiline />
      <Field label="Évaluation" value={form.evaluation} onChangeText={set('evaluation')} />

      <Text style={styles.label}>Statut</Text>
      <View style={styles.chipRow}>
        {Object.entries(statusMeta).map(([key, meta]) => (
          <TouchableOpacity
            key={key}
            style={[styles.simpleChip, form.statut === key && { backgroundColor: meta.color, borderColor: meta.color }]}
            onPress={() => set('statut')(key)}
          >
            <Text style={[styles.simpleChipText, form.statut === key && styles.simpleChipTextActive]}>
              {meta.emoji} {meta.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionTitle title="Notes / Observations" />
      <Field
        value={form.notes}
        onChangeText={set('notes')}
        multiline
        placeholder="Ex : Disponible uniquement le matin. Bonne expérience avec les enfants…"
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>{saveLabel}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function SectionTitle({ title }) {
  return <Text style={styles.sectionTitle}>{title}</Text>;
}

function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );
}

function ChipSelector({ options, value, onChange }) {
  return (
    <View style={styles.chipRow}>
      {Object.entries(options).map(([key, meta]) => (
        <TouchableOpacity
          key={key}
          style={[styles.simpleChip, value === key && styles.simpleChipActive]}
          onPress={() => onChange(value === key ? '' : key)}
        >
          <Text style={[styles.simpleChipText, value === key && styles.simpleChipTextActive]}>
            {meta.emoji} {meta.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16, paddingTop: 12 },
  photoSection: { alignItems: 'center', marginBottom: 20 },
  photo: { width: 100, height: 100, borderRadius: 50, marginBottom: 10, backgroundColor: colors.border },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  photoButtons: { flexDirection: 'row', gap: 8 },
  smallBtn: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginHorizontal: 4,
  },
  smallBtnText: { fontSize: 12, color: colors.primaryDark, fontWeight: '600' },
  sectionTitle: {
    fontSize: 15, fontWeight: '800', color: colors.primaryDark,
    marginTop: 16, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5,
  },
  label: { fontSize: 13, color: colors.textSecondary, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: colors.card,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputMultiline: { minHeight: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  simpleChip: {
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
    marginRight: 8, marginBottom: 8,
  },
  simpleChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  simpleChipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  simpleChipTextActive: { color: '#fff' },
  saveButton: {
    backgroundColor: colors.primary, borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', marginTop: 20,
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },
});

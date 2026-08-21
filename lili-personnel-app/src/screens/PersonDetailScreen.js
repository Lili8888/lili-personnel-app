import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, statusMeta, typeMeta } from '../theme/colors';
import { getPersonne, updatePersonne, deletePersonne, getHistorique } from '../db/database';
import { deletePersonDir } from '../utils/fileStorage';
import { callNumber, openWhatsapp } from '../utils/contact';
import PersonForm from '../components/PersonForm';
import DocumentsSection from '../components/DocumentsSection';

export default function PersonDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [personne, setPersonne] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [editing, setEditing] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const load = useCallback(() => {
    getPersonne(id).then(setPersonne);
    getHistorique(id).then(setHistorique);
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const handleUpdate = async (form) => {
    await updatePersonne(id, form);
    setEditing(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 1500);
    load();
  };

  const handleDelete = () => {
    Alert.alert(
      'Supprimer cette fiche ?',
      'Tous les documents associés seront également supprimés. Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            await deletePersonDir(id);
            await deletePersonne(id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  if (!personne) return null;

  if (editing) {
    return <PersonForm initialValue={personne} onSave={handleUpdate} saveLabel="ENREGISTRER LES MODIFICATIONS" />;
  }

  const status = statusMeta[personne.statut] || statusMeta.attente;
  const type = typeMeta[personne.type_personnel] || typeMeta.autre;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      {savedMsg && (
        <View style={styles.toast}><Text style={styles.toastText}>✅ Enregistré</Text></View>
      )}

      <View style={styles.header}>
        {personne.photo_uri ? (
          <Image source={{ uri: personne.photo_uri }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoPlaceholder]}>
            <Text style={{ fontSize: 28 }}>{personne.prenom?.[0]}{personne.nom?.[0]}</Text>
          </View>
        )}
        <Text style={styles.name}>{personne.prenom} {personne.nom}</Text>
        <Text style={{ color: status.color, fontWeight: '700' }}>{status.emoji} {status.label}</Text>
        <Text style={styles.typeText}>{type.emoji} {type.label} {personne.ville ? `· ${personne.ville}` : ''}</Text>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => callNumber(personne.telephone)}>
            <Text style={styles.actionBtnText}>📞 Appeler</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => openWhatsapp(personne.whatsapp || personne.telephone)}>
            <Text style={styles.actionBtnText}>💬 WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.editBtn]} onPress={() => setEditing(true)}>
            <Text style={styles.actionBtnText}>✏️ Modifier</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Section title="Informations personnelles">
        <Row label="Date de naissance" value={personne.date_naissance} />
        <Row label="CIN" value={personne.cin} />
        <Row label="Téléphone" value={personne.telephone} />
        <Row label="WhatsApp" value={personne.whatsapp} />
        <Row label="Adresse" value={personne.adresse} />
        <Row label="Situation" value={personne.situation} />
        <Row label="Contact d'urgence" value={personne.contact_urgence} />
        <Row label="Téléphone du contact d'urgence" value={personne.telephone_urgence} />
      </Section>

      <Section title="Informations professionnelles">
        <Row label="Expérience" value={personne.experience} />
        <Row label="Compétences" value={personne.competences} />
        <Row label="Langues" value={personne.langues} />
        <Row label="Disponibilité" value={personne.disponibilite} />
        <Row label="Zone de travail souhaitée" value={personne.zone_travail} />
        <Row label="Type de poste" value={personne.type_poste} />
        <Row label="Salaire souhaité" value={personne.salaire_souhaite} />
        <Row label="Salaire proposé" value={personne.salaire_propose} />
        <Row label="Date de disponibilité" value={personne.date_disponibilite} />
        <Row label="Observations" value={personne.observations} />
        <Row label="Évaluation" value={personne.evaluation} />
      </Section>

      {!!personne.notes && (
        <Section title="Notes / Observations">
          <Text style={styles.notesText}>{personne.notes}</Text>
        </Section>
      )}

      <Section title="Documents">
        <DocumentsSection personneId={id} />
      </Section>

      <Section title="Historique">
        {historique.map((h) => (
          <View key={h.id} style={styles.histRow}>
            <Text style={styles.histDate}>{h.date}</Text>
            <Text style={styles.histEvent}>{h.evenement}</Text>
          </View>
        ))}
      </Section>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
        <Text style={styles.deleteBtnText}>Supprimer cette fiche</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  toast: {
    position: 'absolute', top: 10, alignSelf: 'center', zIndex: 10,
    backgroundColor: colors.disponible, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
  },
  toastText: { color: '#fff', fontWeight: '700' },
  header: { alignItems: 'center', paddingVertical: 24, backgroundColor: colors.card },
  photo: { width: 90, height: 90, borderRadius: 45, marginBottom: 10, backgroundColor: colors.border },
  photoPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
  typeText: { color: colors.textSecondary, marginTop: 4 },
  actionRow: { flexDirection: 'row', marginTop: 16, gap: 8 },
  actionBtn: {
    backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 10,
    borderRadius: 12, marginHorizontal: 4,
  },
  editBtn: { backgroundColor: colors.secondary },
  actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionTitle: {
    fontSize: 14, fontWeight: '800', color: colors.primaryDark, marginBottom: 10,
    textTransform: 'uppercase', letterSpacing: 0.5,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap' },
  rowLabel: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  rowValue: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', flex: 1, textAlign: 'right' },
  notesText: { color: colors.textPrimary, fontSize: 14, lineHeight: 20 },
  histRow: { marginBottom: 6 },
  histDate: { fontSize: 11, color: colors.textSecondary },
  histEvent: { fontSize: 13, color: colors.textPrimary },
  deleteBtn: { marginTop: 30, marginHorizontal: 16, alignItems: 'center', paddingVertical: 12 },
  deleteBtnText: { color: colors.indisponible, fontWeight: '700' },
});

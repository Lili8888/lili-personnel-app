import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image, Alert, ScrollView, Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { colors } from '../theme/colors';
import {
  addDocument, getDocumentsForPersonne, deleteDocument, replaceDocument,
} from '../db/database';
import { saveDocumentFile, deleteDocumentFile } from '../utils/fileStorage';

const DOC_TYPES = [
  { key: 'cin_recto', label: 'CIN recto', emoji: '📷' },
  { key: 'cin_verso', label: 'CIN verso', emoji: '📷' },
  { key: 'photo', label: 'Photo personnelle', emoji: '📷' },
  { key: 'cv', label: 'CV', emoji: '📄' },
  { key: 'contrat', label: 'Contrat', emoji: '📄' },
  { key: 'diplome', label: 'Diplômes', emoji: '📄' },
  { key: 'certificat', label: 'Certificats', emoji: '📄' },
  { key: 'autre', label: 'Autres documents', emoji: '📄' },
];

export default function DocumentsSection({ personneId }) {
  const [docs, setDocs] = useState([]);

  const load = useCallback(() => {
    getDocumentsForPersonne(personneId).then(setDocs);
  }, [personneId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const docsForType = (type) => docs.filter((d) => d.type === type);

  const chooseSource = (type, existingDoc) => {
    Alert.alert(
      existingDoc ? 'Remplacer le document' : 'Ajouter un document',
      '',
      [
        { text: '📷 Prendre une photo', onPress: () => addFromCamera(type, existingDoc) },
        { text: '🖼️ Choisir dans la galerie', onPress: () => addFromGallery(type, existingDoc) },
        { text: '📄 Importer un PDF', onPress: () => addFromPdf(type, existingDoc) },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const finalizeAdd = async (type, uri, extension, name, existingDoc) => {
    const savedUri = await saveDocumentFile(personneId, uri, type, extension);
    if (existingDoc) {
      await deleteDocumentFile(existingDoc.uri);
      await replaceDocument(existingDoc.id, savedUri);
    } else {
      await addDocument(personneId, type, savedUri, name);
    }
    load();
  };

  const addFromCamera = async (type, existingDoc) => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) {
      await finalizeAdd(type, result.assets[0].uri, 'jpg', 'photo.jpg', existingDoc);
    }
  };

  const addFromGallery = async (type, existingDoc) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      await finalizeAdd(type, result.assets[0].uri, 'jpg', 'image.jpg', existingDoc);
    }
  };

  const addFromPdf = async (type, existingDoc) => {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (result.canceled) return;
    const asset = result.assets[0];
    await finalizeAdd(type, asset.uri, 'pdf', asset.name, existingDoc);
  };

  const viewDocument = async (doc) => {
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      Sharing.shareAsync(doc.uri);
    } else {
      Linking.openURL(doc.uri);
    }
  };

  const removeDocument = (doc) => {
    Alert.alert('Supprimer ce document ?', '', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer', style: 'destructive',
        onPress: async () => {
          await deleteDocumentFile(doc.uri);
          await deleteDocument(doc.id);
          load();
        },
      },
    ]);
  };

  return (
    <View>
      {DOC_TYPES.map((dt) => {
        const items = docsForType(dt.key);
        return (
          <View key={dt.key} style={styles.typeBlock}>
            <View style={styles.typeHeader}>
              <Text style={styles.typeLabel}>{dt.emoji} {dt.label}</Text>
              {items.length === 0 && (
                <View style={styles.missingBadge}>
                  <Text style={styles.missingBadgeText}>manquant</Text>
                </View>
              )}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {items.map((doc) => (
                <View key={doc.id} style={styles.docThumbWrap}>
                  <TouchableOpacity onPress={() => viewDocument(doc)}>
                    {doc.uri.endsWith('.pdf') ? (
                      <View style={[styles.docThumb, styles.pdfThumb]}>
                        <Text style={{ fontSize: 22 }}>📄</Text>
                      </View>
                    ) : (
                      <Image source={{ uri: doc.uri }} style={styles.docThumb} />
                    )}
                  </TouchableOpacity>
                  <View style={styles.docActions}>
                    <TouchableOpacity onPress={() => chooseSource(dt.key, doc)}>
                      <Text style={styles.docActionText}>Remplacer</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => removeDocument(doc)}>
                      <Text style={[styles.docActionText, { color: colors.indisponible }]}>Supprimer</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <TouchableOpacity style={styles.addThumb} onPress={() => chooseSource(dt.key, null)}>
                <Text style={{ fontSize: 22, color: colors.primaryDark }}>＋</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  typeBlock: { marginBottom: 16 },
  typeHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  typeLabel: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
  missingBadge: {
    marginLeft: 8, backgroundColor: '#FCEBEA', paddingHorizontal: 8,
    paddingVertical: 2, borderRadius: 10,
  },
  missingBadgeText: { fontSize: 11, color: colors.indisponible, fontWeight: '700' },
  docThumbWrap: { marginRight: 10, alignItems: 'center' },
  docThumb: { width: 70, height: 70, borderRadius: 10, backgroundColor: colors.border },
  pdfThumb: { alignItems: 'center', justifyContent: 'center' },
  docActions: { marginTop: 4 },
  docActionText: { fontSize: 10, color: colors.primaryDark, textAlign: 'center' },
  addThumb: {
    width: 70, height: 70, borderRadius: 10, borderWidth: 1.5, borderColor: colors.primary,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
  },
});

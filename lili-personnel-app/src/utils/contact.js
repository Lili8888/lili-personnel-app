import { Linking, Alert } from 'react-native';

export function callNumber(phone) {
  if (!phone) {
    Alert.alert('Numéro manquant', "Aucun numéro de téléphone enregistré pour cette personne.");
    return;
  }
  Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
}

export function openWhatsapp(phone) {
  if (!phone) {
    Alert.alert('Numéro manquant', "Aucun numéro WhatsApp enregistré pour cette personne.");
    return;
  }
  // Normalise : garde uniquement les chiffres, ajoute l'indicatif tunisien si absent
  let clean = phone.replace(/\D/g, '');
  if (clean.length === 8) clean = '216' + clean; // format local tunisien -> international
  const url = `whatsapp://send?phone=${clean}`;
  Linking.canOpenURL(url).then((supported) => {
    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert('WhatsApp non installé', "WhatsApp n'est pas disponible sur cet appareil.");
    }
  });
}

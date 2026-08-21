import * as FileSystem from 'expo-file-system';

const ROOT_DIR = FileSystem.documentDirectory + 'lili_personnel/';

// Chaque personne a son propre dossier : lili_personnel/personne_<id>/
// -> plus jamais de documents mélangés entre deux personnes.
export function personDir(personneId) {
  return `${ROOT_DIR}personne_${personneId}/`;
}

export async function ensurePersonDir(personneId) {
  const dir = personDir(personneId);
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
}

// Copie un fichier (photo prise, image galerie ou PDF importé) dans le dossier
// de la personne, avec un nom clair basé sur le type de document.
export async function saveDocumentFile(personneId, sourceUri, type, extension) {
  const dir = await ensurePersonDir(personneId);
  const timestamp = Date.now();
  const filename = `${type}_${timestamp}.${extension}`;
  const destUri = dir + filename;
  await FileSystem.copyAsync({ from: sourceUri, to: destUri });
  return destUri;
}

export async function deleteDocumentFile(uri) {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch (e) {
    // fichier déjà absent : rien à faire
  }
}

export async function deletePersonDir(personneId) {
  const dir = personDir(personneId);
  const info = await FileSystem.getInfoAsync(dir);
  if (info.exists) {
    await FileSystem.deleteAsync(dir, { idempotent: true });
  }
}

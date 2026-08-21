import * as SQLite from 'expo-sqlite';

let db;

export async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('lili_personnel.db');
    await initDb();
  }
  return db;
}

async function initDb() {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS personnes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nom TEXT NOT NULL,
      prenom TEXT NOT NULL,
      date_naissance TEXT,
      cin TEXT,
      telephone TEXT,
      whatsapp TEXT,
      adresse TEXT,
      ville TEXT,
      situation TEXT,
      contact_urgence TEXT,
      telephone_urgence TEXT,
      photo_uri TEXT,

      type_personnel TEXT,
      experience TEXT,
      competences TEXT,
      langues TEXT,
      disponibilite TEXT,
      zone_travail TEXT,
      type_poste TEXT,
      salaire_souhaite TEXT,
      salaire_propose TEXT,
      date_disponibilite TEXT,
      observations TEXT,
      evaluation TEXT,
      statut TEXT DEFAULT 'attente',

      notes TEXT,

      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      personne_id INTEGER NOT NULL,
      type TEXT NOT NULL,        -- cin_recto, cin_verso, photo, cv, contrat, diplome, certificat, autre
      uri TEXT NOT NULL,
      nom_original TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (personne_id) REFERENCES personnes (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS historique (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      personne_id INTEGER NOT NULL,
      evenement TEXT NOT NULL,
      date TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (personne_id) REFERENCES personnes (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_personnes_nom ON personnes (nom, prenom);
    CREATE INDEX IF NOT EXISTS idx_personnes_tel ON personnes (telephone);
    CREATE INDEX IF NOT EXISTS idx_documents_personne ON documents (personne_id);
  `);
}

// ---------- PERSONNES ----------

export async function createPersonne(data) {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO personnes (
      nom, prenom, date_naissance, cin, telephone, whatsapp, adresse, ville, situation,
      contact_urgence, telephone_urgence, photo_uri,
      type_personnel, experience, competences, langues, disponibilite, zone_travail,
      type_poste, salaire_souhaite, salaire_propose, date_disponibilite, observations,
      evaluation, statut, notes
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      data.nom || '', data.prenom || '', data.date_naissance || '', data.cin || '',
      data.telephone || '', data.whatsapp || '', data.adresse || '', data.ville || '',
      data.situation || '', data.contact_urgence || '', data.telephone_urgence || '',
      data.photo_uri || '', data.type_personnel || '', data.experience || '',
      data.competences || '', data.langues || '', data.disponibilite || '',
      data.zone_travail || '', data.type_poste || '', data.salaire_souhaite || '',
      data.salaire_propose || '', data.date_disponibilite || '', data.observations || '',
      data.evaluation || '', data.statut || 'attente', data.notes || '',
    ]
  );
  await addHistorique(result.lastInsertRowId, 'Fiche créée');
  return result.lastInsertRowId;
}

export async function updatePersonne(id, data) {
  const db = await getDb();
  const fields = Object.keys(data);
  const setClause = fields.map((f) => `${f} = ?`).join(', ');
  const values = fields.map((f) => data[f]);
  await db.runAsync(
    `UPDATE personnes SET ${setClause}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id]
  );
  await addHistorique(id, 'Fiche modifiée');
}

export async function deletePersonne(id) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM personnes WHERE id = ?`, [id]);
}

export async function getPersonne(id) {
  const db = await getDb();
  return db.getFirstAsync(`SELECT * FROM personnes WHERE id = ?`, [id]);
}

export async function getAllPersonnes({ statut, type_personnel } = {}) {
  const db = await getDb();
  let query = `SELECT * FROM personnes WHERE 1=1`;
  const params = [];
  if (statut) {
    query += ` AND statut = ?`;
    params.push(statut);
  }
  if (type_personnel) {
    query += ` AND type_personnel = ?`;
    params.push(type_personnel);
  }
  query += ` ORDER BY nom ASC, prenom ASC`;
  return db.getAllAsync(query, params);
}

export async function searchPersonnes(term) {
  const db = await getDb();
  const like = `%${term}%`;
  return db.getAllAsync(
    `SELECT * FROM personnes WHERE
      nom LIKE ? OR prenom LIKE ? OR telephone LIKE ? OR cin LIKE ? OR
      ville LIKE ? OR type_personnel LIKE ?
      ORDER BY nom ASC`,
    [like, like, like, like, like, like]
  );
}

export async function getStats() {
  const db = await getDb();
  const total = await db.getFirstAsync(`SELECT COUNT(*) as n FROM personnes`);
  const disponibles = await db.getFirstAsync(
    `SELECT COUNT(*) as n FROM personnes WHERE statut = 'disponible'`
  );
  const enMission = await db.getFirstAsync(
    `SELECT COUNT(*) as n FROM personnes WHERE statut = 'en_mission'`
  );
  const incomplets = await db.getFirstAsync(`
    SELECT COUNT(*) as n FROM personnes p WHERE
      (SELECT COUNT(*) FROM documents d WHERE d.personne_id = p.id AND d.type = 'cin_recto') = 0
      OR (SELECT COUNT(*) FROM documents d WHERE d.personne_id = p.id AND d.type = 'cin_verso') = 0
  `);
  return {
    total: total.n,
    disponibles: disponibles.n,
    enMission: enMission.n,
    incomplets: incomplets.n,
  };
}

// ---------- DOCUMENTS ----------

export async function addDocument(personneId, type, uri, nomOriginal) {
  const db = await getDb();
  const result = await db.runAsync(
    `INSERT INTO documents (personne_id, type, uri, nom_original) VALUES (?,?,?,?)`,
    [personneId, type, uri, nomOriginal || '']
  );
  await addHistorique(personneId, `Document ajouté (${type})`);
  return result.lastInsertRowId;
}

export async function getDocumentsForPersonne(personneId) {
  const db = await getDb();
  return db.getAllAsync(
    `SELECT * FROM documents WHERE personne_id = ? ORDER BY created_at DESC`,
    [personneId]
  );
}

export async function deleteDocument(id) {
  const db = await getDb();
  await db.runAsync(`DELETE FROM documents WHERE id = ?`, [id]);
}

export async function replaceDocument(id, newUri) {
  const db = await getDb();
  await db.runAsync(`UPDATE documents SET uri = ? WHERE id = ?`, [newUri, id]);
}

// ---------- HISTORIQUE ----------

export async function addHistorique(personneId, evenement) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO historique (personne_id, evenement) VALUES (?, ?)`,
    [personneId, evenement]
  );
}

export async function getHistorique(personneId) {
  const db = await getDb();
  return db.getAllAsync(
    `SELECT * FROM historique WHERE personne_id = ? ORDER BY date DESC LIMIT 30`,
    [personneId]
  );
}

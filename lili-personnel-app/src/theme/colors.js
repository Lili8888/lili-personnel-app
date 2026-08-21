// Identité visuelle Lili Services Space : féminin, professionnel, doux mais pas enfantin
export const colors = {
  primary: '#D9738C',      // rose poudré (couleur principale)
  primaryDark: '#B5556E',
  secondary: '#4A4458',    // prune foncé (texte / contraste)
  background: '#FBF6F7',   // fond général très doux
  card: '#FFFFFF',
  border: '#EFE1E4',
  textPrimary: '#2E2A33',
  textSecondary: '#7A7480',

  // Statuts
  disponible: '#3FAE7A',
  enMission: '#4A83D4',
  attente: '#E0A23B',
  indisponible: '#D9534F',
  ancienne: '#9B95A3',
};

export const statusMeta = {
  disponible: { label: 'Disponible', color: colors.disponible, emoji: '🟢' },
  en_mission: { label: 'En mission', color: colors.enMission, emoji: '🔵' },
  attente: { label: 'En attente', color: colors.attente, emoji: '🟠' },
  indisponible: { label: 'Indisponible', color: colors.indisponible, emoji: '🔴' },
  ancienne: { label: 'Ancienne employée', color: colors.ancienne, emoji: '⚪' },
};

export const typeMeta = {
  femme_menage: { label: 'Femme de ménage', emoji: '🧹' },
  nounou: { label: 'Nounou', emoji: '🧸' },
  garde_agee: { label: 'Garde personne âgée', emoji: '🧓' },
  auxiliaire_vie: { label: 'Auxiliaire de vie', emoji: '🩺' },
  autre: { label: 'Autre', emoji: '📋' },
};

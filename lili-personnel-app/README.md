# Lili Personnel

Application mobile pour gérer les fiches personnelles du personnel de Lili Services Space :
une fiche unique par personne, avec photos, documents (CIN, CV, contrat, diplômes...),
recherche instantanée, appel/WhatsApp en un clic, et sauvegarde automatique.

Toutes les données restent **sur le téléphone** (aucun serveur, aucun compte requis).

## Ce que contient ce projet

```
App.js                      point d'entrée + navigation
src/db/database.js          base de données locale (SQLite)
src/utils/fileStorage.js    stockage des photos/documents par personne
src/utils/contact.js        boutons Appeler / WhatsApp
src/screens/                les écrans (Accueil, Ajouter, Fiche, Recherche...)
src/components/             fiche réutilisable + gestion documents + carte personne
src/theme/colors.js         couleurs et libellés (statuts, métiers)
```

## Étape 1 — Tester l'app sur ton téléphone (sans rien installer sur ton PC)

1. Installe gratuitement l'application **Expo Go** sur ton téléphone Android (Play Store).
2. Sur ton ordinateur, dans le dossier du projet :
   ```
   npm install
   npx expo start
   ```
3. Un QR code s'affiche dans le terminal. Scanne-le avec l'app **Expo Go** (bouton "Scan QR code").
4. L'application s'ouvre directement sur ton téléphone — tu peux tester toutes les fonctionnalités.

C'est la manière la plus rapide de vérifier que tout correspond à ce que tu veux, avant de générer l'APK final.

## Étape 2 — Générer le vrai fichier APK installable

Cette étape utilise le service gratuit **EAS Build** d'Expo, qui compile l'application dans le cloud
(tu n'as pas besoin d'installer Android Studio).

1. Crée un compte gratuit sur https://expo.dev
2. Dans le dossier du projet :
   ```
   npm install -g eas-cli
   eas login
   eas build -p android --profile preview
   ```
3. Après quelques minutes, EAS te donne un **lien de téléchargement direct** vers le fichier `.apk`.
4. Ouvre ce lien sur ton téléphone Android (ou télécharge-le puis transfère-le), et installe l'APK
   (Android peut demander d'autoriser "sources inconnues" — c'est normal pour une app installée
   hors du Play Store).

## Ce qui est prévu pour plus tard (non développé pour l'instant)

- Synchronisation cloud / multi-appareils
- Fusion éventuelle avec les futurs modules clientes, planning, contrats, factures

## Notes techniques

- Base de données : SQLite locale (`expo-sqlite`), aucune connexion internet requise.
- Documents : chaque personne a son propre dossier sur le téléphone
  (`.../lili_personnel/personne_<id>/`) — plus aucun mélange entre les fiches.
- Le champ "Statut" pilote les compteurs de l'écran d'accueil et les filtres.
- La sauvegarde est automatique : dès que tu appuies sur ENREGISTRER, tout est écrit en base
  et un message ✅ Enregistré s'affiche.

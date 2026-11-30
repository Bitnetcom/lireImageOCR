# Historique & Documentation du Projet OCR (lireImageOCR)

Ce document récapitule l'intégralité des échanges, décisions et étapes techniques de conception du projet **lireImageOCR**.

---

## 1. Demande Initiale
- **Besoin** : Créer une application pour extraire le texte d'une image de manière ordonnée (détection de sections, séparation en colonnes), sans rien inventer, à partir d'un exemple concret (capture d'écran de l'interface de paramètres).
- **Image de référence** : Capture d'écran de la fenêtre *Settings* de Claude (menu latéral gauche avec rubriques *Account*, *Billing*, *Appearance*, etc., et panneau principal avec *Profile* et le tableau des sessions actives).

---

## 2. Extraction Structurée Réalisée sur l'Exemple

Le texte extrait a été ordonné pour respecter fidèlement la mise en page d'origine :
- **En-tête** : Titre *Settings*, bouton fermeture.
- **Colonne de navigation (Gauche)** : Champ *Search*, rubriques de compte, préférences, outils et applications.
- **Panneau principal (Droite)** : 
  - Section *Profile* : Photo/badge 'B', *Full name*, *What should Claude call you?*, *What best describes your work?*, *Organization ID*.
  - Section *Where you’re logged in* : Restituée sous forme de tableau Markdown (Device, Location, Signed in, Last active).

Fichier d'archive correspondant : `OcrStructure/extraction_exemple.txt`.

---

## 3. Choix de l'Architecture Technique
- **Question** : Quelle plateforme privilégier (Python vs Web) pour une utilisation multiplateforme simple ?
- **Décision** : **Application Web (HTML + CSS + JavaScript Vanilla)** avec moteur OCR embarqué client (`Tesseract.js`).
  - *Avantages* : Zéro installation, aucune dépendance système (pas besoin de Python, de compilation C++ ou de binaires OpenCV/Tesseract à installer), fonctionne sur Linux, macOS, Windows et mobile par simple double-clic sur `index.html`.
- **Format de sortie convenu** : 
  - **Markdown** structuré (titres, puces clé/valeur, tableaux) pour la lisibilité humaine.
  - **Aperçu visuel** rendu directement dans l'interface.
  - **JSON** structuré pour réutilisation éventuelle dans d'autres outils.

---

## 4. Fonctionnalités Implémentées dans l'Application Web (`OcrStructure/index.html`)

1. **Glisser-Déposer d'image** :
   - Zone de drop intuitive avec aperçu immédiat de la capture d'écran.
2. **Algorithme d'analyse spatiale & détection de colonnes** :
   - Utilisation des coordonnées géométriques (`bbox.x0`, `bbox.y0`) fournies par Tesseract.
   - Regroupement des mots par lignes horizontales.
   - Séparation automatique entre la colonne de gauche (menu latéral, < 33% de la largeur) et le panneau principal de droite.
   - Détection automatique des clés/valeurs (`Clé : Valeur`).
3. **Multi-vue des résultats** :
   - Onglet **Markdown** (texte source).
   - Onglet **Aperçu visuel** (rendu HTML via `marked.js`).
   - Onglet **JSON** (données structurées).
4. **Exportation rapide** :
   - Bouton **Copier** dans le presse-papier.
   - Bouton **Télécharger** (`.md` ou `.json` selon la vue active).

---

## 5. Gestion de Version & Dépôt GitHub

- Initialisation du dépôt Git local avec `.gitignore`.
- Création et synchronisation du dépôt distant public sur GitHub :
  - **URL du dépôt** : [https://github.com/Bitnetcom/lireImageOCR](https://github.com/Bitnetcom/lireImageOCR)
- Commit initial et commit de l'application OCR structurée.

---

## 6. Guide de Récupération sur Ordinateur Personnel

### Option A (Rapide sans Git) :
1. Aller sur https://github.com/Bitnetcom/lireImageOCR
2. Bouton vert **Code** > **Download ZIP**.
3. Extraire l'archive et double-cliquer sur `OcrStructure/index.html`.

### Option B (Avec Git) :
```bash
git clone https://github.com/Bitnetcom/lireImageOCR.git
cd lireImageOCR
```

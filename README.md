# ⚜️ Québecle

Un jeu quotidien de devinettes géographiques pour les régions du Québec, inspiré de Wordle et Worldle.

## Description

Québecle est un jeu éducatif où les joueurs doivent deviner une région du Québec en 5 tentatives ou moins. Chaque jour, une nouvelle région est proposée avec son contour géographique comme indice visuel.

## Fonctionnalités

- **Jeu quotidien** : Une nouvelle région chaque jour
- **5 tentatives** : Devinez la région en 5 essais maximum
- **Indices visuels** : Contour SVG de la région à deviner
- **Système de feedback** : 
  - ✅ Bonne réponse : Informations détaillées sur la région
  - ❌ Mauvaise réponse : Distance et direction vers la bonne région
- **Statistiques** : Suivi des performances et séries de victoires
- **Partage** : Partagez vos résultats sans spoiler

## Comment jouer ?

1. Allez à [pjpsciv.com/quebecle](https://pjpsciv.com/quebecle)
2. Observez le contour de la région mystère
3. Tapez le nom d'une région du Québec
4. Analysez les indices fournis après chaque tentative
5. Trouvez la bonne région en 5 essais maximum !

## Régions incluses

Le jeu inclut les 17 régions administratives du Québec :

1. Bas-Saint-Laurent
2. Saguenay–Lac-Saint-Jean
3. Capitale-Nationale
4. Mauricie
5. Estrie
6. Montréal
7. Outaouais
8. Abitibi-Témiscamingue
9. Côte-Nord
10. Nord-du-Québec
11. Gaspésie–Îles-de-la-Madeleine
12. Chaudière-Appalaches
13. Laval
14. Lanaudière
15. Laurentides
16. Montérégie
17. Centre-du-Québec

## Technologies utilisées

- **Frontend** : HTML5, CSS3, JavaScript (ES6+)
- **Stockage** : LocalStorage pour les statistiques et sauvegardes
- **Design** : CSS Grid, Flexbox, design responsive
- **Graphiques** : SVG pour les contours des régions

## Structure du projet

```
quebecle/
├── index.html              # Page principale
├── css/
│   ├── styles.css          # Styles principaux
│   └── responsive.css      # Styles responsive
├── js/
│   ├── game.js            # Logique de jeu principale
│   ├── regions.js         # Données et utilitaires des régions
│   ├── ui.js              # Gestion de l'interface utilisateur
│   └── storage.js         # Gestion du stockage local
├── data/
│   ├── regions.json       # Base de données des régions
│   └── boundaries/        # Fichiers SVG des contours
├── assets/
│   ├── images/           # Images et icônes
│   └── fonts/            # Polices custom
├── docs/
│   ├── REQUIREMENTS.md   # Spécifications du projet
│   └── IMPLEMENTATION.md # Plan d'implémentation
└── README.md            # Ce fichier
```

## Installation et utilisation

1. **Cloner le projet** :
   
   ```bash
   git clone https://github.com/pjpscriv/quebecle
   cd quebecle
   ```

2. **Ouvrir le jeu** :
   
   - Ouvrez `index.html` dans votre navigateur
   - Ou servez via un serveur web local

3. **Jouer** :
   
   - Le jeu se lance automatiquement
   - Vos statistiques sont sauvegardées localement

## Développement

### Détailes

Pour plus de détails sur l'implémentation et la structure du code, consultez [REQUIREMENTS.md](./docs/REQUIREMENTS.md) et [IMPLEMENTATION.md](docs/IMPLEMENTATION.md).

### Contribuer

1. Forkez le projet
2. Créez une branche pour votre fonctionnalité
3. Commitez vos changements
4. Poussez vers la branche
5. Ouvrez une Pull Request

## Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## Remerciements

- Inspiré par [Wordle](https://www.nytimes.com/games/wordle/) de Josh Wardle
- Inspiré par [Worldle](https://worldle.teuteuf.fr/) de @teuteuf
- Données géographiques basées sur les régions administratives officielles du Québec

---

**Développé avec 💙 pour célébrer la géographie du Québec**

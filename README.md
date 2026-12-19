# Your Bloom Era · e-planner

Version numérique du planner **Your Bloom Era**, à utiliser sur tablette, ordinateur ou téléphone.
Aucune application à installer : tout fonctionne dans le navigateur, et peut s'ajouter à l'écran d'accueil.

## Publier sur GitHub Pages (pas à pas)

1. Va sur **github.com** et connecte-toi.
2. Clique sur **New** (nouveau dépôt), nomme-le par exemple `your-bloom-era`, laisse-le en **Public**, puis **Create repository**.
3. Sur la page du dépôt, clique sur **uploading an existing file**.
4. Dézippe le dossier, puis **glisse tout son contenu** (index.html, et les dossiers css, js, assets, icons, ainsi que manifest.webmanifest et sw.js) dans la page. Attends la fin du chargement, puis clique sur **Commit changes**.
5. Va dans **Settings → Pages**. Dans « Source », choisis **Deploy from a branch**, branche **main**, dossier **/ (root)**, puis **Save**.
6. Attends 1 à 2 minutes. Ton adresse apparaît en haut de la page : `https://TON-PSEUDO.github.io/your-bloom-era/`.
7. Ouvre-la sur ta tablette. Pour l'installer : iPhone/iPad, bouton Partager puis « Sur l'écran d'accueil » ; Android, menu du navigateur puis « Installer l'application ».

Pour modifier le site plus tard : dans le dépôt, ouvre un fichier, clique sur le crayon, modifie, puis « Commit changes ».

## Contenu du dossier

| Élément | Rôle |
|---|---|
| `index.html` | Page d'entrée |
| `css/styles.css` | Couleurs, mise en page (bordeaux #722F43, rose poudré #D9A6B0, lilas #DCD5E8) |
| `js/data.js` | Tout le contenu du planner (textes, questions, 99 Noms…) |
| `js/ar.js` | Textes arabes (invocations et 99 Noms), repris à l'identique du PDF |
| `js/app.js` | Le fonctionnement (cases à cocher, sauvegarde, recherche…) |
| `assets/` | Couverture, stickers de chapitre, petites icônes |
| `icons/`, `manifest.webmanifest`, `sw.js` | Installation sur l'écran d'accueil et fonctionnement hors connexion |

## À savoir

- **Les réponses sont gardées sur l'appareil** de chaque utilisatrice (pas de compte, pas de serveur). Page **Réglages** : sauvegarde et restauration en un fichier, pour changer d'appareil sans rien perdre.
- **L'adresse est publique** : toute personne qui a le lien peut ouvrir l'e-planner. Pour une vente, il faut ajouter une protection d'accès (voir les options proposées avec la livraison).
- Polices **Lora** et **Poppins** chargées depuis Google Fonts ; sans internet, des polices proches prennent le relais.
- Vérifie que tu as le droit d'utiliser les illustrations (stickers) à des fins commerciales.

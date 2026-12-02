# Devoir Git : réparer et améliorer la Boutique Mboa

## Contexte

**Boutique Mboa** est une petite boutique en ligne de produits camerounais : épices, artisanat et soins naturels. Une équipe t'a transmis son prototype, mais il est **cassé** : quand tu l'ouvres, plusieurs choses ne marchent pas.

Ta mission, comme dans une vraie équipe de développement :

1. **réparer** la boutique ;
2. **l'améliorer** avec les fonctionnalités de ton choix ;
3. **livrer** ton travail avec une Pull Request propre.

Ce devoir évalue autant ta maîtrise de **Git** que ton code. Un projet qui marche mais dont l'historique est brouillon n'aura pas la note maximale.

## Ce que tu vas pratiquer

- forker, cloner et configurer un dépôt ;
- travailler avec des branches ;
- écrire des commits clairs ;
- fusionner (merge) et résoudre un conflit si besoin ;
- ouvrir une Pull Request et la décrire ;
- déboguer : lire la console, formuler une hypothèse, tester.

## Le projet

```
boutique-mboa-eleves/
├── index.html   la structure de la page
├── style.css    l'apparence
├── script.js    la logique : catalogue, filtres, panier
└── README.md    ce fichier
```

**Pour lancer le projet :** ouvre `index.html` dans ton navigateur (double-clic), ou avec l'extension *Live Server* de VS Code.

**Ton meilleur outil :** la touche `F12` du navigateur. L'onglet **Console** affiche les erreurs, l'onglet **Réseau** montre les fichiers que la page a réussi (ou non) à charger.

Au départ, le projet est cassé. C'est voulu.

---

## Le devoir

Travail **individuel**.

**Date limite : à compléter par le professeur**

### Partie 1 : Mise en route

1. Sur la page GitHub du dépôt du professeur, clique sur **Fork**, puis **Create fork**.
2. Clone **ton** fork (ton pseudo dans l'adresse), puis ajoute le dépôt du professeur comme `upstream` :

   ```bash
   git clone https://github.com/PSEUDO/boutique-mboa-eleves.git
   cd boutique-mboa-eleves
   git remote add upstream https://github.com/AYMERIC96/boutique-mboa-eleves.git
   git remote -v
   ```
3. Crée ta branche de réparation :

   ```bash
   git checkout -b fix/reparations
   ```

### Partie 2 : Réparer la boutique

**8 problèmes** se cachent dans le projet. Ils sont en couches : un problème peut en masquer un autre, donc teste après chaque correction. Si tout semble cassé, ne panique pas : c'est le but de l'exercice.

| N° | Ce que tu observes | Pour avancer |
| --- | --- | --- |
| 1 | La page s'affiche en texte brut, sans couleurs ni mise en page. | Regarde de près les fichiers que `index.html` va chercher. L'onglet Réseau te dira s'ils ont été trouvés. |
| 2 | Il n'y a aucun produit : le catalogue est vide. | Quelqu'un doit dessiner les produits. Est-il bien appelé ? |
| 3 | Le filtre « Beauté » affiche 0 produit, alors qu'il en existe 2. | Compare ce que le bouton envoie et ce que contiennent les produits. Regarde aussi le petit chiffre à côté du bouton. |
| 4 | Le bouton « Vider le panier » semble ne rien faire. | Les données et l'écran ne racontent plus la même histoire. Que se passe-t-il juste après avoir vidé la liste ? |
| 5 | Avec 2 produits ou plus, le total ne correspond pas à la somme des lignes. | Cherche où le total est calculé, puis déroule le calcul à la main avec un panier de deux produits. |
| 6 | « Retirer » un produit fait disparaître les autres. | Dis la condition à voix haute : « je garde les produits qui... ». Est-ce vraiment ce qu'on veut ? |
| 7 | « Ajouter » ne remplit pas le panier, et la console affiche une erreur en rouge. | Pose-toi la question du type de la valeur reçue : texte ou nombre ? `console.log` et `typeof` peuvent t'aider. |
| 8 | Ajoute deux fois le même produit : le compteur du panier devrait indiquer 2. | Que compte exactement la boucle qui alimente ce compteur ? |

**Règle Git : un commit par problème corrigé**, avec un message clair qui dit ce que tu as corrigé.

| Bon message | Mauvais message |
| --- | --- |
| `Corrige le filtre de la catégorie Beauté` | `modif` |
| `Corrige le calcul du total du panier` | `fix` |
| `Rétablit le lien vers la feuille de style` | `ça marche` |

Une fois les 8 problèmes corrigés :

```bash
git push -u origin fix/reparations
git checkout main
git merge fix/reparations
git push origin main
```

### Partie 3 : Ajouter tes fonctionnalités

Ajoute **au moins 3 fonctionnalités**, dont **au moins une de niveau moyen ou difficile**. Choisis dans la liste ou propose ton idée (valide-la d'abord avec le professeur).

| Niveau | Idées |
| --- | --- |
| Facile | Tri des produits par prix. Mode sombre. Bouton « Retour en haut de page ». |
| Moyen | Barre de recherche. Boutons + et − pour changer la quantité dans le panier. Sauvegarde du panier dans le navigateur (`localStorage`). |
| Difficile | Code promo (par exemple 10 % de réduction). Formulaire de commande avec vérification des champs et message de confirmation. Liste de favoris sauvegardée. |

**Règles Git :**

- **une branche par fonctionnalité**, créée depuis `main` (par exemple `feature/tri-par-prix`) ;
- **au moins un commit clair** par fonctionnalité, de préférence plusieurs petits commits ;
- tu fusionnes chaque branche dans `main` quand la fonctionnalité marche.

```bash
git checkout main
git checkout -b feature/tri-par-prix
# ... tu codes, tu testes dans le navigateur ...
git status
git add index.html script.js style.css
git commit -m "Ajoute le tri des produits par prix"
git push -u origin feature/tri-par-prix
git checkout main
git merge feature/tri-par-prix
git push origin main
```

Si Git annonce un conflit pendant un `merge`, résous-le comme vu en cours, puis termine avec `git add` et `git commit`.

### Partie 4 : Rendre ton travail

Quand le `main` de ton fork contient les réparations **et** tes fonctionnalités :

1. Sur GitHub, ouvre ton fork, puis clique sur **Contribute**, puis **Open pull request** (ou sur **Compare & pull request**).
2. Vérifie la destination :
   - **base repository** : `AYMERIC96/boutique-mboa-eleves`, branche `main`
   - **head repository** : `PSEUDO/boutique-mboa-eleves`, branche `main`
3. **Titre :** `Devoir Git - NOM Prénom`
4. **Description :** copie ce modèle et complète-le.

```markdown
## Réparations
Pour chacun des 8 problèmes, une phrase : ce que j'observais, la cause, ma correction.
1. ...
2. ...

## Fonctionnalités ajoutées
- **Nom de la fonctionnalité** : ce qu'elle fait, et comment la tester.

## Comment tester
Ouvrir index.html, puis ...
```

5. Clique sur **Create pull request**.

Ne fusionne pas ta Pull Request et ne la ferme pas : le professeur la relit. S'il demande des changements, corrige dans ton dépôt puis fais `git add`, `git commit` et `git push` : la Pull Request se met à jour toute seule.

---

## Règles

- Le travail est **individuel**. Vous pouvez discuter des idées entre vous, mais pas copier le code d'un camarade. Les historiques de commits sont visibles par le professeur.
- Ne modifie jamais directement le dépôt du professeur : tout passe par ton fork.
- Ne réécris pas l'historique (pas de `git push --force`).
- Chaque commit doit avoir un message clair.

## Barème (sur 20)

| Critère | Points |
| --- | --- |
| **Git** : fork, branches, un commit par problème, messages clairs, historique propre | 6 |
| **Réparations** : les 8 problèmes sont corrigés (0,75 point chacun) | 6 |
| **Fonctionnalités** : 3 fonctionnalités qui marchent, une branche chacune, niveau de difficulté | 5 |
| **Pull Request** : titre correct, description complète | 2 |
| **Qualité du code** : lisible, commenté, aucune erreur dans la console | 1 |

## Aide-mémoire Git

| Je veux... | Commande |
| --- | --- |
| Voir l'état de mes fichiers | `git status` |
| Voir ce que j'ai modifié | `git diff` |
| Voir l'historique | `git log --oneline` |
| Voir mes branches | `git branch` |
| Créer une branche et m'y placer | `git checkout -b nom-de-la-branche` |
| Changer de branche | `git checkout nom-de-la-branche` |
| Préparer des fichiers | `git add nom-du-fichier` |
| Enregistrer | `git commit -m "message"` |
| Envoyer sur mon fork | `git push -u origin nom-de-la-branche` |
| Fusionner une branche dans la branche actuelle | `git merge nom-de-la-branche` |

## Erreurs fréquentes

| Message ou problème | Cause probable |
| --- | --- |
| `Permission denied` ou `403` au moment du push | Tu as cloné le dépôt du professeur au lieu de ton fork. Reclone avec ton pseudo. |
| `Author identity unknown` | Configure ton identité : `git config --global user.name "Prénom Nom"` et `git config --global user.email "email@exemple.com"`. |
| Aucun bouton « Compare & pull request » | Ta branche n'a pas été envoyée avec `git push`. |


## Ameliorations
1. The line calling the CSS file was wrong, with 's' and the end of style
2. The line calling the JS file was wrong, with 's' and the end of script
3. The line in the HTML file was wronly write
4. 
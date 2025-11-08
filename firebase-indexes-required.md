# Index Firebase requis pour Wiilloo Backend

## Collection : `epreuves`

### Index composite pour le regroupement dynamique avec pagination

Pour permettre le regroupement par `schoolName` avec pagination cursor-based sans duplication, 
nous avons besoin d'un index composite.

#### Index requis :

**Collection** : `epreuves`
**Champs** :
1. `schoolName` : Ascending
2. `createdAt` : Descending
3. `status` : Ascending (optionnel mais recommandé)

#### Comment créer cet index :

**Option 1 : Via la console Firebase**
1. Allez sur https://console.firebase.google.com/
2. Sélectionnez votre projet
3. Allez dans Firestore Database > Indexes
4. Cliquez sur "Create Index"
5. Collection ID : `epreuves`
6. Ajoutez les champs dans l'ordre suivant :
   - `schoolName` : Ascending
   - `createdAt` : Descending
   - `status` : Ascending
7. Query scope : Collection
8. Cliquez sur "Create"

**Option 2 : Attendre l'erreur et cliquer sur le lien**
Quand vous exécuterez une requête nécessitant cet index, Firebase vous donnera un lien direct
pour créer l'index automatiquement.

**Option 3 : Via firestore.indexes.json**
Créez/modifiez le fichier `firestore.indexes.json` à la racine du projet :

```json
{
  "indexes": [
    {
      "collectionGroup": "epreuves",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "schoolName",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        },
        {
          "fieldPath": "status",
          "order": "ASCENDING"
        }
      ]
    }
  ]
}
```

Puis déployez avec : `firebase deploy --only firestore:indexes`

#### Temps de création

La création de l'index peut prendre de quelques minutes à plusieurs heures selon la taille 
de votre collection. Firebase vous enverra un email quand l'index sera prêt.

#### Pourquoi cet index est nécessaire ?

Sans cet index, Firebase trie uniquement par `createdAt`, ce qui cause des duplications 
lors du regroupement par `schoolName` :
- Les épreuves d'une même école (ex: ISSTAG) peuvent être éparpillées dans le temps
- La pagination `startAfter` récupère de nouvelles épreuves triées par date
- Ces nouvelles épreuves peuvent appartenir à des écoles déjà affichées
- Résultat : duplications de groupes sur plusieurs pages

Avec l'index composite `(schoolName, createdAt)` :
- Les épreuves sont d'abord groupées par école
- Puis triées par date au sein de chaque école
- La pagination `startAfter` garantit qu'on passe à l'école suivante
- Résultat : aucune duplication ✅

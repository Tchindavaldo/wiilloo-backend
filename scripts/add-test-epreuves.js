/**
 * Script pour créer des épreuves de test pour valider la pagination circulaire
 * 
 * Scénario de test :
 * - ISSTAG : 10 épreuves (devrait apparaître sur plusieurs pages)
 * - UDM : 8 épreuves (devrait apparaître sur plusieurs pages)
 * - ESSTIC : 6 épreuves
 * - UCB : 3 épreuves
 * - ENSP : 2 épreuves
 * - FASA : 1 épreuve
 * 
 * Total : 30 épreuves
 * Avec groupsLimit=4 et itemsPerGroup=4 :
 * - Page 1 : ISSTAG(1-4), UDM(1-4), ESSTIC(1-4), UCB(1-3)
 * - Page 2 : ENSP(1-2), FASA(1), ISSTAG(5-8), UDM(5-8) ← Continuation !
 * - Page 3 : ESSTIC(5-6), ISSTAG(9-10)
 */

const { db, collections } = require('../src/config/firebase.config');
const admin = require('firebase-admin');

const testEpreuves = [
  // ISSTAG - 10 épreuves
  ...Array.from({ length: 10 }, (_, i) => ({
    titre: `Épreuve ISSTAG ${i + 1}`,
    description: `Description test ISSTAG ${i + 1}`,
    matiere: 'Mathématiques',
    niveau: 'L3',
    categorie: 'Examen',
    duree: 120,
    bareme: '20',
    schoolName: 'ISSTAG',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (10 - i) * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (10 - i) * 60000))
  })),
  
  // UDM - 8 épreuves
  ...Array.from({ length: 8 }, (_, i) => ({
    titre: `Épreuve UDM ${i + 1}`,
    description: `Description test UDM ${i + 1}`,
    matiere: 'Physique',
    niveau: 'L2',
    categorie: 'TD',
    duree: 90,
    bareme: '20',
    schoolName: 'UDM',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (20 - i) * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (20 - i) * 60000))
  })),
  
  // ESSTIC - 6 épreuves
  ...Array.from({ length: 6 }, (_, i) => ({
    titre: `Épreuve ESSTIC ${i + 1}`,
    description: `Description test ESSTIC ${i + 1}`,
    matiere: 'Informatique',
    niveau: 'L1',
    categorie: 'Examen',
    duree: 180,
    bareme: '20',
    schoolName: 'ESSTIC',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (30 - i) * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (30 - i) * 60000))
  })),
  
  // UCB - 3 épreuves
  ...Array.from({ length: 3 }, (_, i) => ({
    titre: `Épreuve UCB ${i + 1}`,
    description: `Description test UCB ${i + 1}`,
    matiere: 'Chimie',
    niveau: 'L3',
    categorie: 'TP',
    duree: 60,
    bareme: '20',
    schoolName: 'UCB',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (40 - i) * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (40 - i) * 60000))
  })),
  
  // ENSP - 2 épreuves
  ...Array.from({ length: 2 }, (_, i) => ({
    titre: `Épreuve ENSP ${i + 1}`,
    description: `Description test ENSP ${i + 1}`,
    matiere: 'Génie Civil',
    niveau: 'L2',
    categorie: 'Examen',
    duree: 120,
    bareme: '20',
    schoolName: 'ENSP',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (50 - i) * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - (50 - i) * 60000))
  })),
  
  // FASA - 1 épreuve
  {
    titre: 'Épreuve FASA 1',
    description: 'Description test FASA 1',
    matiere: 'Agronomie',
    niveau: 'L1',
    categorie: 'Examen',
    duree: 90,
    bareme: '20',
    schoolName: 'FASA',
    annee: 2024,
    downloadCount: 0,
    fichiers: [],
    createdBy: 'test-script',
    status: 'active',
    corrections: [],
    correctionsCount: 0,
    hasCorrection: false,
    createdAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 60 * 60000)),
    updatedAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 60 * 60000))
  }
];

async function addTestEpreuves() {
  try {
    console.log('🚀 Début de l\'ajout des épreuves de test...\n');
    
    const batch = db.batch();
    let count = 0;
    
    for (const epreuve of testEpreuves) {
      const docRef = db.collection(collections.epreuves).doc();
      batch.set(docRef, epreuve);
      count++;
      
      if (count % 10 === 0) {
        console.log(`📝 ${count}/${testEpreuves.length} épreuves préparées...`);
      }
    }
    
    console.log('\n💾 Enregistrement dans Firebase...');
    await batch.commit();
    
    console.log(`\n✅ ${testEpreuves.length} épreuves de test ajoutées avec succès !\n`);
    console.log('📊 Répartition :');
    console.log('   - ISSTAG : 10 épreuves');
    console.log('   - UDM : 8 épreuves');
    console.log('   - ESSTIC : 6 épreuves');
    console.log('   - UCB : 3 épreuves');
    console.log('   - ENSP : 2 épreuves');
    console.log('   - FASA : 1 épreuve');
    console.log('   Total : 30 épreuves\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de l\'ajout des épreuves:', error);
    process.exit(1);
  }
}

addTestEpreuves();

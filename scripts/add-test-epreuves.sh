#!/bin/bash
# Script pour créer des épreuves de test via l'API REST
# Scénario : ISSTAG(10), UDM(8), ESSTIC(6), UCB(3), ENSP(2), FASA(1)

API_URL="http://localhost:3000/api/epreuves"

echo "🚀 Création de 30 épreuves de test via l'API..."
echo ""

# Fonction pour créer une épreuve
create_epreuve() {
  local school=$1
  local number=$2
  local matiere=$3
  local niveau=$4
  
  curl -s -X POST "$API_URL" \
    -H "Content-Type: application/json" \
    -d "{
      \"titre\": \"Épreuve $school $number\",
      \"description\": \"Test pagination circulaire\",
      \"matiere\": \"$matiere\",
      \"niveau\": \"$niveau\",
      \"categorie\": \"Examen\",
      \"duree\": 120,
      \"bareme\": \"20\",
      \"schoolName\": \"$school\",
      \"annee\": 2024,
      \"status\": \"active\",
      \"createdBy\": \"test-script\"
    }" > /dev/null
  
  echo "✓ Créé: $school épreuve $number"
}

# ISSTAG - 10 épreuves
echo "📚 ISSTAG (10 épreuves)..."
for i in {1..10}; do
  create_epreuve "ISSTAG" $i "Mathématiques" "L3"
  sleep 0.2
done

# UDM - 8 épreuves
echo ""
echo "📚 UDM (8 épreuves)..."
for i in {1..8}; do
  create_epreuve "UDM" $i "Physique" "L2"
  sleep 0.2
done

# ESSTIC - 6 épreuves
echo ""
echo "📚 ESSTIC (6 épreuves)..."
for i in {1..6}; do
  create_epreuve "ESSTIC" $i "Informatique" "L1"
  sleep 0.2
done

# UCB - 3 épreuves
echo ""
echo "📚 UCB (3 épreuves)..."
for i in {1..3}; do
  create_epreuve "UCB" $i "Chimie" "L3"
  sleep 0.2
done

# ENSP - 2 épreuves
echo ""
echo "📚 ENSP (2 épreuves)..."
for i in {1..2}; do
  create_epreuve "ENSP" $i "Génie Civil" "L2"
  sleep 0.2
done

# FASA - 1 épreuve
echo ""
echo "📚 FASA (1 épreuve)..."
create_epreuve "FASA" 1 "Agronomie" "L1"

echo ""
echo "✅ 30 épreuves de test créées avec succès !"
echo ""
echo "📊 Répartition :"
echo "   - ISSTAG : 10 épreuves"
echo "   - UDM : 8 épreuves"
echo "   - ESSTIC : 6 épreuves"
echo "   - UCB : 3 épreuves"
echo "   - ENSP : 2 épreuves"
echo "   - FASA : 1 épreuve"
echo "   Total : 30 épreuves"

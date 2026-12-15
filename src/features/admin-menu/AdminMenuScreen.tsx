import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { installationsVisibles } from "../admin-installations/entreprise";

type Entree = {
  titre: string;
  description: string;
  route?: string; // absent = bientôt disponible
  regieSeulement?: boolean;
};

const MODULES: Entree[] = [
  { titre: "Tableau de bord", description: "Indicateurs clés", route: "/partie4/dashboard" },
  { titre: "Validations", description: "Signatures, commandes, factures", route: "/partie4/validations" },
  { titre: "Chantiers", description: "Supervision des chantiers", route: "/partie4/chantiers" },
  {
    titre: "Installations déléguées",
    description: "Suivi de la livraison au PV",
    route: "/partie4/installations",
    regieSeulement: true,
  },
  { titre: "Devis", description: "Liste, détail, statut, envoi", route: "/partie4/devis" },
  { titre: "Clients", description: "Liste, fiche, création", route: "/partie4/clients" },
  { titre: "SAV", description: "Tickets, statut, priorité, notes", route: "/partie4/sav" },
  { titre: "Utilisateurs", description: "Désactiver, réinitialiser", route: "/partie4/utilisateurs" },
];

const PARTAGES: Entree[] = [
  { titre: "Devis IA", description: "Texte, photo, vocal (partie 2)" },
  { titre: "OCR facture", description: "Lecture de factures (partie 3)" },
  { titre: "OCR bon de livraison", description: "Mise à jour du stock (partie 3)" },
  { titre: "OCR plan", description: "Cotes et surfaces (partie 3)" },
];

export default function AdminMenuScreen() {
  const router = useRouter();
  const [info, setInfo] = useState("");

  const modules = MODULES.filter((m) => !m.regieSeulement || installationsVisibles());

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titre}>Espace administrateur</Text>

      {modules.map((m) => (
        <TouchableOpacity
          key={m.titre}
          style={styles.card}
          onPress={() => router.push(m.route as any)}
        >
          <Text style={styles.nom}>{m.titre}</Text>
          <Text style={styles.sous}>{m.description}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.section}>Modules partagés</Text>
      {PARTAGES.map((m) => (
        <TouchableOpacity
          key={m.titre}
          style={[styles.card, styles.cardPartage]}
          onPress={() => setInfo(`${m.titre} : bientôt disponible.`)}
        >
          <Text style={styles.nom}>{m.titre}</Text>
          <Text style={styles.sous}>{m.description}</Text>
        </TouchableOpacity>
      ))}

      {info ? <Text style={styles.info}>{info}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 60, backgroundColor: "#f4f6f8" },
  titre: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  section: { fontSize: 16, fontWeight: "700", marginTop: 12, marginBottom: 8 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10, elevation: 1 },
  cardPartage: { opacity: 0.75 },
  nom: { fontSize: 15, fontWeight: "700" },
  sous: { fontSize: 13, color: "#666", marginTop: 2 },
  info: { color: "#b45309", marginTop: 8, fontWeight: "600" },
});
import React, { useState } from "react";
import {
  ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { useUsersViewModel } from "./useUsersViewModel";
import { LABELS_ROLE } from "./types";

type Confirmation = { id: string; nom: string; action: "DESACTIVER" | "REACTIVER" | "RESET" };

export default function UsersListScreen() {
  const vm = useUsersViewModel();
  const [conf, setConf] = useState<Confirmation | null>(null);

  const message = (c: Confirmation) =>
    c.action === "DESACTIVER"
      ? `Désactiver le compte de ${c.nom} ?`
      : c.action === "REACTIVER"
      ? `Réactiver le compte de ${c.nom} ?`
      : `Réinitialiser le mot de passe de ${c.nom} ?`;

  const confirmer = async () => {
    if (!conf) return;
    if (conf.action === "RESET") await vm.reinitialiser(conf.id);
    else await vm.basculer(conf.id, conf.action === "REACTIVER");
    setConf(null);
  };

  return (
    <View style={styles.page}>
      <Text style={styles.titre}>Utilisateurs</Text>

      <TextInput
        style={styles.input}
        placeholder="Rechercher (nom, email)"
        value={vm.recherche}
        onChangeText={vm.setRecherche}
      />

      {vm.erreur ? <Text style={styles.erreur}>{vm.erreur}</Text> : null}
      {vm.info ? <Text style={styles.info}>{vm.info}</Text> : null}

      {vm.isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {vm.liste.length === 0 && <Text style={styles.vide}>Aucun utilisateur.</Text>}
          {vm.liste.map((u) => (
            <View key={u.id} style={[styles.card, !u.actif && styles.cardInactif]}>
              <View style={styles.ligne}>
                <Text style={styles.nom}>{u.nom}</Text>
                <Text style={[styles.badge, { backgroundColor: u.actif ? "#16a34a" : "#6b7280" }]}>
                  {u.actif ? "ACTIF" : "DÉSACTIVÉ"}
                </Text>
              </View>
              <Text style={styles.sous}>{u.email}</Text>
              <Text style={styles.sous}>
                {LABELS_ROLE[u.role]} · dernière connexion {u.derniereConnexion}
              </Text>

              {conf?.id === u.id ? (
                <View style={styles.confirm}>
                  <Text style={styles.confirmTxt}>{message(conf)}</Text>
                  <View style={styles.actions}>
                    <TouchableOpacity style={[styles.btn, { backgroundColor: "#dc2626" }]} onPress={confirmer}>
                      <Text style={styles.btnTxt}>Confirmer</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, { backgroundColor: "#6b7280" }]} onPress={() => setConf(null)}>
                      <Text style={styles.btnTxt}>Annuler</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: u.actif ? "#d97706" : "#16a34a" }]}
                    onPress={() => setConf({ id: u.id, nom: u.nom, action: u.actif ? "DESACTIVER" : "REACTIVER" })}
                  >
                    <Text style={styles.btnTxt}>{u.actif ? "Désactiver" : "Réactiver"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, { backgroundColor: "#2563eb" }]}
                    onPress={() => setConf({ id: u.id, nom: u.nom, action: "RESET" })}
                  >
                    <Text style={styles.btnTxt}>Réinit. mot de passe</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f4f6f8", paddingTop: 60 },
  titre: { fontSize: 24, fontWeight: "700", paddingHorizontal: 16, marginBottom: 12 },
  input: { backgroundColor: "#fff", marginHorizontal: 16, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: "#d1d5db" },
  erreur: { color: "#dc2626", marginHorizontal: 16, marginTop: 8 },
  info: { color: "#16a34a", marginHorizontal: 16, marginTop: 8 },
  vide: { color: "#888", textAlign: "center", marginTop: 20 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10, elevation: 1 },
  cardInactif: { opacity: 0.7 },
  ligne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  nom: { fontSize: 15, fontWeight: "700", flex: 1 },
  badge: { color: "#fff", fontSize: 11, fontWeight: "700", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: "hidden" },
  sous: { fontSize: 13, color: "#666", marginTop: 2 },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
  btn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  btnTxt: { color: "#fff", fontWeight: "600", fontSize: 12 },
  confirm: { marginTop: 12, backgroundColor: "#fef3c7", padding: 12, borderRadius: 8 },
  confirmTxt: { fontWeight: "600", color: "#92400e" },
});
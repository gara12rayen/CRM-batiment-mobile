import React, { useCallback } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSavViewModel } from "./useSavViewModel";
import { STATUTS, TicketPriorite } from "./types";

export const COULEURS_PRIORITE: Record<TicketPriorite, string> = {
  BASSE: "#6b7280",
  NORMALE: "#2563eb",
  HAUTE: "#d97706",
  URGENTE: "#dc2626",
};

export default function SavListScreen() {
  const router = useRouter();
  const vm = useSavViewModel();

  useFocusEffect(
    useCallback(() => {
      vm.reload();
    }, [])
  );

  const filtres = ["TOUS", ...STATUTS] as const;

  return (
    <View style={styles.page}>
      <Text style={styles.titre}>SAV</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtres}>
        {filtres.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, vm.filtre === f && styles.chipActive]}
            onPress={() => vm.setFiltre(f)}
          >
            <Text style={[styles.chipTxt, vm.filtre === f && { color: "#fff" }]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {vm.isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16 }}>
          {vm.liste.length === 0 && <Text style={styles.vide}>Aucun ticket.</Text>}
          {vm.liste.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={styles.card}
              onPress={() => router.push(`/partie4/sav/${t.id}` as any)}
            >
              <View style={styles.ligne}>
                <Text style={styles.ref}>{t.reference}</Text>
                <Text style={[styles.badge, { backgroundColor: COULEURS_PRIORITE[t.priorite] }]}>
                  {t.priorite}
                </Text>
              </View>
              <Text style={styles.nom}>{t.titre}</Text>
              <Text style={styles.sous}>{t.client} · {t.chantier} · {t.statut}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#f4f6f8", paddingTop: 60 },
  titre: { fontSize: 24, fontWeight: "700", paddingHorizontal: 16, marginBottom: 12 },
  filtres: { paddingHorizontal: 16, maxHeight: 44 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: "#e5e7eb", marginRight: 8, height: 36 },
  chipActive: { backgroundColor: "#2563eb" },
  chipTxt: { fontSize: 12, fontWeight: "600", color: "#374151" },
  vide: { color: "#888", textAlign: "center", marginTop: 20 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 10, elevation: 1 },
  ligne: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ref: { fontSize: 12, color: "#777", fontWeight: "700" },
  badge: { color: "#fff", fontSize: 11, fontWeight: "700", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: "hidden" },
  nom: { fontSize: 15, fontWeight: "700", marginTop: 4 },
  sous: { fontSize: 13, color: "#666", marginTop: 2 },
});
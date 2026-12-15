import React, { useCallback, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ajouterNote, changerPriorite, changerStatut, getTicket } from "./sav.service";
import { PRIORITES, STATUTS_SUIVANTS, Ticket, TicketStatut } from "./types";

export default function SavDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const [t, setT] = useState<Ticket | undefined>();
  const [note, setNote] = useState("");
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");

  useFocusEffect(
    useCallback(() => {
      getTicket(id).then(setT);
    }, [id])
  );

  if (!t) return <Text style={{ margin: 60 }}>Chargement…</Text>;

  const agir = async (fn: () => Promise<Ticket>, message: string, apres?: () => void) => {
    try {
      setErreur("");
      setT(await fn());
      setInfo(message);
      apres?.();
    } catch (e: any) {
      setInfo("");
      setErreur(e.message);
    }
  };

  const suivants = STATUTS_SUIVANTS[t.statut];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={() => router.back()}>
        <Text style={styles.retour}>← Retour</Text>
      </TouchableOpacity>
      <Text style={styles.ref}>{t.reference}</Text>
      <Text style={styles.titre}>{t.titre}</Text>
      <Text style={styles.sous}>{t.client} · {t.chantier}</Text>

      <View style={styles.card}>
        <Text style={styles.h}>Description</Text>
        <Text>{t.description}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.h}>Statut : {t.statut}</Text>
        {suivants.length === 0 ? (
          <Text style={styles.vide}>Ticket fermé : aucun changement possible.</Text>
        ) : (
          <View style={styles.chips}>
            {suivants.map((s: TicketStatut) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, styles.chipActive]}
                onPress={() => agir(() => changerStatut(t.id, s), `Statut : ${s}`)}
              >
                <Text style={[styles.chipTxt, { color: "#fff" }]}>Passer à {s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.h}>Priorité</Text>
        <View style={styles.chips}>
          {PRIORITES.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.chip, t.priorite === p && styles.chipActive]}
              onPress={() => agir(() => changerPriorite(t.id, p), `Priorité : ${p}`)}
            >
              <Text style={[styles.chipTxt, t.priorite === p && { color: "#fff" }]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h}>Notes internes</Text>
        {t.notes.length === 0 && <Text style={styles.vide}>Aucune note.</Text>}
        {t.notes.map((n) => (
          <View key={n.id} style={{ marginBottom: 8 }}>
            <Text style={styles.meta}>{n.date} · {n.auteur}</Text>
            <Text>{n.texte}</Text>
          </View>
        ))}
        <TextInput
          style={styles.input}
          placeholder="Ajouter une note…"
          value={note}
          onChangeText={setNote}
          multiline
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={() => agir(() => ajouterNote(t.id, note), "Note ajoutée.", () => setNote(""))}
        >
          <Text style={styles.btnTxt}>Ajouter la note</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.h}>Historique des actions</Text>
        {t.historique.map((h) => (
          <Text key={h.id} style={styles.evt}>{h.date} · {h.texte}</Text>
        ))}
      </View>

      {erreur ? <Text style={styles.erreur}>{erreur}</Text> : null}
      {info ? <Text style={styles.info}>{info}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 60, backgroundColor: "#f4f6f8" },
  retour: { fontSize: 16, color: "#2563eb", marginBottom: 12 },
  ref: { fontSize: 12, color: "#777", fontWeight: "700" },
  titre: { fontSize: 22, fontWeight: "700" },
  sous: { color: "#666", marginTop: 4, marginBottom: 10 },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 16, marginBottom: 12 },
  h: { fontSize: 15, fontWeight: "700", marginBottom: 8 },
  vide: { color: "#888" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, backgroundColor: "#e5e7eb" },
  chipActive: { backgroundColor: "#2563eb" },
  chipTxt: { fontSize: 12, fontWeight: "600", color: "#374151" },
  meta: { fontSize: 12, color: "#777" },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, marginTop: 8, minHeight: 60 },
  btn: { backgroundColor: "#16a34a", padding: 10, borderRadius: 8, alignItems: "center", marginTop: 8 },
  btnTxt: { color: "#fff", fontWeight: "600" },
  evt: { fontSize: 13, marginBottom: 4 },
  erreur: { color: "#dc2626", marginBottom: 8 },
  info: { color: "#16a34a", marginBottom: 8 },
});
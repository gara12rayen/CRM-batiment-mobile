
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import * as DocumentPicker from "expo-document-picker";

import { useReceptions } from "@/features/receptions/viewmodels/useReceptions";
import type {
  EcartType,
  ReceptionEcartInput,
  ReceptionInput,
} from "@/features/receptions/models/Commande";
import type { SelectedReceptionFile } from "@/features/receptions/services/receptionsService";

const ECART_TYPES: { value: EcartType; label: string }[] = [
  { value: "MANQUANT", label: "Manquant" },
  { value: "EN_TROP", label: "En trop" },
  { value: "INCONNU", label: "Article inconnu" },
  { value: "ABIME", label: "Abîmé" },
];

export default function ReceptionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const commandeId = Number(id);

  const {
    commande,
    loading,
    saving,
    error,
    loadCommandeDetails,
    enregistrerReception,
  } = useReceptions();

  const [quantites, setQuantites] = useState<Record<string, string>>({});
  const [ecarts, setEcarts] = useState<ReceptionEcartInput[]>([]);
  const [ecartType, setEcartType] = useState<EcartType>("MANQUANT");
  const [ecartLibelle, setEcartLibelle] = useState("");
  const [ecartQuantite, setEcartQuantite] = useState("");
  const [ecartCommentaire, setEcartCommentaire] = useState("");
  const [ecartLigneId, setEcartLigneId] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedFile, setSelectedFile] =
    useState<SelectedReceptionFile | null>(null);

  useEffect(() => {
    if (Number.isInteger(commandeId) && commandeId > 0) {
      void loadCommandeDetails(commandeId);
    }
  }, [commandeId, loadCommandeDetails]);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      if (
        file.mimeType !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")
      ) {
        Alert.alert("Fichier invalide", "Veuillez sélectionner un PDF.");
        return;
      }

      setSelectedFile({
        uri: file.uri,
        name: file.name,
        mimeType: file.mimeType,
      });
    } catch {
      Alert.alert("Erreur", "Impossible de sélectionner le fichier.");
    }
  };

  const ajouterEcart = () => {
    if (!ecartLibelle.trim()) {
      Alert.alert("Information manquante", "Décris l'écart constaté.");
      return;
    }

    const quantity = ecartQuantite.trim()
      ? Number(ecartQuantite.replace(",", "."))
      : undefined;

    if (
      quantity !== undefined &&
      (!Number.isFinite(quantity) || quantity <= 0)
    ) {
      Alert.alert("Quantité invalide", "Saisis une quantité positive.");
      return;
    }

    const nouvelEcart: ReceptionEcartInput = {
      type: ecartType,
      libelle: ecartLibelle.trim(),
      ...(ecartLigneId ? { ligneId: Number(ecartLigneId) } : {}),
      ...(quantity !== undefined ? { quantite: quantity } : {}),
      ...(ecartCommentaire.trim()
        ? { commentaire: ecartCommentaire.trim() }
        : {}),
    };

    setEcarts((current) => [...current, nouvelEcart]);
    setEcartLibelle("");
    setEcartQuantite("");
    setEcartCommentaire("");
    setEcartLigneId("");
  };

  const supprimerEcart = (index: number) => {
    setEcarts((current) => current.filter((_, i) => i !== index));
  };

  const submitReception = async () => {
    if (!commande) return;

    const lignes = commande.lignes
      .map((ligne) => ({
        ligneId: ligne.id,
        quantite: Number(
          (quantites[String(ligne.id)] || "0").replace(",", "."),
        ),
      }))
      .filter((ligne) => ligne.quantite > 0);

    for (const ligne of lignes) {
      const commandeLigne = commande.lignes.find(
        (item) => item.id === ligne.ligneId,
      );

      if (!commandeLigne) continue;

      const restante =
        Number(commandeLigne.quantite) -
        Number(commandeLigne.quantiteRecue);

      if (
        !Number.isFinite(ligne.quantite) ||
        ligne.quantite > restante
      ) {
        Alert.alert(
          "Quantité invalide",
          `La quantité saisie dépasse la quantité restante pour ${commandeLigne.materiauNom}.`,
        );
        return;
      }
    }

    if (lignes.length === 0 && ecarts.length === 0) {
      Alert.alert(
        "Réception vide",
        "Saisis une quantité reçue ou ajoute au moins un écart.",
      );
      return;
    }

    const reception: ReceptionInput = {
      lignes,
      ecarts,
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };

    const receptionId = await enregistrerReception(
      commande.id,
      reception,
      selectedFile ? [selectedFile] : [],
    );

    if (receptionId !== null) {
      Alert.alert(
        "Réception enregistrée",
        "La réception a été envoyée au bureau.",
        [{ text: "OK", onPress: () => router.back() }],
      );
    }
  };

  if (loading && !commande) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0284c7" />
        <Text style={styles.muted}>Chargement de la commande...</Text>
      </View>
    );
  }

  if (!commande) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || "Commande introuvable."}
        </Text>
        <Pressable
          style={styles.button}
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>← Retour aux réceptions</Text>
      </Pressable>

      <Text style={styles.title}>Commande {commande.reference}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Informations</Text>
        <Text style={styles.info}>
          Fournisseur : {commande.fournisseur.nom}
        </Text>
        <Text style={styles.info}>
          Statut : {commande.statutLivraison}
        </Text>
        {commande.chantier ? (
          <Text style={styles.info}>
            Chantier : {commande.chantier.reference}
          </Text>
        ) : null}
        <Text style={styles.info}>
          Livraison prévue :{" "}
          {commande.dateLivraisonPrevue
            ? new Date(commande.dateLivraisonPrevue).toLocaleDateString("fr-FR")
            : "Non définie"}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Articles de la commande</Text>

      {commande.lignes.map((ligne) => {
        const restante = Math.max(
          0,
          Number(ligne.quantite) - Number(ligne.quantiteRecue),
        );

        return (
          <View key={ligne.id} style={styles.card}>
            <Text style={styles.lineTitle}>{ligne.materiauNom}</Text>
            <Text style={styles.info}>
              Quantité commandée : {Number(ligne.quantite)} {ligne.unite}
            </Text>
            <Text style={styles.info}>
              Déjà reçue : {Number(ligne.quantiteRecue)} {ligne.unite}
            </Text>
            <Text style={styles.remaining}>
              Restante : {restante} {ligne.unite}
            </Text>

            {restante > 0 ? (
              <>
                <Text style={styles.inputLabel}>Quantité reçue maintenant</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  placeholder="Exemple : 5"
                  value={quantites[String(ligne.id)] || ""}
                  onChangeText={(value) =>
                    setQuantites((current) => ({
                      ...current,
                      [String(ligne.id)]: value,
                    }))
                  }
                />
              </>
            ) : (
              <Text style={styles.complete}>Quantité entièrement reçue</Text>
            )}
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>Signaler un écart</Text>

      <View style={styles.card}>
        <Text style={styles.inputLabel}>Type d'écart</Text>

        <View style={styles.typeContainer}>
          {ECART_TYPES.map((type) => (
            <Pressable
              key={type.value}
              style={[
                styles.typeButton,
                ecartType === type.value && styles.typeButtonActive,
              ]}
              onPress={() => setEcartType(type.value)}
            >
              <Text
                style={[
                  styles.typeText,
                  ecartType === type.value && styles.typeTextActive,
                ]}
              >
                {type.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.inputLabel}>Article concerné (facultatif)</Text>
        <View style={styles.typeContainer}>
          <Pressable
            style={[
              styles.typeButton,
              !ecartLigneId && styles.typeButtonActive,
            ]}
            onPress={() => setEcartLigneId("")}
          >
            <Text
              style={[
                styles.typeText,
                !ecartLigneId && styles.typeTextActive,
              ]}
            >
              Aucun
            </Text>
          </Pressable>

          {commande.lignes.map((ligne) => (
            <Pressable
              key={ligne.id}
              style={[
                styles.typeButton,
                ecartLigneId === String(ligne.id) &&
                  styles.typeButtonActive,
              ]}
              onPress={() => setEcartLigneId(String(ligne.id))}
            >
              <Text
                style={[
                  styles.typeText,
                  ecartLigneId === String(ligne.id) &&
                    styles.typeTextActive,
                ]}
              >
                {ligne.materiauNom}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.inputLabel}>Description de l'écart</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Deux sacs endommagés"
          value={ecartLibelle}
          onChangeText={setEcartLibelle}
        />

        <Text style={styles.inputLabel}>Quantité concernée (facultatif)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Quantité"
          value={ecartQuantite}
          onChangeText={setEcartQuantite}
        />

        <Text style={styles.inputLabel}>Commentaire (facultatif)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          multiline
          placeholder="Détails supplémentaires..."
          value={ecartCommentaire}
          onChangeText={setEcartCommentaire}
        />

        <Pressable style={styles.secondaryButton} onPress={ajouterEcart}>
          <Text style={styles.secondaryButtonText}>+ Ajouter cet écart</Text>
        </Pressable>
      </View>

      {ecarts.length > 0 ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Écarts ajoutés ({ecarts.length})
          </Text>

          {ecarts.map((ecart, index) => (
            <View key={`${index}-${ecart.type}`} style={styles.ecartRow}>
              <View style={styles.ecartContent}>
                <Text style={styles.lineTitle}>
                  {ECART_TYPES.find((item) => item.value === ecart.type)?.label}
                </Text>
                <Text style={styles.info}>{ecart.libelle}</Text>
              </View>
              <Pressable onPress={() => supprimerEcart(index)}>
                <Text style={styles.deleteText}>Supprimer</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Bon de livraison</Text>
        <Text style={styles.muted}>
          Tu peux joindre le bon de livraison au format PDF.
        </Text>

        <Pressable style={styles.secondaryButton} onPress={pickFile}>
          <Text style={styles.secondaryButtonText}>
            {selectedFile ? "Changer le PDF" : "Choisir un PDF"}
          </Text>
        </Pressable>

        {selectedFile ? (
          <Text style={styles.fileName}>Fichier : {selectedFile.name}</Text>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Notes générales</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          multiline
          placeholder="Ajouter une remarque sur la livraison..."
          value={notes}
          onChangeText={setNotes}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.button, saving && styles.disabledButton]}
        onPress={() => void submitReception()}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Enregistrer la réception</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fa",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#f4f7fa",
  },
  back: {
    color: "#0284c7",
    fontWeight: "600",
    marginBottom: 16,
  },
  title: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 18,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 12,
  },
  lineTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 8,
  },
  info: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 6,
  },
  remaining: {
    color: "#0369a1",
    fontWeight: "bold",
    marginTop: 3,
  },
  complete: {
    color: "#15803d",
    fontWeight: "600",
    marginTop: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginTop: 12,
    marginBottom: 7,
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: "#0f172a",
  },
  multiline: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeButton: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 4,
  },
  typeButtonActive: {
    backgroundColor: "#e0f2fe",
    borderColor: "#0284c7",
  },
  typeText: {
    fontSize: 12,
    color: "#475569",
  },
  typeTextActive: {
    color: "#0369a1",
    fontWeight: "bold",
  },
  secondaryButton: {
    backgroundColor: "#e0f2fe",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 14,
  },
  secondaryButtonText: {
    color: "#0369a1",
    fontWeight: "bold",
  },
  fileName: {
    color: "#334155",
    fontSize: 13,
    marginTop: 10,
  },
  ecartRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 10,
    marginTop: 8,
    gap: 10,
  },
  ecartContent: {
    flex: 1,
  },
  deleteText: {
    color: "#dc2626",
    fontSize: 12,
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#0284c7",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.6,
  },
  muted: {
    color: "#64748b",
    fontSize: 13,
    marginTop: 5,
  },
  error: {
    color: "#dc2626",
    marginVertical: 10,
    textAlign: "center",
  },
});

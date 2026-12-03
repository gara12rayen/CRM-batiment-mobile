import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { Icone } from "@/shared/ui/Icone";
import { texteHeures } from "@/features/heures/models/Pointage";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { MotifModal } from "@/shared/components/MotifModal";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { formatDate } from "@/shared/utils/format";
import { useValidationHeures } from "../viewmodels/useValidationHeures";
import { v } from "./styles";

/** Hours of the sous-traitants: choose several, validate at once; refuse one with a reason. */
export function HeuresAValider() {
  const vm = useValidationHeures();
  const [refus, setRefus] = useState<number | null>(null);
  const occupe = vm.enCours !== null;

  if (vm.chargement) return <ActivityIndicator color={colors.rubrique.chantier.fort} />;

  return (
    <View style={v.bloc}>
      <RetourMessage retour={vm.retour} />
      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}
      {!vm.pointages.length && !vm.erreur ? (
        <Text style={v.vide}>Aucune heure à valider.</Text>
      ) : null}
      {vm.pointages.length ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => vm.selection.toutBasculer(vm.pointages.map((p) => p.id))}
        >
          <Text style={v.lien}>Tout sélectionner / désélectionner</Text>
        </Pressable>
      ) : null}
      {vm.pointages.map((p) => {
        const choisi = vm.selection.estChoisi(p.id);
        return (
          <Pressable
            key={p.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: choisi }}
            onPress={() => vm.selection.basculer(p.id)}
            style={[v.carte, choisi && v.carteChoisie]}
          >
            <View style={v.ligne}>
              <Text style={v.titre}>
                {p.sousTraitant.nom} · {texteHeures(p.heures)}
              </Text>
              <Icone nom={choisi ? "checkbox" : "square"} actif={choisi} taille={22} couleur={choisi ? colors.brand[700] : colors.text.muted} />
            </View>
            <Text style={v.muted}>
              {formatDate(p.date)} · {p.chantier.reference}
              {p.tache ? ` · ${p.tache.libelle}` : ""}
            </Text>
            {p.commentaire ? <Text style={v.texte}>{p.commentaire}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={occupe}
              onPress={() => setRefus(p.id)}
              hitSlop={6}
            >
              <Text style={v.danger}>Refuser</Text>
            </Pressable>
          </Pressable>
        );
      })}
      {vm.selection.nombre ? (
        <Pressable
          accessibilityRole="button"
          disabled={occupe}
          onPress={() => void vm.valider()}
          style={[v.bouton, v.primaire, occupe && v.attenue]}
        >
          <Text style={v.primaireTexte}>
            {vm.enCours === "valider"
              ? "Validation…"
              : `Valider la sélection (${vm.selection.nombre})`}
          </Text>
        </Pressable>
      ) : null}
      <MotifModal
        visible={refus !== null}
        enCours={vm.enCours === "refuser"}
        titre="Refuser ces heures"
        bouton="Refuser"
        placeholder="Pas présent ce jour-là…"
        max={500}
        onFermer={() => setRefus(null)}
        onConfirmer={async (motif) => {
          if (refus !== null && (await vm.refuser(refus, motif))) setRefus(null);
        }}
      />
    </View>
  );
}

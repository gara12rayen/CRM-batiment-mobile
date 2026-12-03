import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { Icone } from "@/shared/ui/Icone";
import { MOMENTS } from "@/features/photos-rapports/models/PhotosRapports";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { MotifModal } from "@/shared/components/MotifModal";
import { RetourMessage } from "@/shared/components/RetourMessage";
import { PhotoApi } from "@/shared/media/FichierApi";
import { confirmer } from "@/shared/utils/dialogues";
import { formatDate, fullName } from "@/shared/utils/format";
import { useValidationChantier } from "../viewmodels/useValidationChantier";
import { v } from "./styles";

const moment = (m: string) => MOMENTS.find((x) => x.value === m)?.label ?? m;

/**
 * Photos (choose several: validate = shown to the client, or not kept with a reason) or reports
 * (validate = task progress applied, or send back with a comment) of one job site.
 */
export function ChantierAValider({
  chantierId,
  quoi,
}: {
  chantierId: number;
  quoi: "photos" | "rapports";
}) {
  const vm = useValidationChantier(chantierId);
  const [masquer, setMasquer] = useState(false);
  const [renvoi, setRenvoi] = useState<number | null>(null);
  const occupe = vm.enCours !== null;

  if (vm.chargement) return <ActivityIndicator color={colors.rubrique.chantier.fort} />;

  return (
    <View style={v.bloc}>
      <RetourMessage retour={vm.retour} />
      {vm.erreur ? <ErrorMessage message={vm.erreur} /> : null}

      {quoi === "photos" ? (
        <>
          {!vm.photos.length && !vm.erreur ? (
            <Text style={v.vide}>Aucune photo à valider.</Text>
          ) : null}
          {vm.photos.length ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => vm.selection.toutBasculer(vm.photos.map((p) => p.id))}
            >
              <Text style={v.lien}>Tout sélectionner / désélectionner</Text>
            </Pressable>
          ) : null}
          {vm.photos.map((p) => {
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
                  <PhotoApi
                    fichier={{ id: p.fichierId, nom: `photo-${p.fichierId}.jpg` }}
                    taille={88}
                  />
                  <View style={v.infos}>
                    <Text style={v.titre}>
                      {p.tache.libelle} · {moment(p.moment)}
                    </Text>
                    <Text style={v.muted}>
                      {fullName(p.auteur)} · {formatDate(p.date)}
                    </Text>
                    {p.commentaire ? <Text style={v.texte}>{p.commentaire}</Text> : null}
                  </View>
                  <Icone nom={choisi ? "checkbox" : "square"} actif={choisi} taille={22} couleur={choisi ? colors.brand[700] : colors.text.muted} />
                </View>
              </Pressable>
            );
          })}
          {vm.selection.nombre ? (
            <View style={v.actions}>
              <Pressable
                accessibilityRole="button"
                disabled={occupe}
                onPress={() => void vm.validerPhotos()}
                style={[v.bouton, v.primaire, occupe && v.attenue]}
              >
                <Text style={v.primaireTexte}>Valider ({vm.selection.nombre})</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={occupe}
                onPress={() => setMasquer(true)}
                style={[v.bouton, v.outline, occupe && v.attenue]}
              >
                <Text style={v.danger}>Ne pas retenir</Text>
              </Pressable>
            </View>
          ) : null}
        </>
      ) : (
        <>
          {!vm.rapports.length && !vm.erreur ? (
            <Text style={v.vide}>Aucun rapport à valider.</Text>
          ) : null}
          {vm.rapports.map((r) => (
            <View key={r.id} style={v.carte}>
              <Text style={v.titre}>
                {fullName(r.auteur)} · {formatDate(r.createdAt)}
              </Text>
              {r.tache ? (
                <Text style={v.muted}>
                  {r.tache.libelle}
                  {r.avancement !== null ? ` · avancement déclaré : ${r.avancement} %` : ""}
                </Text>
              ) : null}
              <Text style={v.texte}>{r.contenu}</Text>
              {r.photos.length ? (
                <View style={v.photos}>
                  {r.photos.map((ph) => (
                    <PhotoApi key={ph.id} fichier={ph} taille={72} />
                  ))}
                </View>
              ) : null}
              <View style={v.actions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={occupe}
                  onPress={() =>
                    confirmer({
                      titre: "Valider ce rapport ?",
                      message:
                        r.tache && r.avancement !== null
                          ? `L’avancement de « ${r.tache.libelle} » passera à ${r.avancement} % (s’il est plus haut).`
                          : "Le rapport sera validé.",
                      libelle: "Valider",
                      onConfirmer: () => void vm.validerRapport(r.id),
                    })
                  }
                  style={[v.bouton, v.primaire, occupe && v.attenue]}
                >
                  <Text style={v.primaireTexte}>
                    {vm.enCours === `rapport-${r.id}` ? "…" : "Valider"}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={occupe}
                  onPress={() => setRenvoi(r.id)}
                  style={[v.bouton, v.outline, occupe && v.attenue]}
                >
                  <Text style={v.danger}>Renvoyer</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </>
      )}

      <MotifModal
        visible={masquer}
        enCours={vm.enCours === "photos/masquer"}
        titre="Ne pas retenir ces photos"
        bouton="Ne pas retenir"
        placeholder="Photo floue, mauvaise tâche…"
        max={300}
        onFermer={() => setMasquer(false)}
        onConfirmer={async (motif) => {
          if (await vm.masquerPhotos(motif)) setMasquer(false);
        }}
      />
      <MotifModal
        visible={renvoi !== null}
        enCours={renvoi !== null && vm.enCours === `rapport-${renvoi}`}
        titre="Renvoyer le rapport"
        bouton="Renvoyer au sous-traitant"
        placeholder="Ce qui est à reprendre…"
        max={2000}
        onFermer={() => setRenvoi(null)}
        onConfirmer={async (commentaire) => {
          if (renvoi !== null && (await vm.renvoyerRapport(renvoi, commentaire))) setRenvoi(null);
        }}
      />
    </View>
  );
}

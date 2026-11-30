import { useEffect, useRef, useState } from "react";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { getErrorMessage } from "@/core/api/api-client";
import type { FichierLocal } from "./media.service";
import { DUREE_MAX_SECONDES, etatDuree, mmss } from "./vocal";

export { DUREE_MAX_SECONDES } from "./vocal";

export type EnregistrementTermine = { fichier: FichierLocal; dureeSecondes: number };

type Options = {
  /** Longest recording; at the limit the recording stops by itself and is kept. */
  dureeMax?: number;
  /** Called with the file once the recording is over (button or limit). */
  onTermine: (e: EnregistrementTermine) => void;
};

/**
 * Voice recording (expo-audio), M4A on iPhone and Android (accepted by the API).
 * Record, pause / resume in the same file, stop; the duration comes from the recorder itself
 * (pauses excluded). Microphone refused → `refus` (the view shows AutorisationRefusee).
 */
export function useEnregistreurVocal({ dureeMax = DUREE_MAX_SECONDES, onTermine }: Options) {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const etat = useAudioRecorderState(recorder, 250);
  const [enCours, setEnCours] = useState(false);
  const [enPause, setEnPause] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [refus, setRefus] = useState(false);
  const arretEnCours = useRef(false);
  const termine = useRef(onTermine);
  termine.current = onTermine;

  const secondes = enCours ? Math.floor((etat.durationMillis ?? 0) / 1000) : 0;
  const duree = etatDuree(secondes, dureeMax);

  async function demarrer() {
    setErreur(null);
    setMessage(null);
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        setRefus(true);
        return;
      }
      setRefus(false);
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setEnCours(true);
      setEnPause(false);
    } catch (e) {
      setErreur(getErrorMessage(e, "Impossible de démarrer l’enregistrement."));
    }
  }

  function pause() {
    if (!enCours || enPause) return;
    recorder.pause();
    setEnPause(true);
  }

  function reprendre() {
    if (!enCours || !enPause) return;
    recorder.record();
    setEnPause(false);
  }

  async function arreter(parLimite = false) {
    if (!enCours || arretEnCours.current) return;
    arretEnCours.current = true;
    const dureeSecondes = Math.max(1, Math.min(dureeMax, secondes));
    try {
      await recorder.stop();
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false });
      const uri = recorder.uri;
      if (!uri) {
        setErreur("Aucun enregistrement. Réessayez.");
        return;
      }
      if (parLimite)
        setMessage(`Durée maximale atteinte (${mmss(dureeMax)}) : enregistrement arrêté et gardé.`);
      termine.current({
        fichier: { uri, nom: `note-${Date.now()}.m4a`, type: "audio/mp4" },
        dureeSecondes,
      });
    } catch (e) {
      setErreur(getErrorMessage(e, "Impossible d’arrêter l’enregistrement."));
    } finally {
      setEnCours(false);
      setEnPause(false);
      arretEnCours.current = false;
    }
  }

  // Automatic stop at the limit
  useEffect(() => {
    if (enCours && duree.atteinte) void arreter(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- arreter reads the current state
  }, [enCours, duree.atteinte]);

  return {
    enCours,
    enPause,
    secondes,
    dureeMax,
    ...duree,
    erreur,
    message,
    refus,
    demarrer,
    pause,
    reprendre,
    arreter: () => arreter(false),
  };
}

# FICHE TECHNIQUE : Module Note Vocale
**Socle Outils Communs — Binôme 1B (Mohamed)**  
**Dépôt :** `CRM-batiment-mobile` • **Branche :** `feature/socle-outils-communs`  
**Destinataires :** Partie 2 (Prospects/Clients), Partie 3 (Chantiers/Travaux), Partie 4 (Devis/SAV)

---

## 1. Présentation du module

Le module `src/shared/voice-note/` permet aux artisans et conducteurs de travaux d'enregistrer rapidement des notes vocales sur le terrain (comptes-rendus de visite prospect, anomalies chantier, consignes SAV).

### Fonctionnalités incluses :
- **Enregistrement complet** : Démarrer, mettre en pause, reprendre et arrêter l'enregistrement.
- **Compteur temps réel & temps restant** : Affichage `MM:SS`, barre de progression colorée (vert $\rightarrow$ orange $\rightarrow$ rouge à 85%).
- **Arrêt automatique à la limite maximale** (5 minutes par défaut) avec message informatif et sauvegarde automatique.
- **Lecteur de réécoute intégré** : Contrôles Play / Pause / Stop et barre de progression.
- **Mode simulation (« version d'essai » CDC)** : Note vocale d'essai de 8 secondes disponible sans matériel audio.
- **Passerelle Envoi Différé Hors-Ligne (Module 4)** : Enregistrement dans la file persistante avec champ multipart `audio`.

---

## 2. Exemple d'intégration

```tsx
import React from "react";
import { View, Button } from "react-native";
import {
  useVoiceNote,
  RecorderControls,
  PlaybackPlayer,
} from "@/shared/voice-note";

export function ChantierVoiceNoteScreen({ chantierId }: { chantierId: string }) {
  const {
    state,
    voiceNote,
    recordingProgress,
    playbackProgress,
    limitReachedMessage,
    maxDurationMs,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    startPlayback,
    pausePlayback,
    stopPlayback,
    sendToOfflineQueue,
  } = useVoiceNote({
    maxDurationMs: 5 * 60 * 1000, // 5 minutes max
    autoStopAtLimit: true,
  });

  return (
    <View style={{ flex: 1 }}>
      <RecorderControls
        state={state}
        recordingProgress={recordingProgress}
        maxDurationMs={maxDurationMs}
        onStart={startRecording}
        onPause={pauseRecording}
        onResume={resumeRecording}
        onStop={stopRecording}
      />

      {voiceNote && (
        <>
          <PlaybackPlayer
            voiceNote={voiceNote}
            state={state}
            playbackProgress={playbackProgress}
            onPlay={startPlayback}
            onPause={pausePlayback}
            onStop={stopPlayback}
          />
          <Button
            title="Envoyer la note vocale"
            onPress={() => sendToOfflineQueue(chantierId)}
          />
        </>
      )}
    </View>
  );
}
```

---

## 3. Écran de test dédié
- **Bouton d'en-tête :** `🎙️ Audio`
- **Route directe :** `/voice-note-test`

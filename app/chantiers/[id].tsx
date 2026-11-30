import { useLocalSearchParams } from "expo-router";

import { ChantierDetailView } from "@/features/chantiers/views/ChantierDetailView";

export default function ChantierDetailsRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const chantierId = Number(id);

  return <ChantierDetailView chantierId={chantierId} />;
}

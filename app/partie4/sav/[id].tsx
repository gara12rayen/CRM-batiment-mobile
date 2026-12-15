import { useLocalSearchParams } from "expo-router";
import SavDetailScreen from "../../../src/features/admin-sav/SavDetailScreen";

export default function SavDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SavDetailScreen id={String(id)} />;
}
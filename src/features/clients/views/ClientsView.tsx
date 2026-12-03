import { useCallback, useEffect, useMemo, useState } from "react";
import { EtatVide } from "@/shared/ui/EtatVide";
import { SqueletteListe } from "@/shared/ui/Squelette";
import { taille } from "@/core/theme/taille";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Pressable } from "@/shared/ui/Pressable";
import { Text } from "@/shared/ui/Text";
import { useRouter } from "expo-router";

import type { Client } from "../models/Client";
import { getClients } from "../services/clients.service";
import { Input } from "@/shared/components/Input";
import { Loading } from "@/shared/components/Loading";
import { ErrorMessage } from "@/shared/components/ErrorMessage";
import { useAuth } from "@/features/auth/context/AuthContext";
import { permissions } from "@/features/auth/utils/permissions";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { Apparition } from "@/shared/ui/Apparition";
import { LigneFeuille } from "@/shared/ui/Feuille";
import { IconeBouton } from "@/shared/ui/IconeBouton";
import { Puce } from "@/shared/ui/Puce";

const PAGE_SIZE = 20;

type TypeFilter = "TOUS" | "PARTICULIER" | "PROFESSIONNEL";
type StatusFilter = "TOUS" | "PROSPECT" | "QUALIFIE" | "CLIENT";

function getClientName(client: Client): string {
  if (client.typeClient === "PARTICULIER") {
    return [client.prenom, client.nom].filter(Boolean).join(" ");
  }

  return client.nom;
}

function getStatusLabel(status: Client["statut"]): string {
  switch (status) {
    case "CLIENT":
      return "Client";
    case "QUALIFIE":
      return "Qualifié";
    default:
      return "Prospect";
  }
}

export function ClientsView() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();

  const canReadClients = user !== null && permissions.canReadClients(user.role);
  const canManageClients = user !== null && permissions.canAccessCommercial(user.role);

  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("TOUS");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("TOUS");
  const [sortDescending, setSortDescending] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadClients = useCallback(
    async (pageNumber: number, searchValue: string, append = false) => {
      if (!canReadClients) return;

      try {
        setError(null);

        const response = await getClients({
          page: pageNumber,
          limit: PAGE_SIZE,
          search: searchValue,
        });

        setClients((previous) => (append ? [...previous, ...response.data] : response.data));

        setPage(response.meta.page);
        setTotalPages(response.meta.totalPages);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Impossible de charger les clients.");
      }
    },
    [canReadClients],
  );

  useEffect(() => {
    let active = true;

    if (isAuthLoading) {
      return () => {
        active = false;
      };
    }

    if (!canReadClients) {
      return () => {
        active = false;
      };
    }

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await getClients({
          page: 1,
          limit: PAGE_SIZE,
          search,
        });

        if (!active) return;

        setClients(response.data);
        setPage(response.meta.page);
        setTotalPages(response.meta.totalPages);
        setError(null);
      } catch (err) {
        if (!active) return;

        setError(err instanceof Error ? err.message : "Impossible de charger les clients.");
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, isAuthLoading, canReadClients]);

  const handleRefresh = useCallback(async () => {
    if (!canReadClients) return;

    setRefreshing(true);

    try {
      await loadClients(1, search);
    } finally {
      setRefreshing(false);
    }
  }, [canReadClients, loadClients, search]);

  const handleLoadMore = useCallback(async () => {
    if (!canReadClients || loadingMore || loading || page >= totalPages) {
      return;
    }

    setLoadingMore(true);

    try {
      await loadClients(page + 1, search, true);
    } finally {
      setLoadingMore(false);
    }
  }, [canReadClients, loadingMore, loading, page, totalPages, loadClients, search]);

  const filteredClients = useMemo(() => {
    let result = [...clients];

    if (typeFilter !== "TOUS") {
      result = result.filter((client) => client.typeClient === typeFilter);
    }

    if (statusFilter !== "TOUS") {
      result = result.filter((client) => client.statut === statusFilter);
    }

    result.sort((a, b) => {
      const nameA = getClientName(a).toLocaleLowerCase();
      const nameB = getClientName(b).toLocaleLowerCase();

      return sortDescending ? nameB.localeCompare(nameA) : nameA.localeCompare(nameB);
    });

    return result;
  }, [clients, typeFilter, statusFilter, sortDescending]);

  const openClient = (id: number) => {
    if (!canReadClients) return;

    router.push({
      pathname: "/clients/[id]",
      params: { id: String(id) },
    });
  };

  const openCreateForm = () => {
    if (!canManageClients) return;

    router.push("/clients/create");
  };

  const renderFilter = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable
      key={label}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.filterChip, selected && styles.filterChipSelected]}
    >
      <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{label}</Text>
    </Pressable>
  );

  /** One client as a row of the sheet: name, kind and contact, status badge. */
  const renderClient = ({ item, index }: { item: Client; index: number }) => {
    const isProfessional = item.typeClient === "PROFESSIONNEL";
    const ton =
      item.statut === "CLIENT" ? "succes" : item.statut === "QUALIFIE" ? "info" : "afaire";
    const contact = [item.telephone, item.email].filter(Boolean).join(" · ");
    return (
      <Apparition index={index}>
        <LigneFeuille
          premier={index === 0}
          dernier={index === filteredClients.length - 1}
          titre={getClientName(item)}
          detail={`${isProfessional ? "Professionnel" : "Particulier"}${contact ? ` · ${contact}` : ""}${
            item.adresseClient ? `\n${item.adresseClient}` : ""
          }`}
          badge={<Puce texte={getStatusLabel(item.statut)} ton={ton} />}
          onPress={() => openClient(item.id)}
          accessibilityLabel={`Voir la fiche de ${getClientName(item)}`}
        />
      </Apparition>
    );
  };

  // Vérifications après tous les hooks pour respecter les règles React.
  if (isAuthLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={colors.brand[700]} />
      </View>
    );
  }

  if (!user || !canReadClients) {
    return (
      <View style={styles.accessDeniedContainer}>
        <Text style={styles.title}>Accès non autorisé</Text>
        <Text style={styles.subtitle}>Vous n'avez pas accès à la gestion des clients.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.subtitle}>
          {canManageClients ? "Vos clients et prospects" : "Les clients de vos chantiers"}
        </Text>

        {canManageClients && (
          <Pressable style={styles.addButton} onPress={openCreateForm} accessibilityRole="button">
            <IconeBouton libelle="Ajouter" texteStyle={styles.addButtonText} />
            <Text style={styles.addButtonText}>Ajouter</Text>
          </Pressable>
        )}
      </View>

      <Input
        value={search}
        onChangeText={setSearch}
        placeholder="Nom, téléphone, email..."
        autoCapitalize="none"
        style={styles.searchInput}
      />

      <View style={styles.filtersSection}>
        <Text style={styles.filterTitle}>Type de client</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {renderFilter("Tous", typeFilter === "TOUS", () => setTypeFilter("TOUS"))}
          {renderFilter("Particuliers", typeFilter === "PARTICULIER", () =>
            setTypeFilter("PARTICULIER"),
          )}
          {renderFilter("Professionnels", typeFilter === "PROFESSIONNEL", () =>
            setTypeFilter("PROFESSIONNEL"),
          )}
        </ScrollView>

        <Text style={styles.filterTitle}>Statut</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
        >
          {renderFilter("Tous", statusFilter === "TOUS", () => setStatusFilter("TOUS"))}
          {renderFilter("Prospects", statusFilter === "PROSPECT", () =>
            setStatusFilter("PROSPECT"),
          )}
          {renderFilter("Qualifiés", statusFilter === "QUALIFIE", () =>
            setStatusFilter("QUALIFIE"),
          )}
          {renderFilter("Clients", statusFilter === "CLIENT", () => setStatusFilter("CLIENT"))}
        </ScrollView>
      </View>

      <View style={styles.resultsRow}>
        <Text style={styles.resultsText}>{filteredClients.length} client(s) affiché(s)</Text>

        <Pressable
          style={styles.sortButton}
          onPress={() => setSortDescending((previous) => !previous)}
          accessibilityRole="button"
          accessibilityLabel="Modifier le tri alphabétique"
        >
          <Text style={styles.sortText}>{sortDescending ? "Z → A" : "A → Z"}</Text>
        </Pressable>
      </View>

      {error ? <ErrorMessage message={error} /> : null}

      {loading ? (
        <View style={styles.listContent}>
          <SqueletteListe />
        </View>
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderClient}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <EtatVide
              icone="people"
              titre="Aucun client trouvé"
              texte="Vérifiez la recherche, ou ajoutez le client : son SIRET remplit la fiche."
              action={
                canManageClients
                  ? { libelle: "Nouveau client", onPress: openCreateForm }
                  : undefined
              }
            />
          }
          ListFooterComponent={loadingMore ? <Loading /> : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.DEFAULT,
    paddingHorizontal: spacing.md,
    paddingTop: 4,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  accessDeniedContainer: {
    flex: 1,
    backgroundColor: colors.background.DEFAULT,
    padding: spacing.lg,
    justifyContent: "center",
    alignItems: "center",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: taille.titre,
    fontWeight: "700",
    color: colors.text.DEFAULT,
  },
  subtitle: {
    flex: 1,
    fontSize: taille.corps,
    color: colors.text.muted,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.brand[700],
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginLeft: spacing.sm,
  },
  addButtonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: taille.petit,
  },
  searchInput: {
    marginBottom: spacing.md,
  },
  filtersSection: {
    backgroundColor: colors.surface.DEFAULT,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    marginBottom: spacing.md,
  },
  filterTitle: {
    fontSize: taille.petit,
    fontWeight: "700",
    color: colors.text.DEFAULT,
    marginBottom: spacing.sm,
  },
  filtersContainer: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    backgroundColor: colors.surface.muted,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
  },
  filterChipSelected: {
    backgroundColor: colors.brand[100],
    borderColor: colors.brand[700],
  },
  filterText: {
    fontSize: taille.legende,
    color: colors.text.muted,
    fontWeight: "500",
  },
  filterTextSelected: {
    color: colors.brand[900],
    fontWeight: "700",
  },
  resultsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  resultsText: {
    fontSize: taille.petit,
    color: colors.text.muted,
    fontWeight: "600",
  },
  sortButton: {
    backgroundColor: colors.surface.DEFAULT,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: spacing.md,
  },
  sortText: {
    fontSize: taille.petit,
    color: colors.brand[700],
    fontWeight: "700",
  },
  listContent: {
    paddingBottom: spacing["3xl"],
    flexGrow: 1,
  },
  emptyText: {
    textAlign: "center",
    color: colors.text.muted,
    marginTop: spacing.xl,
  },
});

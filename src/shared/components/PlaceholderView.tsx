import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";
import { spacing } from "@/core/theme/spacing";
import { typography } from "@/core/theme/typography";

type PlaceholderViewProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PlaceholderView({
  title,
  description,
  children,
}: PlaceholderViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
    backgroundColor: colors.background.DEFAULT,
  },
  title: {
    ...typography.title,
    color: colors.text.DEFAULT,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.text.muted,
  },
});


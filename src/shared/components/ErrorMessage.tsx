import { StyleSheet } from "react-native";
import { Text } from "@/shared/ui/Text";
import { colors } from "@/core/theme/colors";

type ErrorMessageProps = {
  message: string;
};

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <Text accessibilityRole="alert" style={styles.message}>
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: {
    color: colors.status.errorText,
    backgroundColor: colors.status.errorSoft,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontWeight: "600",
  },
});


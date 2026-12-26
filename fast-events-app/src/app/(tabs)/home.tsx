import { StyleSheet, Text, View } from "react-native";

import { AuthenticatedTabScreen } from "@/components/authenticated-tab-screen";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";

export default function HomeTab() {
  const { colors } = useTheme();
  const { session } = useAuth();

  return (
    <AuthenticatedTabScreen>
      <View style={styles.placeholder}>
        <Text style={[styles.welcome, { color: colors.text }]}>
          Welcome, {session?.user.username}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Discover events happening around you.
        </Text>
      </View>
    </AuthenticatedTabScreen>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  welcome: {
    fontSize: 24,
    fontWeight: "800",
  },
  description: {
    fontSize: 16,
    marginTop: 8,
  },
});

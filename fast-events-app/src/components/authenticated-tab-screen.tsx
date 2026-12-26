import { useState, type PropsWithChildren } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppHeader } from "@/components/app-header";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";
import { spacing } from "@/theme";

export function AuthenticatedTabScreen({ children }: PropsWithChildren) {
  const { colors } = useTheme();
  const { signOut, storageError } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    setSignOutError(null);
    try {
      await signOut();
    } catch (error) {
      setSignOutError(
        error instanceof Error
          ? error.message
          : "We couldn't securely sign you out. Please try again.",
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <AppHeader
          onSignOut={handleSignOut}
          signingOut={isSigningOut}
          variant="authenticated"
        />
        {signOutError || storageError ? (
          <Text
            accessibilityRole="alert"
            style={[styles.error, { color: colors.energy }]}
          >
            {signOutError ?? storageError}
          </Text>
        ) : null}
        <View style={styles.pageContent}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    alignSelf: "center",
    flexGrow: 1,
    maxWidth: 720,
    paddingBottom: 112,
    paddingHorizontal: spacing.md,
    width: "100%",
  },
  error: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  pageContent: {
    flex: 1,
  },
});

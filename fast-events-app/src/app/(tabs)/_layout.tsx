import { Redirect, Tabs } from "expo-router";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";
import { spacing } from "@/theme";

export default function TabsLayout() {
  const { colors } = useTheme();
  const { isLoading, session, storageError } = useAuth();

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.loading, { backgroundColor: colors.background }]}
      >
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  if (!session) {
    if (storageError) {
      return (
        <SafeAreaView
          style={[styles.loading, { backgroundColor: colors.background }]}
        >
          <Text style={[styles.error, { color: colors.energy }]}>
            {storageError}
          </Text>
        </SafeAreaView>
      );
    }

    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarHideOnKeyboard: true,
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Screen name="tickets" options={{ title: "Tickets" }} />
      <Tabs.Screen name="memories" options={{ title: "Memories" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  error: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
});

import { StyleSheet, Text, View } from "react-native";

import { AuthenticatedTabScreen } from "@/components/authenticated-tab-screen";
import { EventSearchHero } from "@/components/event-search-hero";
import { useTheme } from "@/hooks/use-theme";

export default function HomeTab() {
  const { colors } = useTheme();

  return (
    <AuthenticatedTabScreen>
      <View style={styles.content}>
        <EventSearchHero />
        <View style={styles.placeholder}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Events to explore
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Events matching your interests will appear here.
          </Text>
        </View>
      </View>
    </AuthenticatedTabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  placeholder: {
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
  },
  description: {
    fontSize: 14,
    marginTop: 6,
  },
});

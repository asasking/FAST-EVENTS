import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { AuthenticatedTabScreen } from "@/components/authenticated-tab-screen";
import { EventSearchHero } from "@/components/event-search-hero";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/providers/auth-provider";
import { fontSize, radius, spacing } from "@/theme";

const eventFilters = [
  { key: "all", label: "All" },
  { key: "ongoing", label: "Ongoing" },
  { key: "upcoming", label: "Upcoming" },
  { key: "recently-viewed", label: "Recently viewed" },
] as const;

type EventListFilter = (typeof eventFilters)[number]["key"];

export default function HomeTab() {
  const { colors } = useTheme();
  const { session } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState<EventListFilter>("all");

  return (
    <AuthenticatedTabScreen>
      <View style={styles.content}>
        <EventSearchHero accessToken={session?.access ?? null} />
        <View
          accessibilityLabel="Filter events"
          style={[
            styles.filterBar,
            {
              backgroundColor: colors.surfaceRaised,
              borderColor: colors.border,
            },
          ]}
        >
          {eventFilters.map(({ key, label }) => {
            const isSelected = selectedFilter === key;

            return (
              <Pressable
                key={key}
                accessibilityLabel={`${label} events`}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedFilter(key)}
                style={({ pressed }) => [
                  styles.filterButton,
                  isSelected && { backgroundColor: colors.primary },
                  pressed && styles.pressedFilterButton,
                ]}
                testID={`event-filter-${key}`}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.filterLabel,
                    {
                      color: isSelected ? colors.onPrimary : colors.textSecondary,
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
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
  filterBar: {
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: spacing.sm,
    padding: spacing.xs,
  },
  filterButton: {
    alignItems: "center",
    borderRadius: radius.sm,
    flex: 1,
    justifyContent: "center",
    minHeight: 34,
    paddingHorizontal: spacing.xs,
  },
  filterLabel: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  pressedFilterButton: {
    opacity: 0.75,
  },
  placeholder: {
    marginTop: spacing.lg,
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

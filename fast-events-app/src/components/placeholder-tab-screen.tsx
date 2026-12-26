import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View, useWindowDimensions } from "react-native";

import { AuthenticatedTabScreen } from "@/components/authenticated-tab-screen";
import { useTheme } from "@/hooks/use-theme";
import { fontSize, radius, spacing } from "@/theme";

const placeholderContent = {
  profile: {
    title: "your profile",
    description: "Manage your account details and preferences here.",
    icon: "person-circle-outline",
  },
  tickets: {
    title: "your tickets",
    description: "Find and manage tickets for the events you attend.",
    icon: "ticket-outline",
  },
  memories: {
    title: "your event memories",
    description: "Share photos, stories, and moments from your events.",
    icon: "images-outline",
  },
} as const;

type PlaceholderTab = keyof typeof placeholderContent;

export function PlaceholderTabScreen({ tab }: { tab: PlaceholderTab }) {
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const content = placeholderContent[tab];
  const isCompact = height < 560;

  return (
    <AuthenticatedTabScreen>
      <View
        style={[
          styles.content,
          isCompact && styles.compactContent,
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: colors.primarySubtle },
            isCompact && styles.compactIcon,
          ]}
        >
          <Ionicons color={colors.primary} name={content.icon} size={34} />
        </View>
        <View style={isCompact ? styles.compactCopy : styles.centeredCopy}>
          <Text
            style={[
              styles.eyebrow,
              { color: colors.accent },
              isCompact && styles.compactEyebrow,
            ]}
          >
            COMING SOON
          </Text>
          <Text
            style={[
              styles.title,
              { color: colors.text },
              isCompact && styles.compactTitle,
            ]}
          >
            Welcome to {content.title}
          </Text>
          <Text
            style={[
              styles.description,
              { color: colors.textSecondary },
              isCompact && styles.compactDescription,
            ]}
          >
            {content.description}
          </Text>
        </View>
      </View>
    </AuthenticatedTabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  compactContent: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "flex-start",
    paddingHorizontal: spacing.xs,
    paddingTop: spacing.sm,
  },
  iconContainer: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 72,
    justifyContent: "center",
    marginBottom: spacing.lg,
    width: 72,
  },
  compactIcon: {
    height: 44,
    marginBottom: 0,
    width: 44,
  },
  centeredCopy: {
    alignItems: "center",
  },
  compactCopy: {
    alignItems: "flex-start",
    flex: 1,
  },
  eyebrow: {
    fontSize: fontSize.xs,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: spacing.sm,
  },
  compactEyebrow: {
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 2,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: "800",
    textAlign: "center",
  },
  compactTitle: {
    fontSize: fontSize.md,
    textAlign: "left",
  },
  description: {
    fontSize: fontSize.md,
    lineHeight: 24,
    marginTop: spacing.sm,
    maxWidth: 340,
    textAlign: "center",
  },
  compactDescription: {
    fontSize: fontSize.xs,
    lineHeight: 16,
    marginTop: 2,
    textAlign: "left",
  },
});

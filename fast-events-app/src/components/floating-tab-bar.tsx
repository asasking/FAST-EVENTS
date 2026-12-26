import { Ionicons } from "@expo/vector-icons";
import { GlassView } from "expo-glass-effect";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/hooks/use-theme";
import { fontSize, radius, spacing } from "@/theme";

const tabs = {
  home: { label: "Home", icon: "home-outline" },
  tickets: { label: "Tickets", icon: "ticket-outline" },
  memories: { label: "Memories", icon: "images-outline" },
  profile: { label: "Profile", icon: "person-outline" },
} as const;

export function FloatingTabBar({
  state,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.positioner,
        { bottom: Math.max(insets.bottom, spacing.sm) + spacing.sm },
      ]}
    >
      <GlassView
        colorScheme={isDark ? "dark" : "light"}
        glassEffectStyle="regular"
        style={[
          styles.bar,
          {
            backgroundColor: `${colors.surface}E8`,
            borderColor: `${colors.border}A0`,
          },
        ]}
        tintColor={colors.surface}
      >
        {state.routes.map((route, index) => {
          const tab = tabs[route.name as keyof typeof tabs];
          const focused = state.index === index;
          const tintColor = focused ? colors.onPrimary : colors.textMuted;
          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              accessibilityLabel={tab.label}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              key={route.key}
              onLongPress={() =>
                emitter.emit({ type: "tabLongPress", target: route.key })
              }
              onPress={onPress}
              style={({ pressed }) => [
                styles.tab,
                focused && [
                  styles.activeTab,
                  {
                    backgroundColor: colors.primary,
                    shadowColor: colors.primary,
                  },
                ],
                pressed && styles.pressedTab,
              ]}
              testID={`fast-events-tab-${route.name}`}
            >
              <Ionicons color={tintColor} name={tab.icon} size={20} />
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  { color: focused ? colors.onPrimary : colors.textSecondary },
                  focused && styles.activeLabel,
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </GlassView>
    </View>
  );
}

const styles = StyleSheet.create({
  positioner: {
    alignItems: "center",
    left: 0,
    paddingHorizontal: spacing.md,
    position: "absolute",
    right: 0,
    zIndex: 10,
  },
  bar: {
    alignItems: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    elevation: 12,
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "space-between",
    maxWidth: 460,
    minHeight: 76,
    overflow: "visible",
    padding: spacing.sm,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    width: "100%",
  },
  tab: {
    alignItems: "center",
    borderRadius: radius.pill,
    flex: 1,
    gap: 3,
    justifyContent: "center",
    minHeight: 58,
    paddingHorizontal: spacing.xs,
  },
  activeTab: {
    elevation: 5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.34,
    shadowRadius: 11,
  },
  pressedTab: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  activeLabel: {
    fontWeight: "800",
  },
});

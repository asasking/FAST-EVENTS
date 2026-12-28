import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { EventFilterSheet } from "@/components/event-filter-sheet";
import { EventWorldMap } from "@/components/event-world-map";
import { formatEventDate } from "@/components/event-date-picker";
import { useTheme } from "@/hooks/use-theme";
import {
  AuthApiError,
  resolveCurrentLocation,
  type ResolvedLocation,
} from "@/services/auth-api";
import { fontSize, radius, spacing } from "@/theme";
import type { EventFilterKey, EventSearchFilters } from "@/types/event-search";

type EventSearchHeroProps = {
  accessToken: string | null;
  onApplyFilters?: (filters: EventSearchFilters) => void;
};

type CurrentLocationState =
  | { status: "loading" }
  | { status: "denied" }
  | { status: "error"; message: string }
  | { status: "located"; location: ResolvedLocation };

function LocationLoadingDots() {
  const dots = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const loops = dots.map((dot, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 130),
          Animated.timing(dot, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.delay((2 - index) * 130),
        ]),
      ),
    );
    loops.forEach((loop) => loop.start());

    return () => loops.forEach((loop) => loop.stop());
  }, [dots]);

  return (
    <View accessible={false} style={styles.locationDots}>
      {dots.map((dot, index) => (
        <Animated.View
          key={index}
          style={[
            styles.locationDot,
            {
              opacity: dot.interpolate({
                inputRange: [0, 1],
                outputRange: [0.55, 1],
              }),
              transform: [
                {
                  translateY: dot.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -3],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const categoryColors = [
  {
    terms: ["music", "concert", "festival"],
    light: "#6D28D9",
    dark: "#5B21B6",
  },
  {
    terms: ["sport", "football", "soccer", "basketball"],
    light: "#047857",
    dark: "#065F46",
  },
  {
    terms: ["comedy", "theatre", "theater", "arts"],
    light: "#BE185D",
    dark: "#9D174D",
  },
  {
    terms: ["food", "drink", "dining"],
    light: "#C2410C",
    dark: "#9A3412",
  },
  {
    terms: ["business", "tech", "conference"],
    light: "#1D4ED8",
    dark: "#1E40AF",
  },
] as const;

function categoryColor(category: string, isDark: boolean): string | null {
  const normalizedCategory = category.trim().toLocaleLowerCase();
  if (!normalizedCategory) {
    return null;
  }

  const match = categoryColors.find((theme) =>
    theme.terms.some((term) => normalizedCategory.includes(term)),
  );
  if (match) {
    return isDark ? match.dark : match.light;
  }

  const fallbackColors = categoryColors.map((theme) =>
    isDark ? theme.dark : theme.light,
  );
  const stableIndex = Array.from(normalizedCategory).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );
  return fallbackColors[stableIndex % fallbackColors.length];
}

function getHeroBackground(
  filters: EventSearchFilters,
  isDark: boolean,
  primary: string,
): string {
  if (filters.country || filters.place.trim()) {
    return isDark ? "#164E63" : "#0F766E";
  }

  return categoryColor(filters.category, isDark) ?? primary;
}

type FilterBadgeProps = {
  active: boolean;
  icon: "location-outline" | "grid-outline" | "calendar-outline";
  label: string;
  value: string;
  onPress: () => void;
  testID: string;
};

function FilterBadge({
  active,
  icon,
  label,
  value,
  onPress,
  testID,
}: FilterBadgeProps) {
  return (
    <Pressable
      accessibilityLabel={`${label}: ${value}`}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.badge,
        active && styles.activeBadge,
        pressed && styles.pressedBadge,
      ]}
      testID={testID}
    >
      <View style={styles.badgeHeading}>
        <Ionicons color="#FFFFFF" name={icon} size={14} />
        <Text style={styles.badgeLabel}>{label}</Text>
      </View>
      <Text numberOfLines={1} style={styles.badgeValue}>
        {value}
      </Text>
    </Pressable>
  );
}

export function EventSearchHero({
  accessToken,
  onApplyFilters,
}: EventSearchHeroProps) {
  const { colors, isDark } = useTheme();
  const [filters, setFilters] = useState<EventSearchFilters>({
    country: null,
    place: "",
    category: "",
    date: null,
  });
  const [activeFilter, setActiveFilter] =
    useState<EventFilterKey>("location");
  const [isFilterSheetVisible, setFilterSheetVisible] = useState(false);
  const [searchNotice, setSearchNotice] = useState(false);
  const [locationRetry, setLocationRetry] = useState(0);
  const [currentLocation, setCurrentLocation] =
    useState<CurrentLocationState>({ status: "loading" });
  const heroBackground = getHeroBackground(filters, isDark, colors.primary);
  const backgroundTransition = useRef(new Animated.Value(1)).current;
  const previousBackground = useRef(heroBackground);
  const [backgroundColors, setBackgroundColors] = useState({
    from: heroBackground,
    to: heroBackground,
  });

  useEffect(() => {
    let isCurrent = true;

    const identifyLocation = async () => {
      if (!accessToken) {
        setCurrentLocation({
          status: "error",
          message: "Sign in to identify your location.",
        });
        return;
      }

      setCurrentLocation({ status: "loading" });
      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();
        if (!isCurrent) {
          return;
        }
        if (permission.status !== "granted") {
          setCurrentLocation({ status: "denied" });
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const resolvedLocation = await resolveCurrentLocation(
          position.coords.latitude,
          position.coords.longitude,
          accessToken,
        );
        if (isCurrent) {
          setCurrentLocation({
            status: "located",
            location: resolvedLocation,
          });
        }
      } catch (error) {
        if (isCurrent) {
          setCurrentLocation({
            status: "error",
            message:
              error instanceof AuthApiError && error.status === 404
                ? "No nearby city data is available. Tap to retry."
                : error instanceof Error
                  ? `${error.message} Tap to retry.`
                  : "Location lookup failed. Tap to retry.",
          });
        }
      }
    };

    void identifyLocation();
    return () => {
      isCurrent = false;
    };
  }, [accessToken, locationRetry]);

  useEffect(() => {
    if (previousBackground.current === heroBackground) {
      return;
    }

    setBackgroundColors({
      from: previousBackground.current,
      to: heroBackground,
    });
    backgroundTransition.setValue(0);
    Animated.timing(backgroundTransition, {
      toValue: 1,
      duration: 280,
      useNativeDriver: false,
    }).start();
    previousBackground.current = heroBackground;
  }, [backgroundTransition, heroBackground]);

  const openFilter = (filter: EventFilterKey) => {
    setActiveFilter(filter);
    setFilterSheetVisible(true);
  };

  const applyFilters = () => {
    setSearchNotice(true);
    setFilterSheetVisible(false);
    onApplyFilters?.(filters);
  };

  const locationValue = filters.place.trim()
    ? filters.place.trim()
    : filters.country?.name ?? "Anywhere";
  const categoryValue = filters.category.trim() || "All categories";
  const timeValue = filters.date ? formatEventDate(filters.date) : "Any date";
  const animatedBackground = backgroundTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [backgroundColors.from, backgroundColors.to],
  });

  return (
    <View>
      <Animated.View
        style={[
          styles.hero,
          {
            backgroundColor: animatedBackground,
            borderColor: isDark
              ? "rgba(255,255,255,0.12)"
              : "rgba(255,255,255,0.24)",
          },
        ]}
        testID="event-search-hero"
      >
        <EventWorldMap
          accentColor={colors.accent}
          countryCode={filters.country?.code ?? null}
        />
        <View style={styles.heroVeil} />
        <View style={styles.heroContent}>
          <View>
            <Text style={styles.eyebrow}>YOUR NEXT GREAT MOMENT</Text>
            <Text style={styles.heroTitle}>Find your next event</Text>
            <Text style={styles.heroSubtitle}>
              Discover something worth going out for.
            </Text>
            <View style={styles.currentLocation}>
              <Ionicons
                color="rgba(255,255,255,0.86)"
                name="location-outline"
                size={13}
              />
              {currentLocation.status === "loading" ? (
                <>
                  <Text style={styles.currentLocationText}>Finding location</Text>
                  <LocationLoadingDots />
                </>
              ) : currentLocation.status === "located" ? (
                <Text
                  accessibilityLiveRegion="polite"
                  numberOfLines={1}
                  style={styles.currentLocationText}
                >
                  Current: {currentLocation.location.displayName}
                </Text>
              ) : (
                <Pressable
                  accessibilityLabel={
                    currentLocation.status === "denied"
                      ? "Location permission denied. Tap to try again."
                      : currentLocation.message
                  }
                  accessibilityRole="button"
                  onPress={() => setLocationRetry((retry) => retry + 1)}
                >
                  <Text
                    accessibilityLiveRegion="polite"
                    numberOfLines={1}
                    style={styles.currentLocationText}
                  >
                    {currentLocation.status === "denied"
                      ? "Location permission denied"
                      : currentLocation.message}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>

          <View style={styles.badges}>
            <FilterBadge
              active={Boolean(filters.country || filters.place.trim())}
              icon="location-outline"
              label="Location"
              onPress={() => openFilter("location")}
              testID="filter-location"
              value={locationValue}
            />
            <FilterBadge
              active={Boolean(filters.category.trim())}
              icon="grid-outline"
              label="Category"
              onPress={() => openFilter("category")}
              testID="filter-category"
              value={categoryValue}
            />
            <FilterBadge
              active={Boolean(filters.date)}
              icon="calendar-outline"
              label="When"
              onPress={() => openFilter("time")}
              testID="filter-time"
              value={timeValue}
            />
          </View>
        </View>
      </Animated.View>

      {searchNotice ? (
        <View
          accessibilityRole="status"
          style={[
            styles.notice,
            {
              backgroundColor: colors.primarySubtle,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            color={colors.primary}
            name="checkmark-circle-outline"
            size={18}
          />
          <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
            Filters saved. Event search will be connected soon.
          </Text>
          <Pressable
            accessibilityLabel="Dismiss filter message"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setSearchNotice(false)}
          >
            <Ionicons color={colors.textMuted} name="close" size={18} />
          </Pressable>
        </View>
      ) : null}

      <EventFilterSheet
        activeFilter={activeFilter}
        filters={filters}
        onApply={applyFilters}
        onChange={setFilters}
        onClose={() => setFilterSheetVisible(false)}
        onSelectFilter={setActiveFilter}
        visible={isFilterSheetVisible}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    height: 224,
    marginTop: spacing.sm,
    overflow: "hidden",
    padding: spacing.md,
    position: "relative",
  },
  heroVeil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(5, 12, 27, 0.24)",
  },
  heroContent: {
    flex: 1,
    justifyContent: "space-between",
    position: "relative",
    zIndex: 1,
  },
  eyebrow: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: spacing.xs,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: fontSize.xl,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.86)",
    fontSize: fontSize.xs,
    marginTop: 3,
  },
  currentLocation: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    marginTop: 4,
    minHeight: 14,
  },
  currentLocationText: {
    color: "rgba(255,255,255,0.86)",
    flexShrink: 1,
    fontSize: 10,
    fontWeight: "600",
  },
  locationDots: {
    alignItems: "center",
    flexDirection: "row",
    gap: 3,
    marginLeft: 1,
  },
  locationDot: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 3,
    height: 4,
    width: 4,
  },
  badges: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  badge: {
    backgroundColor: "rgba(255,255,255,0.14)",
    borderColor: "rgba(255,255,255,0.38)",
    borderRadius: radius.md,
    borderWidth: 1,
    flex: 1,
    justifyContent: "center",
    minHeight: 54,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  activeBadge: {
    backgroundColor: "rgba(255,255,255,0.24)",
    borderColor: "rgba(255,255,255,0.8)",
  },
  pressedBadge: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
  badgeHeading: {
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
    marginBottom: 3,
  },
  badgeLabel: {
    color: "rgba(255,255,255,0.86)",
    fontSize: 10,
    fontWeight: "600",
  },
  badgeValue: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  notice: {
    alignItems: "center",
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontSize: fontSize.xs,
    lineHeight: 17,
  },
});

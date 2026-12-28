import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { EventDatePicker, formatEventDate } from "@/components/event-date-picker";
import { countryOptions } from "@/data/market-options";
import { useTheme } from "@/hooks/use-theme";
import { fontSize, radius, spacing } from "@/theme";
import type { EventFilterKey, EventSearchFilters } from "@/types/event-search";

type EventFilterSheetProps = {
  activeFilter: EventFilterKey;
  filters: EventSearchFilters;
  visible: boolean;
  onChange: (filters: EventSearchFilters) => void;
  onClose: () => void;
  onApply: () => void;
  onSelectFilter: (filter: EventFilterKey) => void;
};

const filterOptions: {
  key: EventFilterKey;
  label: string;
  icon: "location-outline" | "grid-outline" | "calendar-outline";
}[] = [
  { key: "location", label: "Location", icon: "location-outline" },
  { key: "category", label: "Category", icon: "grid-outline" },
  { key: "time", label: "Date", icon: "calendar-outline" },
];

export function EventFilterSheet({
  activeFilter,
  filters,
  visible,
  onChange,
  onClose,
  onApply,
  onSelectFilter,
}: EventFilterSheetProps) {
  const { colors } = useTheme();
  const [countryQuery, setCountryQuery] = useState("");

  const matchingCountries = useMemo(() => {
    const query = countryQuery.trim().toLocaleLowerCase();
    if (!query) {
      return [];
    }

    return countryOptions
      .filter((country) => country.name.toLocaleLowerCase().includes(query))
      .slice(0, 6);
  }, [countryQuery]);

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.surfaceRaised,
      borderColor: colors.border,
      color: colors.text,
    },
  ];

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.modalRoot}>
        <Pressable
          accessibilityLabel="Close event filters"
          accessibilityRole="button"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.handleArea}>
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
          </View>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={[styles.title, { color: colors.text }]}>
                Find your next event
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Choose how you want to explore.
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Close event filters"
              accessibilityRole="button"
              hitSlop={8}
              onPress={onClose}
              style={[
                styles.closeButton,
                { backgroundColor: colors.surfaceRaised },
              ]}
            >
              <Ionicons color={colors.textSecondary} name="close" size={21} />
            </Pressable>
          </View>

          <View
            accessibilityRole="tablist"
            style={[
              styles.filterTabs,
              { backgroundColor: colors.surfaceRaised },
            ]}
          >
            {filterOptions.map((option) => {
              const isSelected = option.key === activeFilter;
              return (
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  key={option.key}
                  onPress={() => onSelectFilter(option.key)}
                  style={[
                    styles.filterTab,
                    isSelected && { backgroundColor: colors.primary },
                  ]}
                >
                  <Ionicons
                    color={isSelected ? colors.onPrimary : colors.textMuted}
                    name={option.icon}
                    size={16}
                  />
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.filterTabLabel,
                      {
                        color: isSelected
                          ? colors.onPrimary
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {activeFilter === "location" ? (
              <>
                <Text style={[styles.fieldLabel, { color: colors.text }]}>
                  Country
                </Text>
                <View style={styles.inputWrap}>
                  <Ionicons
                    color={colors.textMuted}
                    name="search-outline"
                    size={18}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    autoCapitalize="words"
                    autoCorrect={false}
                    onChangeText={setCountryQuery}
                    placeholder={
                      filters.country?.name ?? "Search for a country"
                    }
                    placeholderTextColor={colors.textMuted}
                    returnKeyType="search"
                    style={[inputStyle, styles.inputWithIcon]}
                    testID="event-country-search"
                    value={countryQuery}
                  />
                  {filters.country && !countryQuery ? (
                    <Pressable
                      accessibilityLabel="Clear selected country"
                      accessibilityRole="button"
                      onPress={() => onChange({ ...filters, country: null })}
                      style={styles.clearCountry}
                    >
                      <Ionicons
                        color={colors.textMuted}
                        name="close-circle"
                        size={19}
                      />
                    </Pressable>
                  ) : null}
                </View>
                {matchingCountries.length > 0 ? (
                  <View
                    style={[
                      styles.suggestionList,
                      {
                        backgroundColor: colors.surfaceRaised,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    {matchingCountries.map((country) => (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${country.name}`}
                        key={country.code}
                        onPress={() => {
                          onChange({ ...filters, country });
                          setCountryQuery("");
                        }}
                        style={[
                          styles.countryOption,
                          filters.country?.code === country.code && {
                            backgroundColor: colors.primarySubtle,
                          },
                        ]}
                        testID={`event-country-${country.code}`}
                      >
                        <Text style={styles.countryFlag}>{country.flag}</Text>
                        <Text
                          style={[
                            styles.countryName,
                            { color: colors.text },
                          ]}
                        >
                          {country.name}
                        </Text>
                        {filters.country?.code === country.code ? (
                          <Ionicons
                            color={colors.primary}
                            name="checkmark"
                            size={18}
                          />
                        ) : null}
                      </Pressable>
                    ))}
                  </View>
                ) : countryQuery.trim().length > 0 ? (
                  <Text style={[styles.helper, { color: colors.textMuted }]}>
                    No countries match that search.
                  </Text>
                ) : filters.country ? (
                  <View style={styles.selectedCountry}>
                    <Text style={styles.countryFlag}>{filters.country.flag}</Text>
                    <Text
                      style={[
                        styles.selectedCountryText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {filters.country.name} selected
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.helper, { color: colors.textMuted }]}>
                    Choose a country to focus the map on that region.
                  </Text>
                )}

                <Text
                  style={[
                    styles.fieldLabel,
                    styles.secondField,
                    { color: colors.text },
                  ]}
                >
                  City or place
                </Text>
                <TextInput
                  autoCapitalize="words"
                  autoCorrect={false}
                  onChangeText={(place) => onChange({ ...filters, place })}
                  placeholder="Type a city, venue, or area"
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="done"
                  style={inputStyle}
                  testID="event-place-input"
                  value={filters.place}
                />
                <Text style={[styles.helper, { color: colors.textMuted }]}>
                  Place suggestions will connect when event locations are
                  available.
                </Text>
              </>
            ) : null}

            {activeFilter === "category" ? (
              <>
                <Text style={[styles.fieldLabel, { color: colors.text }]}>
                  Event category
                </Text>
                <View style={styles.inputWrap}>
                  <Ionicons
                    color={colors.textMuted}
                    name="search-outline"
                    size={18}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    autoCapitalize="words"
                    autoCorrect={false}
                    onChangeText={(category) =>
                      onChange({ ...filters, category })
                    }
                    placeholder="Try live music, sports, comedy..."
                    placeholderTextColor={colors.textMuted}
                    returnKeyType="done"
                    style={[inputStyle, styles.inputWithIcon]}
                    testID="event-category-input"
                    value={filters.category}
                  />
                </View>
                <Text style={[styles.helper, { color: colors.textMuted }]}>
                  Category suggestions will appear when the events catalogue
                  is connected.
                </Text>
                {filters.category.trim() ? (
                  <View
                    style={[
                      styles.selectedValue,
                      { backgroundColor: colors.primarySubtle },
                    ]}
                  >
                    <Ionicons
                      color={colors.primary}
                      name="pricetag-outline"
                      size={16}
                    />
                    <Text
                      style={[
                        styles.selectedValueText,
                        { color: colors.primary },
                      ]}
                    >
                      {filters.category.trim()}
                    </Text>
                  </View>
                ) : null}
              </>
            ) : null}

            {activeFilter === "time" ? (
              <>
                <View style={styles.dateHeading}>
                  <Text style={[styles.fieldLabel, { color: colors.text }]}>
                    Event date
                  </Text>
                  {filters.date ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => onChange({ ...filters, date: null })}
                    >
                      <Text style={[styles.clearDate, { color: colors.primary }]}>
                        Clear date
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
                <EventDatePicker
                  onSelect={(date) => onChange({ ...filters, date })}
                  selectedDate={filters.date}
                />
                <Text style={[styles.helper, { color: colors.textMuted }]}>
                  {filters.date
                    ? `Selected: ${formatEventDate(filters.date)}`
                    : "Choose a day to see events happening then."}
                </Text>
              </>
            ) : null}
          </ScrollView>

          <Pressable
            accessibilityRole="button"
            onPress={onApply}
            style={({ pressed }) => [
              styles.applyButton,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
            testID="apply-event-filters"
          >
            <Ionicons color={colors.onPrimary} name="search" size={18} />
            <Text style={[styles.applyLabel, { color: colors.onPrimary }]}>
              Search events
            </Text>
            <Ionicons
              color={colors.onPrimary}
              name="arrow-forward"
              size={17}
            />
          </Pressable>
          <Text style={[styles.footerNote, { color: colors.textMuted }]}>
            Event search will be connected soon.
          </Text>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    backgroundColor: "rgba(4, 8, 18, 0.56)",
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    maxHeight: "90%",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  handleArea: {
    alignItems: "center",
    height: 20,
    justifyContent: "center",
  },
  handle: {
    borderRadius: radius.pill,
    height: 4,
    width: 38,
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  closeButton: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 38,
    justifyContent: "center",
    marginLeft: spacing.sm,
    width: 38,
  },
  filterTabs: {
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.xs,
    marginBottom: spacing.md,
    padding: spacing.xs,
  },
  filterTab: {
    alignItems: "center",
    borderRadius: radius.sm,
    flex: 1,
    flexDirection: "row",
    gap: spacing.xs,
    height: 40,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  filterTabLabel: {
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  body: {
    paddingBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  inputWrap: {
    justifyContent: "center",
  },
  inputIcon: {
    left: spacing.md,
    position: "absolute",
    zIndex: 1,
  },
  input: {
    borderRadius: radius.sm,
    borderWidth: 1,
    fontSize: fontSize.md,
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  inputWithIcon: {
    paddingLeft: 44,
  },
  clearCountry: {
    padding: spacing.sm,
    position: "absolute",
    right: spacing.xs,
  },
  suggestionList: {
    borderRadius: radius.sm,
    borderWidth: 1,
    marginTop: spacing.xs,
    overflow: "hidden",
  },
  countryOption: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: 46,
    paddingHorizontal: spacing.md,
  },
  countryFlag: {
    fontSize: fontSize.lg,
    marginRight: spacing.sm,
  },
  countryName: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  selectedCountry: {
    alignItems: "center",
    flexDirection: "row",
    marginTop: spacing.sm,
  },
  selectedCountryText: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  helper: {
    fontSize: fontSize.xs,
    lineHeight: 18,
    marginTop: spacing.xs,
  },
  secondField: {
    marginTop: spacing.lg,
  },
  selectedValue: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  selectedValueText: {
    fontSize: fontSize.xs,
    fontWeight: "700",
  },
  dateHeading: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  clearDate: {
    fontSize: fontSize.xs,
    fontWeight: "700",
    marginBottom: spacing.xs,
  },
  applyButton: {
    alignItems: "center",
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.sm,
    height: 52,
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  applyLabel: {
    flex: 1,
    fontSize: fontSize.sm,
    fontWeight: "800",
    textAlign: "center",
  },
  footerNote: {
    fontSize: fontSize.xs,
    marginBottom: spacing.xs,
    textAlign: "center",
  },
});

import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { fontSize, radius, spacing } from "@/theme";

type EventDatePickerProps = {
  selectedDate: string | null;
  onSelect: (date: string) => void;
};

const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

function toDateKey(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function formatEventDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EventDatePicker({
  selectedDate,
  onSelect,
}: EventDatePickerProps) {
  const { colors } = useTheme();
  const today = new Date();
  const todayKey = toDateKey(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const [visibleMonth, setVisibleMonth] = useState(() => {
    if (selectedDate) {
      const [year, month] = selectedDate.split("-").map(Number);
      return new Date(year, month - 1, 1);
    }

    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = (new Date(year, month, 1).getDay() + 6) % 7;

    return [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [visibleMonth]);

  const previousMonth = () => {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  };
  const nextMonth = () => {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  };

  return (
    <View
      style={[
        styles.calendar,
        { backgroundColor: colors.surfaceRaised, borderColor: colors.border },
      ]}
    >
      <View style={styles.monthHeader}>
        <Text style={[styles.monthTitle, { color: colors.text }]}>
          {visibleMonth.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </Text>
        <View style={styles.monthActions}>
          <Pressable
            accessibilityLabel="Previous month"
            accessibilityRole="button"
            disabled={
              visibleMonth.getFullYear() === today.getFullYear() &&
              visibleMonth.getMonth() <= today.getMonth()
            }
            onPress={previousMonth}
            style={styles.monthButton}
          >
            <Ionicons color={colors.textSecondary} name="chevron-back" size={18} />
          </Pressable>
          <Pressable
            accessibilityLabel="Next month"
            accessibilityRole="button"
            onPress={nextMonth}
            style={styles.monthButton}
          >
            <Ionicons color={colors.textSecondary} name="chevron-forward" size={18} />
          </Pressable>
        </View>
      </View>

      <View style={styles.weekRow}>
        {weekDays.map((day, index) => (
          <Text
            key={`${day}-${index}`}
            style={[styles.weekDay, { color: colors.textMuted }]}
          >
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <View key={`blank-${index}`} style={styles.dayCell} />;
          }

          const dateKey = toDateKey(
            visibleMonth.getFullYear(),
            visibleMonth.getMonth(),
            day,
          );
          const isSelected = selectedDate === dateKey;
          const isDisabled = dateKey < todayKey;

          return (
            <Pressable
              accessibilityLabel={formatEventDate(dateKey)}
              accessibilityRole="button"
              accessibilityState={{ disabled: isDisabled, selected: isSelected }}
              disabled={isDisabled}
              key={dateKey}
              onPress={() => onSelect(dateKey)}
              style={[
                styles.dayCell,
                isSelected && { backgroundColor: colors.primary },
              ]}
              testID={`event-date-${dateKey}`}
            >
              <Text
                style={[
                  styles.dayText,
                  { color: isDisabled ? colors.textMuted : colors.text },
                  isSelected && styles.selectedDayText,
                ]}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  calendar: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.sm,
  },
  monthHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  monthTitle: {
    fontSize: fontSize.md,
    fontWeight: "700",
  },
  monthActions: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  monthButton: {
    alignItems: "center",
    borderRadius: radius.sm,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  weekRow: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  weekDay: {
    flex: 1,
    fontSize: fontSize.xs,
    fontWeight: "700",
    textAlign: "center",
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    alignItems: "center",
    borderRadius: radius.pill,
    height: 38,
    justifyContent: "center",
    width: `${100 / 7}%`,
  },
  dayText: {
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  selectedDayText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});

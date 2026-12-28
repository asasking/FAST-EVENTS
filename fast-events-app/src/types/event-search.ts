import type { CountryOption } from "@/data/market-options";

export type EventFilterKey = "location" | "category" | "time";

export type EventSearchFilters = {
  country: CountryOption | null;
  place: string;
  category: string;
  date: string | null;
};

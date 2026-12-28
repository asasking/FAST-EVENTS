import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { countryOptions } from "@/data/market-options";

type CountryProperties = {
  name?: string;
};

type WorldTopology = Topology<{
  countries: GeometryCollection<CountryProperties>;
}>;

const worldTopology = require("world-atlas/countries-110m.json") as unknown;
const isoCountryCodeRecords = require("i18n-iso-countries/codes.json") as Record<
  string,
  [string, string, string, string]
>;
const numericCodeByAlpha2 = new Map(
  Object.values(isoCountryCodeRecords).map(([alpha2, , numeric]) => [
    alpha2,
    numeric,
  ]),
);
const MAP_WIDTH = 480;
const MAP_HEIGHT = 220;
const topology = worldTopology as unknown as WorldTopology;
const countries = feature(topology, topology.objects.countries);
const projection = geoNaturalEarth1().fitExtent(
  [
    [6, 8],
    [MAP_WIDTH - 6, MAP_HEIGHT - 8],
  ],
  countries,
);
const pathGenerator = geoPath(projection);
const countryShapes = countries.features.map((country, index) => ({
  id: String(country.id ?? country.properties?.name ?? index),
  topologyId: country.id == null ? null : String(country.id),
  d: pathGenerator(country) ?? "",
}));

type EventWorldMapProps = {
  countryCode: string | null;
  accentColor: string;
};

export function EventWorldMap({
  countryCode,
  accentColor,
}: EventWorldMapProps) {
  const selectedCountryId = countryCode
    ? numericCodeByAlpha2.get(countryCode)
    : undefined;
  const selectedCountryName = countryOptions.find(
    (country) => country.code === countryCode,
  )?.name;
  const selectedCountry = countries.features.find(
    (country) => String(country.id) === selectedCountryId,
  );
  const marker = useMemo(() => {
    if (!selectedCountry) {
      return null;
    }

    const [x, y] = pathGenerator.centroid(selectedCountry);
    return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
  }, [selectedCountry]);

  return (
    <View pointerEvents="none" style={styles.map}>
      <Svg
        accessibilityLabel={
          countryCode
            ? `World map highlighting ${selectedCountryName ?? countryCode}`
            : "World map"
        }
        preserveAspectRatio="xMidYMid meet"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        height="100%"
        width="100%"
      >
        {countryShapes.map((country) => {
          const isSelected = country.topologyId === selectedCountryId;
          return (
            <Path
              d={country.d}
              fill={isSelected ? accentColor : "#FFFFFF"}
              fillOpacity={isSelected ? 0.92 : 0.22}
              key={country.id}
              stroke="#FFFFFF"
              strokeOpacity={isSelected ? 0.9 : 0.36}
              strokeWidth={isSelected ? 0.9 : 0.48}
            />
          );
        })}
        {marker ? (
          <>
            <Circle
              cx={marker.x}
              cy={marker.y}
              fill={accentColor}
              fillOpacity={0.3}
              r={12}
            />
            <Circle
              cx={marker.x}
              cy={marker.y}
              fill="#FFFFFF"
              r={3.5}
            />
          </>
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    bottom: 4,
    height: "84%",
    opacity: 0.94,
    position: "absolute",
    right: -30,
    width: "112%",
  },
});

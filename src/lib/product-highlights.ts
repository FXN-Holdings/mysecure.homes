/**
 * The specs worth a tile in the product page's Highlights block, most telling first.
 * Names on one line mean the same thing: the first one the product has is used.
 */
const KEY_SPECS: [label: string, ...names: string[]][] = [
  ["Color", "Color", "Colour"],
  ["Video resolution", "Video Capture Resolution"],
  ["Lock type", "Lock Type"],
  ["Sensor", "Sensor Technology"],
  ["Capacity", "Capacity"],
  ["Coverage", "Floor Area"],
  ["Brightness", "Light Output Maximum"],
  ["Light color", "Light Color"],
  [
    "Connectivity",
    "Connectivity Technology",
    "Connectivity Protocol",
    "Wireless Technology",
    "Wireless Communication Technology",
  ],
  ["Power source", "Power Source"],
  ["Field of view", "Field Of View", "Viewing Angle"],
  ["Night vision", "Night Vision"],
  ["Wattage", "Wattage"],
  ["Current", "Current Rating", "Amperage"],
  ["Control", "Control Method"],
  ["Protection rating", "Waterproof Rating", "International Protection Rating"],
  ["Voltage", "Voltage", "Operating Voltage"],
  ["Material", "Material Type", "Material"],
  ["Weight", "Item Weight"],
];

/** Longer values do not fit a tile; they stay in the Specifications section. */
const MAX_LENGTH = 40;

export function keySpecs(specs: [string, string][], limit: number): [string, string][] {
  const values = new Map(
    specs.filter(([, v]) => v && v.length <= MAX_LENGTH).map(([k, v]) => [k.toLowerCase(), v]),
  );
  return KEY_SPECS.flatMap(([label, ...names]): [string, string][] => {
    const name = names.find((n) => values.has(n.toLowerCase()));
    return name ? [[label, values.get(name.toLowerCase())!]] : [];
  }).slice(0, limit);
}

import {
  CloudRain,
  Flame,
  Trees,
  Wind,
  Waves,
  Moon,
  Sun,
  Coffee,
  Music,
  Zap,
  Droplets,
  Bird,
  CloudLightning,
  Fan,
  Radio,
  Train,
  Car,
  Keyboard,
  Speaker,
  Volume2,
} from "lucide-react";

export const getIconForFilename = (filename: string) => {
  const lowerName = filename.toLowerCase();

  // Nature Elements
  if (
    lowerName.includes("rain") ||
    lowerName.includes("storm") ||
    lowerName.includes("thunder")
  )
    return CloudRain;
  if (
    lowerName.includes("fire") ||
    lowerName.includes("camp") ||
    lowerName.includes("crackl")
  )
    return Flame;
  if (
    lowerName.includes("forest") ||
    lowerName.includes("wood") ||
    lowerName.includes("jungle") ||
    lowerName.includes("nature")
  )
    return Trees;
  if (
    lowerName.includes("wind") ||
    lowerName.includes("breeze") ||
    lowerName.includes("air")
  )
    return Wind;
  if (
    lowerName.includes("ocean") ||
    lowerName.includes("sea") ||
    lowerName.includes("wave") ||
    lowerName.includes("river") ||
    lowerName.includes("water")
  )
    return Waves;
  if (lowerName.includes("bird") || lowerName.includes("chirp")) return Bird;
  if (lowerName.includes("light") || lowerName.includes("zap"))
    return CloudLightning; // Thunder specific

  // Atmosphere / Vibes
  if (
    lowerName.includes("night") ||
    lowerName.includes("sleep") ||
    lowerName.includes("cricket")
  )
    return Moon;
  if (
    lowerName.includes("morn") ||
    lowerName.includes("day") ||
    lowerName.includes("rise")
  )
    return Sun;

  // Environments
  if (
    lowerName.includes("cafe") ||
    lowerName.includes("coffee") ||
    lowerName.includes("shop")
  )
    return Coffee;
  if (
    lowerName.includes("train") ||
    lowerName.includes("subway") ||
    lowerName.includes("rail")
  )
    return Train;
  if (
    lowerName.includes("car") ||
    lowerName.includes("traffic") ||
    lowerName.includes("drive")
  )
    return Car;

  // Tech / Noise
  if (lowerName.includes("keyboard") || lowerName.includes("type"))
    return Keyboard;
  if (lowerName.includes("fan") || lowerName.includes("hum")) return Fan;
  if (
    lowerName.includes("white") ||
    lowerName.includes("pink") ||
    lowerName.includes("brown") ||
    lowerName.includes("noise")
  )
    return Radio;

  // Generic Music/Audio
  if (
    lowerName.includes("piano") ||
    lowerName.includes("lofi") ||
    lowerName.includes("beat") ||
    lowerName.includes("hop")
  )
    return Music;

  // Default
  return Volume2;
};

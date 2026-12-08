import type { PlayableCharacter } from "../types/game";

export const CHARACTERS: PlayableCharacter[] = [
  {
    id: "maya",
    name: "Maya Lin",
    role: "Trail Runner & Medic",
    bio: "Fast on her feet and skilled at managing water, salt, and stored energy across grueling multi-day journeys.",
    perkLabel: "+4% Body Water · +5% Stored Energy",
    portraitPath: "/src/assets/images/char_maya_lin_1796166357279.jpg",
    accentColor: "#10B981",
    suitColor: "#0EA5E9",
    hairColor: "#1E293B",
    skinTone: "#F1C27D",
    startingBonuses: {
      hydration: 4,
      glycogen: 5,
    },
  },
  {
    id: "leo",
    name: "Leo Kovač",
    role: "Mountain Climber & Diver",
    bio: "Seasoned in thin Death Zone air and deep ocean pressure with calm breathing and strong oxygen endurance.",
    perkLabel: "+2% Blood Oxygen · +8% Altitude Adjustment",
    portraitPath: "/src/assets/images/char_leo_kovac_1796166357739.jpg",
    accentColor: "#38BDF8",
    suitColor: "#F59E0B",
    hairColor: "#451A03",
    skinTone: "#E0AC69",
    startingBonuses: {
      spo2: 2,
      acclimatizationPct: 8,
    },
  },
  {
    id: "samira",
    name: "Samira Haddad",
    role: "Extreme Weather Survivalist",
    bio: "Built for blazing canyon heat and sub-zero Arctic storms with steady body heat and high stamina.",
    perkLabel: "-4% Starting Tiredness · +2% Body Water",
    portraitPath: "/src/assets/images/char_samira_haddad_1796166358777.jpg",
    accentColor: "#F59E0B",
    suitColor: "#10B981",
    hairColor: "#0F172A",
    skinTone: "#C68642",
    startingBonuses: {
      fatigue: -4,
      hydration: 2,
    },
  },
];

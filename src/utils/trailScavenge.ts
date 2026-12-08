import type { ExpeditionId, InventoryItem } from "../types/game";

export interface ScavengeResult {
  foundItem: InventoryItem | null;
  updatedInventory: InventoryItem[];
  discoveryMessage: string;
}

const DISCOVERY_TEMPLATES: Record<
  ExpeditionId,
  Record<InventoryItem["category"], string[]>
> = {
  everest: {
    respiratory: [
      "Spotted a snow-dusted rope cache left by a support team — recovered +1",
      "Inside an anchored ice-ledge pack you found +1",
    ],
    hydration: [
      "Found a sunny meltwater trickle and insulated thermos pouch — refilled +1",
      "Located a cached camp thermos tucked behind a rock cairn — +1",
    ],
    metabolic: [
      "Tucked inside a trail marker flag bag you found +1",
      "Found an untouched summit ration pouch along the fixed line — +1",
    ],
    thermal: [
      "Inside an abandoned bivouac sack you recovered +1",
      "Found an emergency warming kit clipped to a snow picket — +1",
    ],
  },
  desert: {
    hydration: [
      "Found a shaded emergency water cache buried beside a canyon marker — +1",
      "A ranger drop box under a sandstone overhang held +1",
    ],
    metabolic: [
      "Inside a dusty trail supply tin you salvaged +1",
      "Found an intact ration pocket strapped to a trail post — +1",
    ],
    thermal: [
      "Found a folded reflective shade cloth and cooling pack in a dry wash — +1",
      "Recovered an emergency cooling kit tucked under a boulder shelf — +1",
    ],
    respiratory: [
      "Found a sealed dust-filter and emergency kit in a jeep track crate — +1",
    ],
  },
  deep: {
    respiratory: [
      "Reached the submerged safety-stop line and clipped onto a spare +1",
      "Spotted an illuminated reserve buoy drop containing +1",
    ],
    hydration: [
      "Recovered a sealed dive-bell hydration pouch from the stage buoy — +1",
      "Found a spare pressure-safe drink pouch on the ascent tether — +1",
    ],
    metabolic: [
      "Grabbed a waterproof glucose squeeze tube clipped to the dive line — +1",
      "Found a spare energy gel packet in the support basket — +1",
    ],
    thermal: [
      "Retrieved a chemical dive-vest warmer from the safety-stop locker — +1",
    ],
  },
  ultramarathon: {
    metabolic: [
      "A trail drop-bag station along the switchback still had +1",
      "Found an unopened checkpoint nutrition pouch on the marker table — +1",
    ],
    hydration: [
      "Reached an unmanned creek-filter water jug and refilled +1",
      "Found a spare aid-station bottle rack with +1",
    ],
    thermal: [
      "Picked up an emergency foil wrap & warming kit from a ridge medical box — +1",
    ],
    respiratory: [
      "Found a spare mountain checkpoint kit with +1",
    ],
  },
  arctic: {
    thermal: [
      "Inside an old trapper supply crate half-buried in drift snow you found +1",
      "Found a sealed survival locker at a timberline post containing +1",
    ],
    metabolic: [
      "Found frost-free emergency rations inside a metal trail box — +1",
      "Prized open a frozen sledge cache to recover +1",
    ],
    hydration: [
      "Melted clean blue glacier ice over a pocket stove to refill +1",
      "Found an insulated flask tucked inside a windbreak shelter — +1",
    ],
    respiratory: [
      "Recovered an emergency blizzard mask kit from a cairn — +1",
    ],
  },
};

export function pickScavengedSupply(
  expeditionId: ExpeditionId,
  inventory: InventoryItem[],
  stageIndex: number,
  mode: "auto-route" | "active-search"
): ScavengeResult {
  const emptyItems = inventory.filter((item) => item.quantity <= 0);
  const lowItems = inventory.filter((item) => item.quantity < item.maxQuantity);

  // On automatic route arrival, only award a trail find if player is out of something
  // or running very low (<= 1 total item left after Stage 1).
  const totalQty = inventory.reduce((acc, item) => acc + item.quantity, 0);
  if (mode === "auto-route" && emptyItems.length === 0 && (stageIndex < 1 || totalQty > 2)) {
    return {
      foundItem: null,
      updatedInventory: inventory,
      discoveryMessage: "",
    };
  }

  const pool = emptyItems.length > 0 ? emptyItems : lowItems;
  if (pool.length === 0) {
    return {
      foundItem: null,
      updatedInventory: inventory,
      discoveryMessage:
        mode === "active-search"
          ? "Your supply pack is already completely full!"
          : "",
    };
  }

  // Prefer the most depleted item deterministically using stageIndex offset
  const sortedPool = [...pool].sort((a, b) => a.quantity - b.quantity);
  const target = sortedPool[stageIndex % sortedPool.length] || sortedPool[0];

  const updatedInventory = inventory.map((item) =>
    item.id === target.id
      ? { ...item, quantity: Math.min(item.maxQuantity, item.quantity + 1) }
      : item
  );

  const templates =
    DISCOVERY_TEMPLATES[expeditionId]?.[target.category] ||
    ["Found an abandoned trail stash containing +1"];
  const prefix = templates[(stageIndex + target.name.length) % templates.length];

  return {
    foundItem: target,
    updatedInventory,
    discoveryMessage: `${prefix} ${target.name}!`,
  };
}

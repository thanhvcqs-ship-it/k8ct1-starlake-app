export interface CoffeePlayer {
  id: string;
  name: string;
}

/** Default players for the Starbucks 2-payer ladder game, in display order. */
export const COFFEE_PLAYERS: CoffeePlayer[] = [
  { id: "p-kim", name: "Kim" },
  { id: "p-thanh", name: "Thanh" },
  { id: "p-nam", name: "Nam" },
  { id: "p-giang", name: "Giang" },
  { id: "p-quang", name: "Quang" },
  { id: "p-hieu", name: "Hieu" },
  { id: "p-thinh", name: "Thinh" },
  { id: "p-nhung", name: "Nhung" },
  { id: "p-cuc", name: "Cuc" },
  { id: "p-my-linh", name: "My Linh" },
  { id: "p-kieu-linh", name: "Kieu Linh" },
];

/** Kim pays a fixed contribution and is excluded from the random 2-payer ladder. */
export const KIM_PLAYER_ID = "p-kim";
export const KIM_FIXED_CONTRIBUTION_VND = 500000;

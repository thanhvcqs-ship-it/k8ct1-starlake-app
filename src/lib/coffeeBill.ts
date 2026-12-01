export interface CoffeeOrderItem {
  id: string;
  playerId: string;
  itemName: string;
  size: "Tall" | "Grande" | "Venti";
  quantity: number;
  unitPriceVnd: number;
}

export interface CoffeeCalcSummary {
  itemsTotalVnd: number;
  discountVnd: number;
  vatVnd: number;
  grandTotalVnd: number;
  leaderPaidVnd: number;
  remainingVnd: number;
  payer1Id: string | null;
  payer2Id: string | null;
  payer1AmountVnd: number;
  payer2AmountVnd: number;
  isExact: boolean;
}

export function calculateExactCoffeeBill(params: {
  orders: CoffeeOrderItem[];
  discountVnd: number;
  vatPercent: number;
  leaderPaidVnd: number;
  payer1Id: string | null;
  payer2Id: string | null;
  payer1Percent?: number;
}): CoffeeCalcSummary {
  const itemsTotalVnd = params.orders.reduce((acc, row) => {
    const q = Math.max(0, Math.round(row.quantity));
    const p = Math.max(0, Math.round(row.unitPriceVnd));
    return acc + q * p;
  }, 0);

  const discountVnd = Math.min(
    itemsTotalVnd,
    Math.max(0, Math.round(params.discountVnd))
  );
  const afterDiscount = itemsTotalVnd - discountVnd;

  // Quy đổi % sang basis points (1% = 100 bps) để tránh lỗi số thực
  const vatBps = Math.max(0, Math.round(params.vatPercent * 100));
  const vatVnd = Math.round((afterDiscount * vatBps) / 10_000);
  const grandTotalVnd = afterDiscount + vatVnd;

  const leaderPaidVnd = Math.min(
    grandTotalVnd,
    Math.max(0, Math.round(params.leaderPaidVnd))
  );
  const remainingVnd = Math.max(0, grandTotalVnd - leaderPaidVnd);

  const validPair = Boolean(
    params.payer1Id && params.payer2Id && params.payer1Id !== params.payer2Id
  );
  const p1Pct = Math.min(
    100,
    Math.max(0, Math.round(params.payer1Percent ?? 50))
  );

  let payer1AmountVnd = 0;
  let payer2AmountVnd = 0;

  if (validPair) {
    payer1AmountVnd = Math.floor((remainingVnd * p1Pct) / 100);
    payer2AmountVnd = remainingVnd - payer1AmountVnd;
  }

  const isExact =
    leaderPaidVnd + payer1AmountVnd + payer2AmountVnd === grandTotalVnd;

  return {
    itemsTotalVnd,
    discountVnd,
    vatVnd,
    grandTotalVnd,
    leaderPaidVnd,
    remainingVnd,
    payer1Id: validPair ? params.payer1Id : null,
    payer2Id: validPair ? params.payer2Id : null,
    payer1AmountVnd,
    payer2AmountVnd,
    isExact,
  };
}

export function pickTwoPayersByLadder(
  activeIds: string[],
  seed: number
): {
  rungs: Array<{ row: number; col: number }>;
  numRows: number;
  twoPayers: [string, string] | null;
} {
  const n = activeIds.length;
  if (n < 3) {
    return { rungs: [], numRows: 6, twoPayers: null };
  }

  let state = (seed >>> 0) || 20261201;
  const rand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  const numRows = Math.max(7, n + 2);
  const rungs: Array<{ row: number; col: number }> = [];

  for (let row = 0; row < numRows; row++) {
    let col = 0;
    while (col < n - 1) {
      if (rand() < 0.44) {
        rungs.push({ row, col });
        col += 2;
      } else {
        col += 1;
      }
    }
  }

  const topToBottom: number[] = [];
  for (let startCol = 0; startCol < n; startCol++) {
    let curr = startCol;
    for (let row = 0; row < numRows; row++) {
      if (rungs.some((r) => r.row === row && r.col === curr)) curr += 1;
      else if (rungs.some((r) => r.row === row && r.col === curr - 1)) curr -= 1;
    }
    topToBottom.push(curr);
  }

  const slotToTop = Array<number>(n).fill(0);
  topToBottom.forEach((slot, topCol) => {
    slotToTop[slot] = topCol;
  });

  const p1 = activeIds[slotToTop[0]];
  const p2 = activeIds[slotToTop[1]];

  return {
    rungs,
    numRows,
    twoPayers: p1 && p2 && p1 !== p2 ? [p1, p2] : null,
  };
}

export function formatMoneyVnd(val: number): string {
  return `${Math.round(val).toLocaleString("en-US")} ₫`;
}

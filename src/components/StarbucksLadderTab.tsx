import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  STARBUCKS_HANOI_MENU,
  calcItemPriceVnd,
  type CupSize,
} from "../data/starbucksHanoi";
import { COFFEE_PLAYERS, KIM_PLAYER_ID } from "../data/coffeePlayers";
import {
  calculateExactCoffeeBill,
  formatMoneyVnd,
  pickTwoPayersByLadder,
  type CoffeeOrderItem,
} from "../lib/coffeeBill";
import { SPIN_DURATION_MS } from "../lib/spin";

interface Member {
  id: string;
  name: string;
  active: boolean;
}

const INITIAL_MEMBERS: Member[] = COFFEE_PLAYERS.map((p) => ({ ...p, active: true }));

// Ladder layout: fixed-size SVG (scrolls horizontally instead of shrinking or clipping).
const LADDER_PAD = 40; // room for the first/last name labels
const LADDER_GAP = 66; // column spacing, wide enough for "Kieu Linh" at 11px
const ladderColX = (i: number) => LADDER_PAD + i * LADDER_GAP;
const ladderWidth = (n: number) => ladderColX(Math.max(n - 1, 0)) + LADDER_PAD;

// Confetti pieces: fixed offsets so the burst looks the same every time.
const CONFETTI_COLORS = ["#e5c48b", "#0d3b38", "#f4efe6", "#c9a463"];
const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  dx: `${((i * 37) % 220) - 110}px`,
  dy: `${-(70 + ((i * 53) % 130))}px`,
  rot: `${(i * 97) % 540}deg`,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
}));

const inputCls =
  "w-full rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm";
const labelCls = "block text-xs font-semibold text-[#5d6660] mb-1";

export const StarbucksLadderTab: React.FC = () => {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [newMemberName, setNewMemberName] = useState<string>("");

  const [whoOrders, setWhoOrders] = useState<string>(KIM_PLAYER_ID);
  const [menuId, setMenuId] = useState<string>(STARBUCKS_HANOI_MENU[1].id);
  const [size, setSize] = useState<CupSize>("Grande");
  const [quantity, setQuantity] = useState<number>(1);

  const [orders, setOrders] = useState<CoffeeOrderItem[]>([
    {
      id: "seed-1",
      playerId: KIM_PLAYER_ID,
      itemName: "Caffè Latte",
      size: "Grande",
      quantity: 1,
      unitPriceVnd: 85000,
    },
    {
      id: "seed-2",
      playerId: "p-thanh",
      itemName: "Caramel Macchiato",
      size: "Grande",
      quantity: 1,
      unitPriceVnd: 95000,
    },
  ]);

  const [discountVnd, setDiscountVnd] = useState<number>(0);
  const [vatPercent, setVatPercent] = useState<number>(8);
  const [kimContributionVnd, setKimContributionVnd] = useState<number>(500000);
  const [payer1Percent, setPayer1Percent] = useState<number>(50);

  const [seed, setSeed] = useState<number>(20261201);
  const [spinId, setSpinId] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean>(false);

  // Suspense sequence state
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [cycleName, setCycleName] = useState<string>("");
  const timerRef = useRef<number | null>(null);
  const [burst, setBurst] = useState<number>(0);

  const activeMembers = useMemo(
    () => members.filter((m) => m.active),
    [members]
  );

  // Kim always pays the fixed contribution, so Kim is excluded from the random ladder pool.
  const poolMembers = useMemo(
    () => activeMembers.filter((m) => m.id !== KIM_PLAYER_ID),
    [activeMembers]
  );
  const ladderCandidateIds = useMemo(
    () => poolMembers.map((m) => m.id),
    [poolMembers]
  );

  const ladder = useMemo(
    () => pickTwoPayersByLadder(ladderCandidateIds, seed),
    [ladderCandidateIds, seed]
  );

  // Payers stay hidden until the suspense sequence finishes.
  const payer1Id = revealed ? ladder.twoPayers?.[0] ?? null : null;
  const payer2Id = revealed ? ladder.twoPayers?.[1] ?? null : null;

  // Kim covers up to the fixed amount; anything above it is split between the two payers.
  const preview = useMemo(
    () =>
      calculateExactCoffeeBill({
        orders,
        discountVnd,
        vatPercent,
        leaderPaidVnd: 0,
        payer1Id: null,
        payer2Id: null,
      }),
    [orders, discountVnd, vatPercent]
  );
  const kimEffectiveVnd = Math.min(
    preview.grandTotalVnd,
    Math.max(0, Math.round(kimContributionVnd))
  );

  const summary = useMemo(
    () =>
      calculateExactCoffeeBill({
        orders,
        discountVnd,
        vatPercent,
        leaderPaidVnd: kimEffectiveVnd,
        payer1Id,
        payer2Id,
        payer1Percent,
      }),
    [
      orders,
      discountVnd,
      vatPercent,
      kimEffectiveVnd,
      payer1Id,
      payer2Id,
      payer1Percent,
    ]
  );

  // Stop any running timer if the tab unmounts mid-spin.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const pickedPair = revealed && Boolean(payer1Id && payer2Id);
  const statusText = isSpinning
    ? "Revealing…"
    : !pickedPair
      ? "Ready to Spin"
      : summary.isExact
        ? "✓ Exact Match"
        : "⚠ Mismatch";
  const statusCls = isSpinning
    ? "bg-[#e5c48b] text-[#1f2421]"
    : !pickedPair
      ? "bg-[#efe7d8] text-[#5d6660]"
      : summary.isExact
        ? "bg-emerald-100 text-emerald-900"
        : "bg-rose-100 text-rose-900";

  // Ends the suspense: stops the timer, locks in the seeded result, and fires the confetti.
  const finishSpin = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    setIsSpinning(false);
    setSecondsLeft(0);
    setRevealed(true);
    setBurst((b) => b + 1);
  };

  const startFiveSecondSpin = () => {
    if (isSpinning || ladderCandidateIds.length < 3) return;

    const nextSeed = seed + 971;
    setSeed(nextSeed);
    setSpinId((n) => n + 1);
    setRevealed(false);
    setIsSpinning(true);
    setSecondsLeft(SPIN_DURATION_MS / 1000);

    const startTime = Date.now();
    const durationMs = SPIN_DURATION_MS;

    timerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));
      setSecondsLeft(remaining);

      // Random names keep the suspense going; the actual payers come from the seeded ladder.
      const randMember = poolMembers[Math.floor(Math.random() * poolMembers.length)];
      if (randMember) setCycleName(randMember.name);

      if (elapsed >= durationMs) finishSpin();
    }, 90);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newMemberName.trim();
    if (!name) return;
    const id = `m-${Date.now()}`;
    setMembers((prev) => [...prev, { id, name, active: true }]);
    setNewMemberName("");
    setRevealed(false);
  };

  const handleAddDrink = (e: React.FormEvent) => {
    e.preventDefault();
    const item =
      STARBUCKS_HANOI_MENU.find((x) => x.id === menuId) ?? STARBUCKS_HANOI_MENU[0];
    const unitPriceVnd = calcItemPriceVnd(item, size);
    setOrders((prev) => [
      ...prev,
      {
        id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        playerId: whoOrders,
        itemName: item.name,
        size,
        quantity: Math.max(1, Math.round(quantity)),
        unitPriceVnd,
      },
    ]);
    setRevealed(false);
  };

  const p1 = members.find((m) => m.id === payer1Id);
  const p2 = members.find((m) => m.id === payer2Id);
  const showRungs = isSpinning || revealed;

  return (
    <div className="max-w-6xl mx-auto w-full">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: menu, bill and totals */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#fffdf9] border border-[#e3d9c8] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Starbucks Hanoi Menu & Bill</h2>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusCls}`}>
                {statusText}
              </span>
            </div>

            <form onSubmit={handleAddDrink} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Orderer</label>
                <select
                  value={whoOrders}
                  onChange={(e) => setWhoOrders(e.target.value)}
                  className={inputCls}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Starbucks Hanoi Drink</label>
                <select
                  value={menuId}
                  onChange={(e) => setMenuId(e.target.value)}
                  className={inputCls}
                >
                  {STARBUCKS_HANOI_MENU.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({formatMoneyVnd(m.basePriceVnd)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Size</label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value as CupSize)}
                  className={inputCls}
                >
                  <option value="Tall">Tall (+0 ₫)</option>
                  <option value="Grande">Grande (+10,000 ₫)</option>
                  <option value="Venti">Venti (+20,000 ₫)</option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <div className="w-24">
                  <label className={labelCls}>Qty</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className={inputCls}
                  />
                </div>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 rounded-xl bg-[#0d3b38] hover:bg-[#092b29] text-white text-sm font-semibold"
                >
                  + Add to Bill
                </button>
              </div>
            </form>

            <div className="divide-y divide-[#efe7d8] border-t border-[#efe7d8] pt-2">
              {orders.map((row) => {
                const person = members.find((m) => m.id === row.playerId);
                return (
                  <div key={row.id} className="py-2 flex items-center justify-between text-sm gap-2">
                    <div>
                      <strong>{person?.name ?? "Guest"}:</strong> {row.itemName} ({row.size}) × {row.quantity}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">
                        {formatMoneyVnd(row.quantity * row.unitPriceVnd)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOrders((prev) => prev.filter((x) => x.id !== row.id));
                          setRevealed(false);
                        }}
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#efe7d8] text-xs">
              <div>
                <label className="block font-semibold text-[#5d6660] mb-1">Discount (VND)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={discountVnd}
                  onChange={(e) => setDiscountVnd(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6c7b2] bg-white px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5d6660] mb-1">VAT (%)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={vatPercent}
                  onChange={(e) => setVatPercent(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6c7b2] bg-white px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5d6660] mb-1">Kim's Contribution (VND)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={kimContributionVnd}
                  onChange={(e) => setKimContributionVnd(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6c7b2] bg-white px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5d6660] mb-1">Payer 1 Split (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={payer1Percent}
                  onChange={(e) => setPayer1Percent(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6c7b2] bg-white px-2.5 py-2 text-sm"
                />
              </div>
            </div>

            <div className="bg-[#faf6ee] border border-[#e5dac7] rounded-xl p-4 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <strong>{formatMoneyVnd(summary.itemsTotalVnd)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Discount</span>
                <strong>-{formatMoneyVnd(summary.discountVnd)}</strong>
              </div>
              <div className="flex justify-between">
                <span>VAT ({vatPercent}%)</span>
                <strong>+{formatMoneyVnd(summary.vatVnd)}</strong>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-[#e5dac7] text-base font-bold text-[#0d3b38]">
                <span>Grand Total</span>
                <span>{formatMoneyVnd(summary.grandTotalVnd)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#5d6660]">
                <span>Kim's Fixed Contribution</span>
                <strong>{formatMoneyVnd(kimEffectiveVnd)}</strong>
              </div>
              <div className="flex justify-between text-xs text-[#5d6660]">
                <span>Remaining Split (2 Payers)</span>
                <strong>{formatMoneyVnd(summary.remainingVnd)}</strong>
              </div>
            </div>

            {pickedPair && p1 && p2 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300">
                  <div className="text-xs font-bold text-amber-900">Payer #1: {p1.name}</div>
                  <div className="text-base font-bold mt-1">
                    {formatMoneyVnd(summary.payer1AmountVnd)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300">
                  <div className="text-xs font-bold text-amber-900">Payer #2: {p2.name}</div>
                  <div className="text-base font-bold mt-1">
                    {formatMoneyVnd(summary.payer2AmountVnd)}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#67706a] italic">
                Press &ldquo;Spin to Pick 2 Payers&rdquo; to choose the two payers who split the remaining amount.
              </p>
            )}
          </div>
        </div>

        {/* Right: 2-payer ladder game */}
        <div className="lg:col-span-5 relative overflow-hidden bg-[#fffdf9] border border-[#e3d9c8] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">2-Payer Ladder Game</h2>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#efe7d8]">
              {poolMembers.length} in pool · {activeMembers.length} total
            </span>
          </div>

          <form onSubmit={handleAddMember} className="flex gap-2">
            <input
              type="text"
              placeholder="Add participant name..."
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              className="flex-1 rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#efe7d8] hover:bg-[#e3d5be] text-sm font-semibold"
            >
              Add
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={isSpinning}
                onClick={() => {
                  setMembers((prev) =>
                    prev.map((x) => (x.id === m.id ? { ...x, active: !x.active } : x))
                  );
                  setRevealed(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border disabled:opacity-50 ${
                  m.active
                    ? "bg-[#faf6ee] border-[#d6c7b2]"
                    : "bg-stone-100 border-stone-200 text-stone-400 line-through"
                }`}
              >
                {m.active ? "✓" : "×"} {m.name}
                {m.id === KIM_PLAYER_ID ? " (fixed)" : ""}
              </button>
            ))}
          </div>

          {ladderCandidateIds.length < 3 ? (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
              At least 3 participants (excluding Kim) are needed to pick 2 payers.
            </div>
          ) : (
            <>
              {isSpinning && (
                <div className="rounded-xl bg-[#0d3b38] text-[#e5c48b] p-4 text-center space-y-1">
                  <div className="text-xs tracking-widest uppercase">Revealing in</div>
                  <div className="text-4xl font-bold tabular-nums">{secondsLeft}</div>
                  <div className="text-sm text-[#f4efe6]">
                    Drawing… <span className="font-semibold">{cycleName}</span>
                  </div>
                </div>
              )}

              <div
                className={`bg-[#faf6ee] border border-[#e5dac7] rounded-xl p-3 overflow-x-auto ${
                  isSpinning ? "ladder-glow" : ""
                }`}
              >
                <svg
                  width={ladderWidth(poolMembers.length)}
                  height={205}
                  className="select-none"
                  role="img"
                  aria-label="Ladder choosing two payers"
                >
                  {poolMembers.map((m, idx) => {
                    const x = ladderColX(idx);
                    const isChosen = revealed && (m.id === payer1Id || m.id === payer2Id);
                    return (
                      <g key={m.id}>
                        <text
                          x={x}
                          y={16}
                          textAnchor="middle"
                          fontSize="11"
                          fontWeight={isChosen ? "700" : "500"}
                          fill={isChosen ? "#0d3b38" : "#1f2421"}
                          className={isChosen ? "winner-pop" : undefined}
                        >
                          {m.name}
                        </text>
                        <line x1={x} y1={24} x2={x} y2={180} stroke="#c8b9a3" strokeWidth="2.5" />
                        <circle
                          cx={x}
                          cy={191}
                          r={10}
                          fill={revealed && idx < 2 ? "#0d3b38" : "#efe7d8"}
                          className={isChosen ? "winner-pop" : undefined}
                        />
                        <text
                          x={x}
                          y={195}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fill={revealed && idx < 2 ? "#ffffff" : "#4a524d"}
                        >
                          {revealed && idx < 2 ? "PAY" : "•"}
                        </text>
                      </g>
                    );
                  })}

                  {/* Keyed by spin so the rungs redraw from top to bottom on every spin. */}
                  <g key={spinId}>
                    {ladder.rungs.map((r, i) => {
                      const y = 34 + ((r.row + 0.5) / ladder.numRows) * 138;
                      return (
                        <line
                          key={i}
                          x1={ladderColX(r.col)}
                          y1={y}
                          x2={ladderColX(r.col + 1)}
                          y2={y}
                          stroke="#8b6b43"
                          strokeWidth="2.5"
                          pathLength={1}
                          className={showRungs ? "ladder-rung-draw" : undefined}
                          style={
                            showRungs
                              ? { animationDelay: `${(r.row / ladder.numRows) * (SPIN_DURATION_MS / 1000) * 0.8}s` }
                              : undefined
                          }
                        />
                      );
                    })}
                  </g>
                </svg>
              </div>

              {isSpinning ? (
                <button
                  type="button"
                  onClick={finishSpin}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#0d3b38] text-[#0d3b38] font-semibold text-sm hover:bg-[#efe7d8]"
                >
                  Skip / Reveal Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startFiveSecondSpin}
                  className="w-full py-3 px-4 rounded-xl bg-[#0d3b38] hover:bg-[#092b29] text-white font-bold text-sm transition"
                >
                  Spin to Pick 2 Payers
                </button>
              )}
            </>
          )}

          {burst > 0 && (
            <div key={burst} className="confetti-layer" aria-hidden="true">
              {CONFETTI.map((c, i) => (
                <span
                  key={i}
                  className="confetti-piece"
                  style={
                    {
                      "--dx": c.dx,
                      "--dy": c.dy,
                      "--rot": c.rot,
                      "--c": c.color,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

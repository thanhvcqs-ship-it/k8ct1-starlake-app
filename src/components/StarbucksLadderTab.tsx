import React, { useMemo, useState } from "react";
import {
  STARBUCKS_HANOI_MENU,
  calcItemPriceVnd,
  type CupSize,
} from "../data/starbucksHanoi";
import { COFFEE_PLAYERS } from "../data/coffeePlayers";
import {
  calculateExactCoffeeBill,
  formatMoneyVnd,
  pickTwoPayersByLadder,
  type CoffeeOrderItem,
} from "../lib/coffeeBill";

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

export const StarbucksLadderTab: React.FC = () => {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [newMemberName, setNewMemberName] = useState<string>("");

  const [whoOrders, setWhoOrders] = useState<string>("p-kim");
  const [menuId, setMenuId] = useState<string>(STARBUCKS_HANOI_MENU[1].id);
  const [size, setSize] = useState<CupSize>("Grande");
  const [quantity, setQuantity] = useState<number>(1);

  const [orders, setOrders] = useState<CoffeeOrderItem[]>([
    {
      id: "seed-1",
      playerId: "p-kim",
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
  const [leaderPaidVnd, setLeaderPaidVnd] = useState<number>(0);
  const [payer1Percent, setPayer1Percent] = useState<number>(50);

  const [seed, setSeed] = useState<number>(20261201);
  const [revealed, setRevealed] = useState<boolean>(false);

  const activeMembers = useMemo(
    () => members.filter((m) => m.active),
    [members]
  );

  const ladder = useMemo(
    () =>
      pickTwoPayersByLadder(
        activeMembers.map((m) => m.id),
        seed
      ),
    [activeMembers, seed]
  );

  const payer1Id = revealed ? ladder.twoPayers?.[0] ?? null : null;
  const payer2Id = revealed ? ladder.twoPayers?.[1] ?? null : null;

  const summary = useMemo(
    () =>
      calculateExactCoffeeBill({
        orders,
        discountVnd,
        vatPercent,
        leaderPaidVnd,
        payer1Id,
        payer2Id,
        payer1Percent,
      }),
    [
      orders,
      discountVnd,
      vatPercent,
      leaderPaidVnd,
      payer1Id,
      payer2Id,
      payer1Percent,
    ]
  );

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newMemberName.trim();
    if (!name) return;
    const id = `m-${Date.now()}`;
    setMembers((prev) => [...prev, { id, name, active: true }]);
    setWhoOrders(id);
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
  };

  const p1 = members.find((m) => m.id === payer1Id);
  const p2 = members.find((m) => m.id === payer2Id);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Trái: Menu Starbucks Hà Nội & Tính toán */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-[#fffdf9] border border-[#e3d9c8] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              Starbucks Hanoi Menu & Hóa đơn
            </h2>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                summary.isExact
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-rose-100 text-rose-900"
              }`}
            >
              {summary.isExact ? "✓ Khớp tổng 100%" : "⚠ Lệch tổng"}
            </span>
          </div>

          <form
            onSubmit={handleAddDrink}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <div>
              <label className="block text-xs font-semibold text-[#5d6660] mb-1">
                Người gọi món
              </label>
              <select
                value={whoOrders}
                onChange={(e) => setWhoOrders(e.target.value)}
                className="w-full rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5d6660] mb-1">
                Món Starbucks Hà Nội
              </label>
              <select
                value={menuId}
                onChange={(e) => setMenuId(e.target.value)}
                className="w-full rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
              >
                {STARBUCKS_HANOI_MENU.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({formatMoneyVnd(m.basePriceVnd)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5d6660] mb-1">
                Size
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value as CupSize)}
                className="w-full rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
              >
                <option value="Tall">Tall (+0 ₫)</option>
                <option value="Grande">Grande (+10.000 ₫)</option>
                <option value="Venti">Venti (+20.000 ₫)</option>
              </select>
            </div>

            <div className="flex items-end gap-2">
              <div className="w-24">
                <label className="block text-xs font-semibold text-[#5d6660] mb-1">
                  Số lượng
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="flex-1 py-2 px-4 rounded-xl bg-[#0d3b38] hover:bg-[#092b29] text-white text-sm font-semibold"
              >
                + Thêm vào bill
              </button>
            </div>
          </form>

          <div className="divide-y divide-[#efe7d8] border-t border-[#efe7d8] pt-2">
            {orders.map((row) => {
              const person = members.find((m) => m.id === row.playerId);
              return (
                <div
                  key={row.id}
                  className="py-2 flex items-center justify-between text-sm gap-2"
                >
                  <div>
                    <strong>{person?.name ?? "Khách"}:</strong> {row.itemName}{" "}
                    ({row.size}) × {row.quantity}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">
                      {formatMoneyVnd(row.quantity * row.unitPriceVnd)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOrders((prev) => prev.filter((x) => x.id !== row.id))
                      }
                      className="text-xs text-rose-600 hover:underline"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#efe7d8] text-xs">
            <div>
              <label className="block font-semibold text-[#5d6660] mb-1">
                Giảm giá (₫)
              </label>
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
              <label className="block font-semibold text-[#5d6660] mb-1">
                VAT (%)
              </label>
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
              <label className="block font-semibold text-[#5d6660] mb-1">
                Leader góp (₫)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={leaderPaidVnd}
                onChange={(e) => setLeaderPaidVnd(Number(e.target.value))}
                className="w-full rounded-xl border border-[#d6c7b2] bg-white px-2.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#5d6660] mb-1">
                Tỷ lệ Payer 1 (%)
              </label>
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
              <span>Tiền món:</span>
              <strong>{formatMoneyVnd(summary.itemsTotalVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>Giảm giá:</span>
              <strong>-{formatMoneyVnd(summary.discountVnd)}</strong>
            </div>
            <div className="flex justify-between">
              <span>VAT ({vatPercent}%):</span>
              <strong>+{formatMoneyVnd(summary.vatVnd)}</strong>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-[#e5dac7] text-base font-bold text-[#0d3b38]">
              <span>Tổng thanh toán:</span>
              <span>{formatMoneyVnd(summary.grandTotalVnd)}</span>
            </div>
            <div className="flex justify-between text-xs text-[#5d6660]">
              <span>Còn lại chia cho 2 người:</span>
              <strong>{formatMoneyVnd(summary.remainingVnd)}</strong>
            </div>
          </div>

          {revealed && p1 && p2 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300">
                <div className="text-xs font-bold text-amber-900">
                  Người trả #1: {p1.name}
                </div>
                <div className="text-base font-bold mt-1">
                  {formatMoneyVnd(summary.payer1AmountVnd)}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300">
                <div className="text-xs font-bold text-amber-900">
                  Người trả #2: {p2.name}
                </div>
                <div className="text-base font-bold mt-1">
                  {formatMoneyVnd(summary.payer2AmountVnd)}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#67706a] italic">
              Bấm &ldquo;Quay chọn 2 người trả&rdquo; bên phải để tính số tiền cho 2 người được chọn.
            </p>
          )}
        </div>
      </div>

      {/* Phải: Game chọn 2 người trả */}
      <div className="lg:col-span-5 bg-[#fffdf9] border border-[#e3d9c8] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Mini-Game Chọn 2 Người Trả</h2>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#efe7d8]">
            {activeMembers.length} người
          </span>
        </div>

        <form onSubmit={handleAddMember} className="flex gap-2">
          <input
            type="text"
            placeholder="Thêm tên người tham gia..."
            value={newMemberName}
            onChange={(e) => setNewMemberName(e.target.value)}
            className="flex-1 rounded-xl border border-[#d6c7b2] bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#efe7d8] hover:bg-[#e3d5be] text-sm font-semibold"
          >
            Thêm
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {members.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMembers((prev) =>
                  prev.map((x) =>
                    x.id === m.id ? { ...x, active: !x.active } : x
                  )
                );
                setRevealed(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                m.active
                  ? "bg-[#faf6ee] border-[#d6c7b2]"
                  : "bg-stone-100 border-stone-200 text-stone-400 line-through"
              }`}
            >
              {m.active ? "✓" : "×"} {m.name}
            </button>
          ))}
        </div>

        {activeMembers.length < 3 ? (
          <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
            Cần tối thiểu 3 người tham gia để chọn 2 người thanh toán.
          </div>
        ) : (
          <>
            <div className="bg-[#faf6ee] border border-[#e5dac7] rounded-xl p-3 overflow-x-auto">
              <svg
                width={ladderWidth(activeMembers.length)}
                height={205}
                className="select-none"
                role="img"
                aria-label="Ladder choosing two payers"
              >
                {activeMembers.map((m, idx) => {
                  const x = ladderColX(idx);
                  const isChosen =
                    revealed && (m.id === payer1Id || m.id === payer2Id);
                  return (
                    <g key={m.id}>
                      <text
                        x={x}
                        y={16}
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight={isChosen ? "700" : "500"}
                        fill={isChosen ? "#0d3b38" : "#1f2421"}
                      >
                        {m.name}
                      </text>
                      <line
                        x1={x}
                        y1={24}
                        x2={x}
                        y2={180}
                        stroke="#c8b9a3"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx={x}
                        cy={191}
                        r={10}
                        fill={revealed && idx < 2 ? "#0d3b38" : "#efe7d8"}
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

                {ladder.rungs.map((r, i) => {
                  const y = 34 + ((r.row + 0.5) / ladder.numRows) * 138;
                  const x1 = ladderColX(r.col);
                  const x2 = ladderColX(r.col + 1);
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke="#8b6b43"
                      strokeWidth="2.5"
                    />
                  );
                })}
              </svg>
            </div>

            <button
              type="button"
              onClick={() => {
                setSeed((s) => s + 971);
                setRevealed(true);
              }}
              className="w-full py-3 px-4 rounded-xl bg-[#0d3b38] hover:bg-[#092b29] text-white font-bold text-sm transition"
            >
              Quay chọn 2 người trả
            </button>
          </>
        )}
      </div>
    </section>
  );
};

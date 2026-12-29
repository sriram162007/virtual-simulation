import { ArrowDownLeft, ArrowUpRight, RotateCcw, Save, TrendingUp } from 'lucide-react';
import { PROPERTIES_CATALOG } from '../data/world';
import type { GameState } from '../types/game';
import { ONE_CRORE } from '../types/game';
import { formatINR } from '../engine/format';
import { computeDailySummary } from '../engine/simulation';

interface FinancialLedgerProps {
  state: GameState;
  onManualSave: () => void;
  onResetGame: () => void;
}

export function FinancialLedger({
  state,
  onManualSave,
  onResetGame,
}: FinancialLedgerProps) {
  const summary = computeDailySummary(state);
  const propertyAssetValue = state.ownedProperties.reduce((sum, id) => {
    const p = PROPERTIES_CATALOG.find((x) => x.id === id);
    return sum + (p?.price ?? 0);
  }, 0);
  const netWorth = state.cashBalance + propertyAssetValue;
  const pct = Math.min(100, (state.cumulativeEarnings / ONE_CRORE) * 100);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-emerald-300 font-semibold">
            Transparent Empire Accounting
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
            Financial Dashboard &amp; Ledger
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onManualSave}
            className="px-4 py-2 rounded-xl glass-gold text-xs font-semibold text-amber-200 flex items-center gap-1.5 cursor-pointer hover:brightness-110"
          >
            <Save className="w-3.5 h-3.5" />
            Save Game
          </button>
          <button
            onClick={() => {
              if (window.confirm('Reset your SHAMEERVERSE progress back to Day 1 (₹10,000)?')) {
                onResetGame();
              }
            }}
            className="px-4 py-2 rounded-xl glass-panel text-xs font-medium text-rose-300 hover:border-rose-400/40 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Distinct Core Accounting Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-slate-400">Cash Balance</div>
          <div className="font-mono-num text-xl font-bold text-white mt-1">
            {formatINR(state.cashBalance, true)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Liquid funds available</div>
        </div>
        <div className="glass-gold rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-amber-300">Accumulated Earnings</div>
          <div className="font-mono-num text-xl font-bold text-amber-200 mt-1">
            {formatINR(state.cumulativeEarnings, true)}
          </div>
          <div className="text-[11px] text-amber-300/80 mt-0.5">{pct.toFixed(2)}% of ₹1 Cr target</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-slate-400">Total Revenue</div>
          <div className="font-mono-num text-xl font-bold text-emerald-400 mt-1">
            {formatINR(state.totalRevenue, true)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Gross inflows</div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-[10px] uppercase tracking-widest text-slate-400">Total Expenses</div>
          <div className="font-mono-num text-xl font-bold text-rose-400 mt-1">
            {formatINR(state.totalExpenses, true)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Overhead, payroll &amp; deals</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 col-span-2 lg:col-span-1">
          <div className="text-[10px] uppercase tracking-widest text-slate-400">Net Profit / Worth</div>
          <div
            className={`font-mono-num text-xl font-bold mt-1 ${
              state.totalNetProfit >= 0 ? 'text-cyan-300' : 'text-rose-400'
            }`}
          >
            {formatINR(state.totalNetProfit, true)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Worth: {formatINR(netWorth, true)}
          </div>
        </div>
      </div>

      {/* Daily Run-Rate Breakdown */}
      <div className="glass-panel rounded-2xl p-5 grid sm:grid-cols-4 gap-4">
        <div>
          <div className="text-xs text-slate-400">Recurring Venture Rev</div>
          <div className="font-mono-num text-lg font-bold text-emerald-400">
            +{formatINR(summary.dailyRecurringRevenue)}/d
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Property Rental Income</div>
          <div className="font-mono-num text-lg font-bold text-amber-300">
            +{formatINR(summary.dailyRentIncome)}/d
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Overhead &amp; Payroll</div>
          <div className="font-mono-num text-lg font-bold text-rose-400">
            -{formatINR(summary.totalDailyOutflow)}/d
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className={`w-5 h-5 ${summary.netDaily >= 0 ? 'text-emerald-400' : 'text-rose-400'}`} />
          <div>
            <div className="text-xs text-slate-400">Net Daily Cashflow</div>
            <div className={`font-mono-num text-lg font-bold ${summary.netDaily >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {summary.netDaily >= 0 ? '+' : ''}
              {formatINR(summary.netDaily)}/d
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-white">Transaction History</h2>
          <span className="text-[11px] font-mono-num text-slate-400">
            {state.ledger.length} entries recorded
          </span>
        </div>
        <div className="divide-y divide-white/5 max-h-[420px] overflow-y-auto">
          {state.ledger.map((entry) => {
            const inflow = entry.amount >= 0;
            return (
              <div
                key={entry.id}
                className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-1.5 rounded-lg shrink-0 ${
                      inflow
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {inflow ? (
                      <ArrowDownLeft className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm text-white font-medium truncate">
                      {entry.description}
                    </div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                      Day {entry.day} · {entry.category}
                    </div>
                  </div>
                </div>
                <div
                  className={`font-mono-num text-xs sm:text-sm font-bold shrink-0 ${
                    inflow ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {inflow ? '+' : ''}
                  {formatINR(entry.amount)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

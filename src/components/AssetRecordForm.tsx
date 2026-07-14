"use client";

import { useState } from "react";

interface InvestmentAccountData {
  id: string;
  name: string;
}

interface AssetRecordFormProps {
  accounts: InvestmentAccountData[];
  onAdded: () => void;
}

interface AccountInputState {
  assetAmount: string;
  profitLossAmount: string;
}

export function AssetRecordForm({ accounts, onAdded }: AssetRecordFormProps) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [inputs, setInputs] = useState<Record<string, AccountInputState>>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateInput = (accountId: string, field: keyof AccountInputState, value: string) => {
    setInputs((prev) => ({
      ...prev,
      [accountId]: { ...prev[accountId], [field]: value } as AccountInputState,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const targets = accounts.filter((a) => {
      const input = inputs[a.id];
      return input && input.assetAmount !== "" && input.profitLossAmount !== "";
    });

    if (targets.length === 0) {
      setError("少なくとも1つの口座に資産額と評価損益を入力してください");
      return;
    }

    setIsSubmitting(true);

    for (const account of targets) {
      const input = inputs[account.id];
      const res = await fetch("/api/asset-record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: account.id,
          date,
          assetAmount: Number(input.assetAmount),
          profitLossAmount: Number(input.profitLossAmount),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "記録に失敗しました");
        setIsSubmitting(false);
        return;
      }
    }

    setInputs({});
    setIsSubmitting(false);
    onAdded();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-neutral-800 bg-neutral-900 p-4">
      <h2 className="text-sm font-semibold text-emerald-400">資産・評価損益を記録</h2>
      <input
        type="date"
        required
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-emerald-500"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {accounts.map((account) => (
          <div key={account.id} className="space-y-2 rounded border border-neutral-800 p-3">
            <p className="text-xs text-neutral-400">{account.name}</p>
            <input
              type="number"
              step="0.01"
              placeholder="資産額（円）"
              value={inputs[account.id]?.assetAmount ?? ""}
              onChange={(e) => updateInput(account.id, "assetAmount", e.target.value)}
              className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-emerald-500"
            />
            <input
              type="number"
              step="0.01"
              placeholder="評価損益（円）"
              value={inputs[account.id]?.profitLossAmount ?? ""}
              onChange={(e) => updateInput(account.id, "profitLossAmount", e.target.value)}
              className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-emerald-500"
            />
          </div>
        ))}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        記録
      </button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </form>
  );
}

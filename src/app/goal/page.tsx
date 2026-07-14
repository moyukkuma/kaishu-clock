"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface InvestmentAccountData {
  id: string;
  name: string;
  initialAssetAmount: number;
  initialProfitLossAmount: number;
}

interface GoalData {
  id: string;
  title: string;
  targetAmount: number;
  startDate: string;
  dailyPaceAmount: number;
  investmentAccounts: InvestmentAccountData[];
}

interface AccountFormState {
  name: string;
  initialAssetAmount: string;
  initialProfitLossAmount: string;
}

const emptyAccounts: AccountFormState[] = [
  { name: "口座1", initialAssetAmount: "", initialProfitLossAmount: "0" },
  { name: "口座2", initialAssetAmount: "", initialProfitLossAmount: "0" },
];

function toDateInputValue(date: string | undefined): string {
  if (!date) return new Date().toISOString().slice(0, 10);
  return new Date(date).toISOString().slice(0, 10);
}

export default function GoalPage() {
  const router = useRouter();
  const [existingGoal, setExistingGoal] = useState<GoalData | null>(null);
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [startDate, setStartDate] = useState(toDateInputValue(undefined));
  const [dailyPaceAmount, setDailyPaceAmount] = useState("");
  const [accounts, setAccounts] = useState<AccountFormState[]>(emptyAccounts);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/goal")
      .then((res) => res.json())
      .then((data: GoalData | null) => {
        if (data) {
          setExistingGoal(data);
          setTitle(data.title);
          setTargetAmount(String(data.targetAmount));
          setStartDate(toDateInputValue(data.startDate));
          setDailyPaceAmount(String(data.dailyPaceAmount));
          if (data.investmentAccounts.length > 0) {
            setAccounts(
              emptyAccounts.map((fallback, i) => {
                const existing = data.investmentAccounts[i];
                return existing
                  ? {
                      name: existing.name,
                      initialAssetAmount: String(existing.initialAssetAmount),
                      initialProfitLossAmount: String(existing.initialProfitLossAmount),
                    }
                  : fallback;
              })
            );
          }
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const updateAccount = (index: number, field: keyof AccountFormState, value: string) => {
    setAccounts((prev) => prev.map((a, i) => (i === index ? { ...a, [field]: value } : a)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload = {
      title,
      targetAmount: Number(targetAmount),
      startDate,
      dailyPaceAmount: Number(dailyPaceAmount),
      accounts: accounts.map((a) => ({
        name: a.name || "口座",
        initialAssetAmount: Number(a.initialAssetAmount) || 0,
        initialProfitLossAmount: Number(a.initialProfitLossAmount) || 0,
      })),
    };

    const res = await fetch("/api/goal", {
      method: existingGoal ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "保存に失敗しました");
      return;
    }

    router.push("/");
    router.refresh();
  };

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center text-neutral-500">
        読み込み中...
      </div>
    );
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-lg border border-neutral-800 bg-neutral-900 p-8"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-amber-400">
            {existingGoal ? "目標を編集" : "目標を設定"}
          </h1>
          <Link href="/" className="text-sm text-neutral-400 hover:underline">
            戻る
          </Link>
        </div>

        <div className="space-y-1">
          <label className="block text-sm text-neutral-400">目標名</label>
          <input
            type="text"
            required
            placeholder="例: 指輪代"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm text-neutral-400">目標金額（円）</label>
          <input
            type="number"
            required
            min="1"
            step="1"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm text-neutral-400">節約開始日</label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm text-neutral-400">
            1日あたりの節約ペース（円/日）
          </label>
          <input
            type="number"
            required
            min="1"
            step="1"
            value={dailyPaceAmount}
            onChange={(e) => setDailyPaceAmount(e.target.value)}
            className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-neutral-100 outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-3 border-t border-neutral-800 pt-4">
          <h2 className="text-sm font-semibold text-neutral-300">証券口座（節約開始時点の初期値）</h2>
          <p className="text-xs text-neutral-500">
            評価損益は証券会社が出す通算損益をそのまま入力してください。そこからの増減分だけが残額計算に使われます。
          </p>
          {accounts.map((account, i) => (
            <div key={i} className="space-y-2 rounded border border-neutral-800 p-3">
              <input
                type="text"
                required
                placeholder={`口座${i + 1}の名称`}
                value={account.name}
                onChange={(e) => updateAccount(i, "name", e.target.value)}
                className="w-full rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-500"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="初期資産（円）"
                  value={account.initialAssetAmount}
                  onChange={(e) => updateAccount(i, "initialAssetAmount", e.target.value)}
                  className="rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-500"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="初期評価損益（円）"
                  value={account.initialProfitLossAmount}
                  onChange={(e) => updateAccount(i, "initialProfitLossAmount", e.target.value)}
                  className="rounded border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 outline-none focus:border-amber-500"
                />
              </div>
            </div>
          ))}
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-amber-500 px-4 py-2 font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50"
        >
          {isSubmitting ? "保存中..." : "保存する"}
        </button>
      </form>
    </div>
  );
}

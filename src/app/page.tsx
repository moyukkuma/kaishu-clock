"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { calculateInvestmentTotals, calculateProgress } from "@/lib/progress";
import { LedDisplay } from "@/components/LedDisplay";
import { ProgressBar } from "@/components/ProgressBar";
import { WasteForm } from "@/components/WasteForm";
import { WasteList } from "@/components/WasteList";
import { AssetRecordForm } from "@/components/AssetRecordForm";
import { AssetRecordList } from "@/components/AssetRecordList";
import { ShareButton } from "@/components/ShareButton";
import { SignOutButton } from "@/components/SignOutButton";

interface WasteRecordItem {
  id: string;
  date: string;
  amount: number;
  memo: string | null;
}

interface AssetRecordItem {
  id: string;
  date: string;
  assetAmount: number;
  profitLossAmount: number;
}

interface InvestmentAccountData {
  id: string;
  name: string;
  initialAssetAmount: number;
  initialProfitLossAmount: number;
  assetRecords: AssetRecordItem[];
}

interface GoalData {
  id: string;
  title: string;
  targetAmount: number;
  startDate: string;
  dailyPaceAmount: number;
  wasteRecords: WasteRecordItem[];
  investmentAccounts: InvestmentAccountData[];
}

export default function DashboardPage() {
  const [goal, setGoal] = useState<GoalData | null | undefined>(undefined);
  const [now, setNow] = useState(() => new Date());

  const fetchGoal = useCallback(() => {
    fetch("/api/goal")
      .then((res) => res.json())
      .then((data: GoalData | null) => setGoal(data));
  }, []);

  useEffect(() => {
    fetchGoal();
  }, [fetchGoal]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (goal === undefined) {
    return (
      <div className="flex flex-1 items-center justify-center text-neutral-500">
        読み込み中...
      </div>
    );
  }

  if (goal === null) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4">
        <p className="text-neutral-400">まだ目標が設定されていません</p>
        <Link
          href="/goal"
          className="rounded bg-amber-500 px-4 py-2 font-semibold text-neutral-950 hover:bg-amber-400"
        >
          目標を設定する
        </Link>
      </div>
    );
  }

  const wasteTotal = goal.wasteRecords.reduce((sum, w) => sum + w.amount, 0);
  const progress = calculateProgress(
    {
      targetAmount: goal.targetAmount,
      startDate: goal.startDate,
      dailyPaceAmount: goal.dailyPaceAmount,
      wasteTotal,
    },
    now
  );

  const investmentTotals = calculateInvestmentTotals(
    goal.investmentAccounts.map((a) => ({
      initialAssetAmount: a.initialAssetAmount,
      initialProfitLossAmount: a.initialProfitLossAmount,
      latestAssetAmount: a.assetRecords[0]?.assetAmount ?? null,
      latestProfitLossAmount: a.assetRecords[0]?.profitLossAmount ?? null,
    })),
    progress.remainingAmount
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-neutral-100">{goal.title}</h1>
          <p className="text-xs text-neutral-500">回収状況表示板</p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/goal" className="text-sm text-neutral-400 hover:text-neutral-100">
            目標を編集
          </Link>
          <ShareButton />
          <SignOutButton />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <LedDisplay value={progress.recoveredAmount} label="回収済み累計額" colorClass="text-amber-400" />
        <LedDisplay value={progress.remainingAmount} label="残額（節約ペース）" colorClass="text-red-400" decimals={2} />
      </div>

      {goal.investmentAccounts.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <LedDisplay
            value={investmentTotals.remainingAfterAssetGrowth}
            label="残額（資産増加を相殺）"
            colorClass="text-sky-400"
            decimals={2}
          />
          <LedDisplay
            value={investmentTotals.remainingAfterProfitLoss}
            label="残額（評価損益を相殺）"
            colorClass="text-emerald-400"
            decimals={2}
          />
        </div>
      )}

      <ProgressBar progressRate={progress.progressRate} />

      <div className="text-center text-sm text-neutral-500">
        実効目標額: ¥{Math.floor(progress.effectiveTarget).toLocaleString("ja-JP")}
        {wasteTotal > 0 && (
          <span className="text-red-400"> （無駄遣い +¥{wasteTotal.toLocaleString("ja-JP")}）</span>
        )}
        {goal.investmentAccounts.length > 0 && (
          <span className="block">
            資産増加合計: ¥{investmentTotals.assetGrowthTotal.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}
            {" ／ "}
            評価損益合計: ¥{investmentTotals.profitLossTotal.toLocaleString("ja-JP", { maximumFractionDigits: 2 })}
          </span>
        )}
      </div>

      <WasteForm onAdded={fetchGoal} />
      <WasteList records={goal.wasteRecords} onDeleted={fetchGoal} />

      {goal.investmentAccounts.length > 0 && (
        <>
          <AssetRecordForm accounts={goal.investmentAccounts} onAdded={fetchGoal} />
          <AssetRecordList accounts={goal.investmentAccounts} onDeleted={fetchGoal} />
        </>
      )}
    </div>
  );
}

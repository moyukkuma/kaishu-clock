export interface GoalProgressInput {
  targetAmount: number;
  startDate: Date | string;
  dailyPaceAmount: number;
  wasteTotal: number;
}

export interface GoalProgress {
  effectiveTarget: number;
  recoveredAmount: number;
  remainingAmount: number;
  progressRate: number;
}

export function calculateProgress(
  input: GoalProgressInput,
  now: Date = new Date()
): GoalProgress {
  const start = new Date(input.startDate);
  const elapsedSeconds = Math.max(0, (now.getTime() - start.getTime()) / 1000);
  const perSecondRate = input.dailyPaceAmount / 86400;
  const recoveredAmount = perSecondRate * elapsedSeconds;
  const effectiveTarget = input.targetAmount + input.wasteTotal;
  const remainingAmount = effectiveTarget - recoveredAmount;
  const progressRate =
    effectiveTarget > 0 ? (recoveredAmount / effectiveTarget) * 100 : 0;

  return { effectiveTarget, recoveredAmount, remainingAmount, progressRate };
}

export interface AccountLatestRecord {
  initialAssetAmount: number;
  initialProfitLossAmount: number;
  latestAssetAmount: number | null;
  latestProfitLossAmount: number | null;
}

export interface InvestmentTotals {
  assetGrowthTotal: number;
  profitLossTotal: number;
  remainingAfterAssetGrowth: number;
  remainingAfterProfitLoss: number;
}

/**
 * 口座ごとの資産額・評価損益は、節約開始時点の初期値からの増減分だけを残額計算に使う。
 * 評価損益は証券会社が出す通算損益のため、そのまま使うと目標額と無関係な大きさになるため。
 * 未記録の口座は増減0として扱う。
 */
export function calculateInvestmentTotals(
  accounts: AccountLatestRecord[],
  remainingAmount: number
): InvestmentTotals {
  const assetGrowthTotal = accounts.reduce(
    (sum, a) => sum + ((a.latestAssetAmount ?? a.initialAssetAmount) - a.initialAssetAmount),
    0
  );
  const profitLossTotal = accounts.reduce(
    (sum, a) => sum + ((a.latestProfitLossAmount ?? a.initialProfitLossAmount) - a.initialProfitLossAmount),
    0
  );

  return {
    assetGrowthTotal,
    profitLossTotal,
    remainingAfterAssetGrowth: remainingAmount - assetGrowthTotal,
    remainingAfterProfitLoss: remainingAmount - profitLossTotal,
  };
}

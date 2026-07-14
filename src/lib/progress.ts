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

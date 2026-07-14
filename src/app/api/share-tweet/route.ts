import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateProgress } from "@/lib/progress";

const MAX_WASTE_ITEMS = 3;
const MEMO_MAX_LENGTH = 20;

function formatWasteLine(record: { date: Date; amount: number; memo: string | null }): string {
  const dateStr = record.date.toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" });
  const amountStr = `¥${Math.floor(record.amount).toLocaleString("ja-JP")}`;
  if (!record.memo) return `${dateStr} ${amountStr}`;
  const memo =
    record.memo.length > MEMO_MAX_LENGTH ? `${record.memo.slice(0, MEMO_MAX_LENGTH)}…` : record.memo;
  return `${dateStr} ${amountStr}（${memo}）`;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const goal = await prisma.goal.findFirst({
    where: { userId: session.user.id, isActive: true },
    include: {
      wasteRecords: {
        where: { tweetedAt: null },
        orderBy: { date: "desc" },
        take: MAX_WASTE_ITEMS,
      },
    },
  });

  if (!goal) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const wasteTotal = await prisma.wasteRecord.aggregate({
    where: { goalId: goal.id },
    _sum: { amount: true },
  });

  const progress = calculateProgress(
    {
      targetAmount: Number(goal.targetAmount),
      startDate: goal.startDate,
      dailyPaceAmount: Number(goal.dailyPaceAmount),
      wasteTotal: Number(wasteTotal._sum.amount ?? 0),
    },
    new Date()
  );

  const lines = [
    `「${goal.title}」まであと¥${Math.floor(progress.remainingAmount).toLocaleString("ja-JP")}（達成率${progress.progressRate.toFixed(1)}%）`,
  ];

  if (goal.wasteRecords.length > 0) {
    lines.push("", "最近の無駄遣い:");
    for (const record of goal.wasteRecords) {
      lines.push(formatWasteLine({ date: record.date, amount: Number(record.amount), memo: record.memo }));
    }

    await prisma.wasteRecord.updateMany({
      where: { id: { in: goal.wasteRecords.map((w) => w.id) } },
      data: { tweetedAt: new Date() },
    });
  } else {
    lines.push("", "無駄遣いなし");
  }

  const text = lines.join("\n");
  return NextResponse.redirect(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`);
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const accountSchema = z.object({
  name: z.string().min(1).max(50),
  initialAssetAmount: z.number().min(0),
  initialProfitLossAmount: z.number().default(0),
});

const goalSchema = z.object({
  title: z.string().min(1).max(100),
  targetAmount: z.number().positive(),
  startDate: z.string(),
  dailyPaceAmount: z.number().positive(),
  accounts: z.array(accountSchema).max(2).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const goal = await prisma.goal.findFirst({
    where: { userId: session.user.id, isActive: true },
    include: {
      wasteRecords: { orderBy: { date: "desc" } },
      investmentAccounts: {
        orderBy: { createdAt: "asc" },
        include: { assetRecords: { orderBy: { date: "desc" } } },
      },
    },
  });

  if (!goal) {
    return NextResponse.json(null);
  }

  return NextResponse.json({
    id: goal.id,
    title: goal.title,
    targetAmount: Number(goal.targetAmount),
    startDate: goal.startDate,
    dailyPaceAmount: Number(goal.dailyPaceAmount),
    wasteRecords: goal.wasteRecords.map((w) => ({
      id: w.id,
      date: w.date,
      amount: Number(w.amount),
      memo: w.memo,
    })),
    investmentAccounts: goal.investmentAccounts.map((a) => ({
      id: a.id,
      name: a.name,
      initialAssetAmount: Number(a.initialAssetAmount),
      initialProfitLossAmount: Number(a.initialProfitLossAmount),
      assetRecords: a.assetRecords.map((r) => ({
        id: r.id,
        date: r.date,
        assetAmount: Number(r.assetAmount),
        profitLossAmount: Number(r.profitLossAmount),
      })),
    })),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "入力内容が不正です" }, { status: 400 });
  }

  const { title, targetAmount, startDate, dailyPaceAmount, accounts } = parsed.data;

  await prisma.goal.updateMany({
    where: { userId: session.user.id, isActive: true },
    data: { isActive: false },
  });

  const goal = await prisma.goal.create({
    data: {
      userId: session.user.id,
      title,
      targetAmount,
      startDate: new Date(startDate),
      dailyPaceAmount,
      investmentAccounts: accounts
        ? {
            create: accounts.map((a) => ({
              name: a.name,
              initialAssetAmount: a.initialAssetAmount,
              initialProfitLossAmount: a.initialProfitLossAmount,
            })),
          }
        : undefined,
    },
  });

  return NextResponse.json({ id: goal.id }, { status: 201 });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = goalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "入力内容が不正です" }, { status: 400 });
  }

  const activeGoal = await prisma.goal.findFirst({
    where: { userId: session.user.id, isActive: true },
    include: { investmentAccounts: { orderBy: { createdAt: "asc" } } },
  });

  if (!activeGoal) {
    return NextResponse.json({ error: "目標が見つかりません" }, { status: 404 });
  }

  const { title, targetAmount, startDate, dailyPaceAmount, accounts } = parsed.data;

  if (accounts) {
    for (let i = 0; i < accounts.length; i++) {
      const existing = activeGoal.investmentAccounts[i];
      if (existing) {
        await prisma.investmentAccount.update({
          where: { id: existing.id },
          data: {
            name: accounts[i].name,
            initialAssetAmount: accounts[i].initialAssetAmount,
            initialProfitLossAmount: accounts[i].initialProfitLossAmount,
          },
        });
      } else {
        await prisma.investmentAccount.create({
          data: {
            goalId: activeGoal.id,
            name: accounts[i].name,
            initialAssetAmount: accounts[i].initialAssetAmount,
            initialProfitLossAmount: accounts[i].initialProfitLossAmount,
          },
        });
      }
    }
  }

  await prisma.goal.update({
    where: { id: activeGoal.id },
    data: {
      title,
      targetAmount,
      startDate: new Date(startDate),
      dailyPaceAmount,
    },
  });

  return NextResponse.json({ id: activeGoal.id });
}

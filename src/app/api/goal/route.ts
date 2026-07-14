import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const goalSchema = z.object({
  title: z.string().min(1).max(100),
  targetAmount: z.number().positive(),
  startDate: z.string(),
  dailyPaceAmount: z.number().positive(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const goal = await prisma.goal.findFirst({
    where: { userId: session.user.id, isActive: true },
    include: { wasteRecords: { orderBy: { date: "desc" } } },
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

  const { title, targetAmount, startDate, dailyPaceAmount } = parsed.data;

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
  });

  if (!activeGoal) {
    return NextResponse.json({ error: "目標が見つかりません" }, { status: 404 });
  }

  const { title, targetAmount, startDate, dailyPaceAmount } = parsed.data;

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

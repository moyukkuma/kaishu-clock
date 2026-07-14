import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const wasteSchema = z.object({
  date: z.string(),
  amount: z.number().positive(),
  memo: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = wasteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "入力内容が不正です" }, { status: 400 });
  }

  const goal = await prisma.goal.findFirst({
    where: { userId: session.user.id, isActive: true },
  });

  if (!goal) {
    return NextResponse.json({ error: "先に目標を設定してください" }, { status: 400 });
  }

  const { date, amount, memo } = parsed.data;

  const record = await prisma.wasteRecord.create({
    data: {
      goalId: goal.id,
      date: new Date(date),
      amount,
      memo: memo || null,
    },
  });

  return NextResponse.json({ id: record.id }, { status: 201 });
}

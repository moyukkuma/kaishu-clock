import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const assetRecordSchema = z.object({
  accountId: z.string().min(1),
  date: z.string(),
  assetAmount: z.number().min(0),
  profitLossAmount: z.number(),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = assetRecordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "入力内容が不正です" }, { status: 400 });
  }

  const { accountId, date, assetAmount, profitLossAmount } = parsed.data;

  const account = await prisma.investmentAccount.findUnique({
    where: { id: accountId },
    include: { goal: true },
  });

  if (!account || account.goal.userId !== session.user.id) {
    return NextResponse.json({ error: "口座が見つかりません" }, { status: 404 });
  }

  const record = await prisma.assetRecord.create({
    data: {
      accountId,
      date: new Date(date),
      assetAmount,
      profitLossAmount,
    },
  });

  return NextResponse.json({ id: record.id }, { status: 201 });
}

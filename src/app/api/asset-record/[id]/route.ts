import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const record = await prisma.assetRecord.findUnique({
    where: { id },
    include: { account: { include: { goal: true } } },
  });

  if (!record || record.account.goal.userId !== session.user.id) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  await prisma.assetRecord.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}

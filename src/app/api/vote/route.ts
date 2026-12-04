import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** জনমত জরিপে ভোট — Vote রেকর্ড তৈরি + অপশনের ভোট-সংখ্যা বাড়ানো */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const { pollId, optionId } = (body ?? {}) as { pollId?: number; optionId?: number };
  if (!Number.isInteger(pollId) || !Number.isInteger(optionId)) {
    return NextResponse.json({ error: "pollId ও optionId আবশ্যক" }, { status: 400 });
  }

  const option = await prisma.pollOption.findFirst({ where: { id: optionId, pollId } });
  if (!option) return NextResponse.json({ error: "বিকল্পটি পাওয়া যায়নি" }, { status: 404 });

  await prisma.$transaction([
    prisma.vote.create({ data: { pollId: pollId!, optionId: optionId! } }),
    prisma.pollOption.update({ where: { id: optionId }, data: { votes: { increment: 1 } } }),
  ]);

  const options = await prisma.pollOption.findMany({
    where: { pollId },
    orderBy: { id: "asc" },
    select: { id: true, label: true, votes: true },
  });
  return NextResponse.json({ options });
}

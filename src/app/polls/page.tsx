import { prisma } from "@/lib/prisma";
import PollCard from "@/components/PollCard";

export const dynamic = "force-dynamic";

export default async function PollsPage() {
  const polls = await prisma.poll.findMany({ include: { options: { orderBy: { id: "asc" } } }, orderBy: { id: "asc" } });
  return (
    <div className="py-8">
      <h1 className="text-2xl font-bold text-ink">জনমত জরিপ</h1>
      <p className="mt-1 text-sm text-muted">অ্যাকাউন্ট ছাড়াই ভোট দিন — আপনার মতামতই এই জরিপের প্রাণ।</p>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {polls.map((p) => (
          <PollCard
            key={p.id}
            poll={{ id: p.id, question: p.question, options: p.options.map((o) => ({ id: o.id, label: o.label, votes: o.votes })) }}
          />
        ))}
      </div>
      {polls.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-secondary p-10 text-center text-muted">
          এখনো কোনো জরিপ চালু নেই।
        </div>
      )}
    </div>
  );
}

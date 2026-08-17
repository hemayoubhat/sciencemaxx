import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function HomePage() {
  const boards = await prisma.board.findMany({
    orderBy: { slug: "asc" },
    include: { _count: { select: { threads: true } } },
  });

  return (
    <>
      <h1 className="board-title">sciencemaxx</h1>
      <p className="board-subtitle">
        post studies, run your own n=1 experiments, argue about p-values. pick a board.
      </p>
      <div className="board-grid">
        {boards.map((b: (typeof boards)[number]) => (
          <Link key={b.id} href={`/${b.slug}`} className="board-card">
            <div className="slug">/{b.slug}/</div>
            <div className="name">{b.name}</div>
            <div className="desc">{b.description}</div>
            <div className="desc">{b._count.threads} threads</div>
          </Link>
        ))}
      </div>
    </>
  );
}

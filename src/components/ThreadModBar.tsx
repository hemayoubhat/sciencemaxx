"use client";

import { useRouter } from "next/navigation";

export default function ThreadModBar({
  threadId,
  pinned,
  locked,
  onDeleteRedirectTo,
}: {
  threadId: string;
  pinned: boolean;
  locked: boolean;
  onDeleteRedirectTo?: string;
}) {
  const router = useRouter();

  async function patch(data: Record<string, boolean>) {
    await fetch(`/api/mod/thread/${threadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    router.refresh();
  }

  async function del() {
    if (!confirm("Delete this thread and all its replies?")) return;
    await fetch(`/api/mod/thread/${threadId}`, { method: "DELETE" });
    if (onDeleteRedirectTo) router.push(onDeleteRedirectTo);
    else router.refresh();
  }

  return (
    <span className="modbar">
      <button onClick={() => patch({ pinned: !pinned })}>{pinned ? "Unpin" : "Pin"}</button>
      <button onClick={() => patch({ locked: !locked })}>{locked ? "Unlock" : "Lock"}</button>
      <button onClick={del}>Delete</button>
    </span>
  );
}

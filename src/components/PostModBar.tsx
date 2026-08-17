"use client";

import { useRouter } from "next/navigation";

export default function PostModBar({ postId }: { postId: string }) {
  const router = useRouter();

  async function del() {
    if (!confirm("Delete this post?")) return;
    await fetch(`/api/mod/post/${postId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <span className="modbar">
      <button onClick={del}>Delete</button>
    </span>
  );
}

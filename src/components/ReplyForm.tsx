"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function ReplyForm({
  threadId,
  quoteNo,
}: {
  threadId: string;
  quoteNo?: string | null;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [body, setBody] = useState(quoteNo ? `>>${quoteNo}\n` : "");
  const [imageUrl, setImageUrl] = useState("");
  const [postAsAnon, setPostAsAnon] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/threads/${threadId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body, imageUrl, name, postAsAnon, replyToNo: quoteNo || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setBody("");
      setImageUrl("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="postform" onSubmit={handleSubmit}>
      <table>
        <tbody>
          {session && (
            <tr>
              <td>Name</td>
              <td>
                <input
                  type="text"
                  placeholder={session.user?.name || "Anonymous"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label style={{ fontSize: 11 }}>
                  <input
                    type="checkbox"
                    checked={postAsAnon}
                    onChange={(e) => setPostAsAnon(e.target.checked)}
                  />{" "}
                  post as Anonymous
                </label>
              </td>
            </tr>
          )}
          <tr>
            <td>Comment</td>
            <td>
              <textarea rows={4} value={body} onChange={(e) => setBody(e.target.value)} required />
            </td>
          </tr>
          <tr>
            <td>Image URL</td>
            <td>
              <input
                type="text"
                placeholder="optional"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </td>
          </tr>
        </tbody>
      </table>
      {error && <div className="error-msg">{error}</div>}
      <div style={{ marginTop: 6 }}>
        <button type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "Post Reply"}
        </button>
      </div>
    </form>
  );
}

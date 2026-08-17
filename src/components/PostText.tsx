import { parsePostBody } from "@/lib/postText";

export default function PostText({ body }: { body: string }) {
  const lines = parsePostBody(body);
  return (
    <div className="postbody">
      {lines.map((line) => (
        <div key={line.key} className={line.isGreentext ? "greentext" : undefined}>
          {line.segments.map((seg, i) =>
            seg.isQuote ? (
              <span key={i} className="greentext">
                {seg.text}
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
          {line.segments.length === 0 && <>&nbsp;</>}
        </div>
      ))}
    </div>
  );
}

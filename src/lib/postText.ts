// Splits a post body into lines and marks greentext (">") lines and >>quote refs
// so components can render them without dangerouslySetInnerHTML.

export type TextSegment = { text: string; isQuote: boolean };
export type TextLine = { key: number; isGreentext: boolean; segments: TextSegment[] };

export function parsePostBody(body: string): TextLine[] {
  return body.split("\n").map((line, i) => {
    const isGreentext = line.trimStart().startsWith(">") && !line.trimStart().startsWith(">>");
    const parts = line.split(/(>>\d+)/g);
    const segments: TextSegment[] = parts
      .filter((p) => p.length > 0)
      .map((p) => ({ text: p, isQuote: /^>>\d+$/.test(p) }));
    return { key: i, isGreentext, segments: segments.length ? segments : [{ text: "", isQuote: false }] };
  });
}

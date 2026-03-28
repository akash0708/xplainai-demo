import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1400,
  chunkOverlap: 120,
  separators: [" "],
});

const MAX_CONTENT_CHARS = 180_000;
const MAX_CHUNKS = 48;

function getAdaptiveSplitter(contentLength: number) {
  if (contentLength <= 20_000) {
    return textSplitter;
  }

  if (contentLength <= 80_000) {
    return new RecursiveCharacterTextSplitter({
      chunkSize: 2200,
      chunkOverlap: 100,
      separators: [" "],
    });
  }

  return new RecursiveCharacterTextSplitter({
    chunkSize: 3200,
    chunkOverlap: 80,
    separators: [" "],
  });
}

export async function chunkContent(content: string) {
  const normalized = content.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return [];
  }

  // Keep embedding spend predictable for very large uploads.
  const bounded = normalized.slice(0, MAX_CONTENT_CHARS);
  const splitter = getAdaptiveSplitter(bounded.length);
  const chunks = await splitter.splitText(bounded);

  if (chunks.length <= MAX_CHUNKS) {
    return chunks;
  }

  return chunks.slice(0, MAX_CHUNKS);
}

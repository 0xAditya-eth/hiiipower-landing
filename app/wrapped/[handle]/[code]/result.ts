import {
  cleanHandle,
  computeWrapped,
  decodeInput,
  type WrappedInput,
  type WrappedResult,
} from "@/lib/data-wrapped";

export type SharedWrapped = {
  handle: string;
  input: WrappedInput;
  result: WrappedResult;
};

function safeDecode(v: string): string {
  try {
    return decodeURIComponent(v);
  } catch {
    return "";
  }
}

/** Rebuilds a shared result from its URL, or null if the link is malformed. */
export async function readSharedWrapped(
  params: Promise<{ handle: string; code: string }>
): Promise<SharedWrapped | null> {
  const p = await params;
  const handle = cleanHandle(safeDecode(p.handle));
  const input = decodeInput(safeDecode(p.code));
  if (!handle || !input) return null;
  const result = computeWrapped(input);
  return result ? { handle, input, result } : null;
}

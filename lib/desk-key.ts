import { timingSafeEqual } from "node:crypto";

const MIN_KEY_LENGTH = 8;

export function deskKeyConfigured(): boolean {
  return (process.env.DESK_KEY ?? "").length >= MIN_KEY_LENGTH;
}

export function deskKeyMatches(presented: string): boolean {
  const expected = process.env.DESK_KEY ?? "";
  if (expected.length < MIN_KEY_LENGTH || presented.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(presented), Buffer.from(expected));
}

export function presentedDeskKey(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/.exec(header);
  return match?.[1] ?? "";
}

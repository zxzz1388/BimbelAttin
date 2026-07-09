export type TryoutOptionLike = string | { text: string; img?: string | null };

export function normalizeOpt(o: TryoutOptionLike): { text: string; img?: string | null } {
  if (typeof o === "string") return { text: o, img: null };
  return { text: o.text, img: o.img ?? null };
}

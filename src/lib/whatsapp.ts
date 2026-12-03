// Normalize Zimbabwe phone numbers to international format for wa.me
// Accepts: 0772123456, +263772123456, 263772123456, 772 123 456 etc.
export function normalizeZwPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  if (digits.startsWith("263")) return digits;
  if (digits.startsWith("0")) return "263" + digits.slice(1);
  // bare 9-digit local mobile (e.g. 772123456)
  if (digits.length === 9) return "263" + digits;
  return digits;
}

export function waLink(phone: string | null | undefined, msg: string): string | null {
  const num = normalizeZwPhone(phone);
  if (!num) return null;
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

/**
 * Privacy masking helpers for SICET Roll Numbers, phone numbers, and ID card digits.
 * Protects sensitive student details on public feeds while preserving searchability.
 */

export function maskRollNumber(roll?: string, reveal = false): string {
  if (!roll) return 'Roll Hidden';
  const clean = roll.trim().toUpperCase();
  if (reveal || clean.length <= 4) return clean;
  const visiblePrefix = clean.slice(0, Math.min(6, clean.length - 2));
  const maskedTail = '•'.repeat(Math.max(2, clean.length - visiblePrefix.length));
  return `${visiblePrefix}${maskedTail}`;
}

export function maskPhoneNumber(phone?: string, reveal = false): string {
  if (!phone) return 'Protected (Claim to unlock)';
  if (reveal) return phone;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '••••••';
  return `+91 ••••• ${digits.slice(-4)}`;
}

export function maskSensitiveText(text: string, reveal = false): string {
  if (reveal) return text;
  // Redact Indian 10-digit phone numbers on public display
  return text.replace(/(?:\+91[\s-]?)?[6-9]\d{9}/g, (match) => {
    return `${match.slice(0, 3)}•••••${match.slice(-2)}`;
  });
}

export function extractSicetRollFromText(text: string): string | null {
  // Matches typical JNTUH / SICET roll numbers like 23E41A05A2, 22X31A0415, 24E45A6601
  const regex = /\b(2[0-9][A-Za-z0-9]{2}[15][Aa][0-9]{2}[A-Za-z0-9]{2})\b/;
  const match = text.match(regex);
  return match ? match[1].toUpperCase() : null;
}

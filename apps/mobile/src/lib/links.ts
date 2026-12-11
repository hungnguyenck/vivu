import type { PlatKey } from '@/components/ui';

/** Nhận ra nền tảng từ link: TikTok, Threads, Instagram, Facebook, Google Maps. */
export function detectPlatform(link: string): PlatKey | null {
  const s = link.toLowerCase();
  if (/tiktok\.com/.test(s)) return 'tt';
  if (/threads\.(net|com)/.test(s)) return 'th';
  if (/instagram\.com|instagr\.am/.test(s)) return 'ig';
  if (/facebook\.com|fb\.(com|watch|me)/.test(s)) return 'fb';
  if (/maps\.app\.goo\.gl|goo\.gl\/maps|google\.[a-z.]+\/maps|maps\.google\./.test(s)) return 'gg';
  return null;
}

export function findLink(text: string): string | null {
  const m = text.match(/https?:\/\/\S+/);
  return m ? m[0] : null;
}

/**
 * Tên quán đọc được ngay trong link Google Maps (…/maps/place/Tên+Quán/… hoặc ?q=Tên).
 * Link mạng xã hội cần Edge Function đọc thẻ meta/oEmbed (chưa làm), nên trả null.
 */
export function nameFromLink(link: string): string | null {
  try {
    const u = new URL(link);
    const place = u.pathname.match(/\/maps\/place\/([^/]+)/);
    const raw = place?.[1] ?? u.searchParams.get('q') ?? u.searchParams.get('query');
    if (!raw) return null;
    const name = decodeURIComponent(raw.replace(/\+/g, ' ')).trim();
    return name && !/^[-\d.,\s]+$/.test(name) ? name : null;
  } catch {
    return null;
  }
}

/** "@handle" trong link TikTok, Threads, Instagram nếu có. */
export function handleFromLink(link: string): string | null {
  const m = link.match(/(?:tiktok\.com|threads\.(?:net|com))\/@([A-Za-z0-9._]+)|instagram\.com\/([A-Za-z0-9._]+)/i);
  const h = m?.[1] ?? m?.[2];
  if (!h || ['p', 'reel', 'reels', 'stories', 'tv', 'share'].includes(h.toLowerCase())) return null;
  return `@${h}`;
}

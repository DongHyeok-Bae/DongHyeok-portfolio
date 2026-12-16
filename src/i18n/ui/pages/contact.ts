// Strings of the home chapter `contact` (src/components/sections/home/Contact.astro). Owned by its section agent.
// Addresses come from src/data/profile.ts (profile.contact). No phone number anywhere.
// Korean: noun form. English: short and plain. No metaphors (CLAUDE.md, 문구).
import type { Pair } from './types';

export const contact = {
  'contact.scene.en': { ko: 'Email, KakaoTalk or *GitHub*', en: 'Email, KakaoTalk or *GitHub*' },
  /** The label over the e-mail button: what to write about. */
  'contact.lead': { ko: '프로젝트·도입·협업 문의', en: 'Projects, adoption and partnerships' },
  'contact.email.copy': { ko: '이메일 복사', en: 'Copy email' },
  'contact.email.copied': { ko: '이메일 복사됨', en: 'Email copied' },
  /** Accessible name of the list of the other ways. */
  'contact.ways': { ko: '다른 연락 방법', en: 'Other ways to reach him' },
  'contact.github': { ko: 'GitHub', en: 'GitHub' },
  'contact.kakao': { ko: '카카오톡 ID', en: 'KakaoTalk ID' },
  'contact.kakao.copied': { ko: '카카오톡 ID 복사됨', en: 'KakaoTalk ID copied' },
} as const satisfies Record<`contact.${string}`, Pair>;

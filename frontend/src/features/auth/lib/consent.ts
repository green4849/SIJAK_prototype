import type { ConsentKind } from '@/shared/legal/documents'
import type { ConsentDoc } from '../api/authApi'

/** 동의 화면의 체크 상태 — 종류별 켬/끔 */
export type ConsentValue = Partial<Record<ConsentKind, boolean>>

/** 필수 문서에 모두 동의했는지 */
export function requiredAgreed(docs: ConsentDoc[], value: ConsentValue) {
  return docs.every((d) => !d.required || value[d.kind])
}

/**
 * 약관 화면 인사의 이름 — 가입 화면에서 직접 적은 이름이 먼저 (카카오는 별명이 비어 있을 수 있다).
 * 둘 다 없으면 빈 문자열 → 화면은 '님,' 없이 '약관을 확인해 주세요'만.
 */
export function greetingName(typed: string, fallback: string | null | undefined): string {
  return typed.trim() || (fallback ?? '').trim()
}

import { expect, it } from 'vitest'
import { greetingName } from './consent'

it('약관 인사 이름 — 직접 적은 이름이 먼저, 없으면 받은 이름, 둘 다 없으면 빈 문자열', () => {
  expect(greetingName(' 시험회원 ', '')).toBe('시험회원')
  expect(greetingName('', '김영희')).toBe('김영희')
  expect(greetingName('  ', null)).toBe('')
  expect(greetingName('', undefined)).toBe('')
})

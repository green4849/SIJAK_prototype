import { afterEach, expect, it, vi } from 'vitest'
import { GeoError, geolocationPermission, getCurrentPosition } from './geolocation'

afterEach(() => vi.unstubAllGlobals())

function failWith(code: number) {
  vi.stubGlobal('navigator', {
    geolocation: {
      getCurrentPosition: (_ok: unknown, fail: (e: { code: number }) => void) => fail({ code }),
    },
  })
}

it.each([
  [1, 'denied'],
  [2, 'unavailable'],
  [3, 'timeout'],
])('위치 오류 %i → %s', async (code, problem) => {
  failWith(code)
  const e = await getCurrentPosition().catch((x: unknown) => x)
  expect(e).toBeInstanceOf(GeoError)
  expect((e as GeoError).problem).toBe(problem)
})

it('위치 기능이 없으면 unsupported', async () => {
  vi.stubGlobal('navigator', {})
  const e = await getCurrentPosition().catch((x: unknown) => x)
  expect((e as GeoError).problem).toBe('unsupported')
})

it('권한 상태 — 물어볼 수 없으면 unknown', async () => {
  vi.stubGlobal('navigator', { permissions: { query: async () => ({ state: 'prompt' }) } })
  expect(await geolocationPermission()).toBe('prompt')
  vi.stubGlobal('navigator', {})
  expect(await geolocationPermission()).toBe('unknown')
  vi.stubGlobal('navigator', { permissions: { query: async () => { throw new Error('x') } } })
  expect(await geolocationPermission()).toBe('unknown')
})

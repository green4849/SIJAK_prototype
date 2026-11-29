import { expect, it } from 'vitest'
import { detectEnv, geoHelp } from './geoHelp'

const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const MAC_SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36'
const EDGE = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0'

it('기기·브라우저를 알아본다 — 삼성·엣지 UA 에 Chrome, 크롬 UA 에 Safari 가 있어도', () => {
  expect(detectEnv(MAC_CHROME, 0, 'prompt')).toEqual({ device: 'mac', browser: 'chrome', permission: 'prompt' })
  expect(detectEnv(MAC_SAFARI, 0, 'denied')).toMatchObject({ device: 'mac', browser: 'safari' })
  expect(detectEnv(IPHONE, 5, 'unknown')).toMatchObject({ device: 'iphone', browser: 'safari' })
  // 아이패드 사파리는 맥으로 보인다 — 터치가 되면 아이폰·아이패드 안내
  expect(detectEnv(MAC_SAFARI, 5, 'unknown')).toMatchObject({ device: 'iphone' })
  expect(detectEnv(SAMSUNG, 5, 'unknown')).toMatchObject({ device: 'android', browser: 'samsung' })
  expect(detectEnv(EDGE, 0, 'unknown')).toMatchObject({ device: 'pc', browser: 'edge' })
})

it('막혔으면(denied) 그 브라우저에서 허용하는 곳과 다시 시도', () => {
  const chrome = geoHelp('denied', detectEnv(MAC_CHROME, 0, 'denied'))
  expect(chrome.title).toBe('위치 사용이 막혀 있어요')
  expect(chrome.steps.join(' ')).toContain('주소창 왼쪽 아이콘')
  expect(chrome.steps.at(-1)).toContain('[다시 시도]')

  const iphone = geoHelp('denied', detectEnv(IPHONE, 5, 'denied'))
  expect(iphone.steps.join(' ')).toContain('Safari 웹 사이트')

  const safari = geoHelp('denied', detectEnv(MAC_SAFARI, 0, 'denied'))
  expect(safari.steps[0]).toContain('Safari 메뉴 → 설정 → 웹 사이트 → 위치')

  expect(geoHelp('denied', detectEnv(SAMSUNG, 5, 'denied')).steps[0]).toContain('자물쇠')
})

it('시간이 지났는데 허용 창에 아직 답하지 않았으면 그 창부터 찾게 한다', () => {
  const waiting = geoHelp('timeout', detectEnv(MAC_CHROME, 0, 'prompt'))
  expect(waiting.title).toBe('위치 허용 창에 답해 주세요')
  expect(waiting.steps[0]).toContain('[허용]')

  const slow = geoHelp('timeout', detectEnv(MAC_CHROME, 0, 'granted'))
  expect(slow.title).toBe('위치를 찾는 데 오래 걸려요')
  // 맥은 시스템 설정의 브라우저 위치 서비스
  expect(slow.steps[0]).toContain('시스템 설정')
  expect(slow.steps[0]).toContain('Chrome')
})

it('기기 위치가 꺼졌으면(unavailable) 기기별로 켜는 곳', () => {
  expect(geoHelp('unavailable', detectEnv(SAMSUNG, 5, 'granted')).steps[0]).toContain('위치(GPS)')
  expect(geoHelp('unavailable', detectEnv(IPHONE, 5, 'granted')).steps[0]).toContain('위치 서비스')
})

it('위치 기능이 없는 브라우저는 다른 브라우저를 권한다', () => {
  expect(geoHelp('unsupported', detectEnv(IPHONE, 5, 'unknown')).steps[0]).toContain('Safari')
  expect(geoHelp('unsupported', detectEnv(EDGE, 0, 'unknown')).steps[0]).toContain('크롬')
})

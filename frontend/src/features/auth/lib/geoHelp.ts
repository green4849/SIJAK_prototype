/**
 * 위치를 못 읽었을 때 '무엇이 문제이고 어떻게 하면 되는지' — 기기·브라우저마다 허용하는 곳이 다르다.
 * 순수 함수 (화면은 LocationHelp). 가입은 위치가 필수라 여기서 막히면 가입을 못 한다 → 길을 구체적으로.
 */
import { geolocationPermission, type GeoError, type GeoProblem } from '@/shared/lib/geolocation'

export type Device = 'iphone' | 'android' | 'mac' | 'pc'
export type Browser = 'safari' | 'chrome' | 'samsung' | 'edge' | 'firefox' | 'other'

export interface GeoEnv {
  device: Device
  browser: Browser
  /** 이 사이트의 위치 권한 — 'prompt' 는 아직 허용 창에 답하지 않음 */
  permission: PermissionState | 'unknown'
}

export interface GeoHelp {
  title: string
  steps: string[]
}

export function detectEnv(ua: string, maxTouchPoints: number, permission: GeoEnv['permission']): GeoEnv {
  const iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)
  const device: Device = iphone ? 'iphone' : /Android/.test(ua) ? 'android' : /Macintosh/.test(ua) ? 'mac' : 'pc'
  // 순서가 중요 — 삼성·엣지 UA 에도 Chrome 이, 크롬 UA 에도 Safari 가 들어 있다
  const browser: Browser = /SamsungBrowser/.test(ua)
    ? 'samsung'
    : /Edg\//.test(ua)
      ? 'edge'
      : /Firefox|FxiOS/.test(ua)
        ? 'firefox'
        : /Chrome|CriOS/.test(ua)
          ? 'chrome'
          : /Safari/.test(ua)
            ? 'safari'
            : 'other'
  return { device, browser, permission }
}

const BROWSER_NAME: Record<Browser, string> = {
  safari: 'Safari',
  chrome: 'Chrome',
  samsung: '삼성 인터넷',
  edge: 'Edge',
  firefox: 'Firefox',
  other: '인터넷 브라우저',
}

const RETRY = '그다음 아래 [다시 시도]를 눌러 주세요.'

/** 이 사이트에 위치를 허용하는 곳 — 브라우저 안에서 */
function allowInBrowser({ device, browser }: GeoEnv): string[] {
  if (device === 'iphone')
    return [
      "아이폰 '설정' 앱 → 개인정보 보호 및 보안 → 위치 서비스를 켜 주세요.",
      "같은 화면 아래 'Safari 웹 사이트' → '앱을 사용하는 동안'을 골라 주세요.",
    ]
  if (device === 'mac' && browser === 'safari')
    return ["Safari 메뉴 → 설정 → 웹 사이트 → 위치에서 이 사이트를 '허용'으로 바꿔 주세요."]
  if (browser === 'samsung')
    return ["주소창 왼쪽 자물쇠 아이콘 → 권한(또는 사이트 설정) → 위치를 '허용'으로 바꿔 주세요."]
  return ["주소창 왼쪽 아이콘(자물쇠나 조절 모양)을 누르고 → 위치를 '허용'으로 바꿔 주세요."]
}

/** 기기 전체 위치 서비스 — 꺼져 있으면 어떤 앱도 위치를 못 읽는다 */
function deviceLocationOn({ device, browser }: GeoEnv): string {
  switch (device) {
    case 'iphone':
      return "아이폰 '설정' 앱 → 개인정보 보호 및 보안 → 위치 서비스가 켜져 있는지 봐 주세요."
    case 'android':
      return '화면 맨 위를 아래로 내려 위치(GPS) 버튼을 켜 주세요.'
    case 'mac':
      return `맥 '시스템 설정' → 개인정보 보호 및 보안 → 위치 서비스에서 ${BROWSER_NAME[browser]}를 켜 주세요.`
    default:
      return '컴퓨터 설정에서 위치 서비스가 켜져 있는지 봐 주세요.'
  }
}

export function geoHelp(problem: GeoProblem, env: GeoEnv): GeoHelp {
  switch (problem) {
    case 'denied':
      return {
        title: '위치 사용이 막혀 있어요',
        steps: [...allowInBrowser(env), RETRY],
      }
    case 'unavailable':
      return {
        title: '지금은 위치를 찾지 못했어요',
        steps: [deviceLocationOn(env), '와이파이를 켜면 위치를 더 잘 찾아요.', RETRY],
      }
    case 'timeout':
      // 허용 창에 아직 답하지 않았으면 위치를 찾을 수 없다 — 그 창부터 찾게 한다
      if (env.permission === 'prompt')
        return {
          title: '위치 허용 창에 답해 주세요',
          steps: [
            "화면 위쪽(주소창 근처)에 뜬 '위치 정보 사용' 창에서 [허용]을 눌러 주세요.",
            "창이 안 보이면 아래 [다시 시도]를 눌러 주세요. 다시 떠요.",
          ],
        }
      return {
        title: '위치를 찾는 데 오래 걸려요',
        steps: [deviceLocationOn(env), '창가나 밖에서는 더 빨리 찾아요.', RETRY],
      }
    case 'unsupported':
      return {
        title: '이 브라우저에서는 위치를 쓸 수 없어요',
        steps: [
          env.device === 'iphone'
            ? 'Safari로 이 주소를 열어 주세요.'
            : '크롬이나 삼성 인터넷으로 이 주소를 열어 주세요.',
        ],
      }
  }
}

/** 위치를 못 읽은 이유와 지금 이 기기·브라우저에서 허용하는 방법 (권한 상태를 함께 본다) */
export async function describeGeoFailure(e: GeoError): Promise<GeoHelp> {
  const env = detectEnv(navigator.userAgent, navigator.maxTouchPoints ?? 0, await geolocationPermission())
  return geoHelp(e.problem, env)
}

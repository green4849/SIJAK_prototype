/** 브라우저 GPS 한 번 읽기 — 실패 이유를 어르신이 이해할 문장으로 */

/**
 * 위치를 못 읽은 이유 — 화면이 이유마다 다른 해결 방법을 안내한다 (features/auth/lib/geoHelp)
 * - denied: 브라우저·기기에서 이 사이트의 위치 사용을 막음
 * - unavailable: 기기 위치 서비스가 꺼졌거나 신호를 못 잡음
 * - timeout: 시간 안에 못 찾음 (허용 창에 아직 답하지 않은 경우 포함)
 * - unsupported: 이 브라우저는 위치 기능이 없음
 */
export type GeoProblem = 'denied' | 'unavailable' | 'timeout' | 'unsupported'

export class GeoError extends Error {
  readonly problem: GeoProblem

  constructor(message: string, problem: GeoProblem = 'unavailable') {
    super(message)
    this.problem = problem
  }
}

/** 이 사이트의 위치 권한 상태 — 'prompt' = 아직 허용 창에 답하지 않음. 알 수 없으면 'unknown' */
export async function geolocationPermission(): Promise<PermissionState | 'unknown'> {
  try {
    if (!navigator.permissions?.query) return 'unknown'
    return (await navigator.permissions.query({ name: 'geolocation' })).state
  } catch {
    return 'unknown'
  }
}

export function getCurrentPosition(timeoutMs = 10_000): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new GeoError('이 휴대폰에서는 위치를 확인할 수 없어요.', 'unsupported'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => {
        // 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT (표준 숫자 — 흉내 낸 오류에도 맞게)
        if (err.code === 1)
          reject(new GeoError('위치 사용을 허락하지 않으셨어요. 허용하면 다시 할 수 있어요.', 'denied'))
        else if (err.code === 3)
          reject(new GeoError('위치를 찾는 데 시간이 오래 걸려요. 잠시 후 다시 해 주세요.', 'timeout'))
        else reject(new GeoError('지금은 위치를 찾을 수 없어요. 잠시 후 다시 해 주세요.', 'unavailable'))
      },
      // 대략 위치면 충분 — 정밀 GPS는 배터리·시간만 더 든다
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 10 * 60_000 },
    )
  })
}

import { RotateCcw } from 'lucide-react'
import { Button } from '@/shared/ui/Button'
import { ICON, ICON_STROKE } from '@/shared/ui/icon'
import type { GeoHelp } from '../lib/geoHelp'
import styles from './LocationHelp.module.css'

interface Props {
  help: GeoHelp
  onRetry: () => void
  retrying?: boolean
}

/**
 * 위치 안내 — '잠시 후 다시 해 주세요' 한 줄 대신 무엇이 막혔고 어디서 무엇을 누르면 되는지 순서대로.
 * 가입은 위치가 필수라 여기서 그만두지 않게 [다시 시도]를 늘 함께 둔다.
 */
export function LocationHelp({ help, onRetry, retrying }: Props) {
  return (
    <div role="alert" className={styles.help}>
      <p className={styles.title}>{help.title}</p>
      <ol className={styles.steps}>
        {help.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <Button variant="secondary" block onClick={onRetry} disabled={retrying}>
        <RotateCcw aria-hidden="true" size={ICON.inline} strokeWidth={ICON_STROKE} />
        {retrying ? '위치 찾는 중…' : '다시 시도'}
      </Button>
    </div>
  )
}

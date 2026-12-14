import { useState } from 'react'
import { ProgressBar } from '@/components/progress-bar'
import { useCuttingSewingProgress } from '../queries'
import { StageProgress } from './stage-progress'
import { CuttingLogs } from './cutting-logs'
import { SewingLogs } from './sewing-logs'

type Stage = 'cutting' | 'sewing'

type Props = {
  productionOrderId: string
  done: number
  total: number
}

export const OrderProgress = ({ productionOrderId, done, total }: Props) => {
  const [openStage, setOpenStage] = useState<Stage | null>(null)
  const { data } = useCuttingSewingProgress(productionOrderId)
  const isDone = total > 0 && done >= total

  const toggle = (stage: Stage) => setOpenStage(prev => (prev === stage ? null : stage))

  return (
    <div className="flex flex-1 flex-col gap-3 min-w-0">
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 md:grid-cols-[1.2fr_1fr_1fr] md:gap-x-6">
        <div className="col-span-2 flex flex-col gap-2 py-1.5 md:col-span-1">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-muted-foreground">Загалом</span>
            <span className="text-lg font-semibold tabular-nums">
              {done}<span className="font-normal text-fg-subtle"> / {total}</span>
            </span>
          </div>
          <ProgressBar
            done={done}
            total={total}
            color={isDone ? 'bg-status-done-dot' : 'bg-primary'}
            className="h-1.5 bg-track"
          />
        </div>
        {data && (
          <>
            <StageProgress
              label="Розкрій"
              done={data.cutting.done}
              total={data.cutting.total}
              dotClassName="bg-stage-cutting"
              active={openStage === 'cutting'}
              onClick={() => toggle('cutting')}
            />
            <StageProgress
              label="Пошив"
              done={data.sewing.done}
              total={data.sewing.total}
              dotClassName="bg-stage-sewing"
              active={openStage === 'sewing'}
              onClick={() => toggle('sewing')}
            />
          </>
        )}
      </div>

      {data && openStage === 'cutting' && <CuttingLogs logs={data.cutting.logs} />}
      {data && openStage === 'sewing' && <SewingLogs logs={data.sewing.logs} />}
    </div>
  )
}

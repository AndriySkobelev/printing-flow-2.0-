import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBrandingGroupsStore } from '../store'

export const ModeToggle = ({ brandingTaskId }: { brandingTaskId: string }) => {
  const advanced = useBrandingGroupsStore(s => s.advancedByOrder[brandingTaskId] ?? false)
  const setAdvanced = useBrandingGroupsStore(s => s.setAdvanced)

  return (
    <Tabs value={advanced ? 'advanced' : 'simple'} onValueChange={v => setAdvanced(brandingTaskId, v === 'advanced')}>
      <TabsList className="bg-chip">
        <TabsTrigger value="simple" className="px-3 text-[12.5px]">Простий</TabsTrigger>
        <TabsTrigger value="advanced" className="px-3 text-[12.5px]">Розширений</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

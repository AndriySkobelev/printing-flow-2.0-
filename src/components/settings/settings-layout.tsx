import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export type SettingsNavItem = {
  value: string
  label: string
  icon?: React.ReactNode
}

type Props = {
  header: React.ReactNode
  nav: SettingsNavItem[]
  defaultValue: string
  navFooter?: React.ReactNode
  children: React.ReactNode
}

export const SettingsLayout = ({ header, nav, defaultValue, navFooter, children }: Props) => (
  <div className="h-full overflow-y-auto px-4 py-5 md:px-9 md:pt-7 md:pb-9">
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {header}

      <Tabs defaultValue={defaultValue} orientation="vertical" className="flex-col gap-5 lg:flex-row lg:items-start lg:gap-7">
        <div className="flex shrink-0 gap-0.5 overflow-x-auto lg:sticky lg:top-0 lg:w-45 lg:flex-col">
          <TabsList variant="line" className="w-full items-stretch gap-0.5 p-0 max-lg:flex-row!">
            {nav.map(item => (
              <TabsTrigger
                key={item.value}
                value={item.value}
                className="h-auto flex-none justify-start gap-2 rounded-md px-2.5 py-2 text-[13.5px] font-normal text-muted-foreground after:hidden hover:text-foreground data-[state=active]:bg-chip-strong! data-[state=active]:font-medium data-[state=active]:text-foreground"
              >
                {item.icon}{item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {navFooter}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </Tabs>
    </div>
  </div>
)

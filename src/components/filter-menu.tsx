import { type ReactNode, useMemo, useState } from 'react'
import { Check, ListFilter, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MyPopover } from '@/components/my-popover'

export type FilterMenuOption<T extends string> = {
  value:   T
  label:   ReactNode
  search?: string   // text matched by the search box; defaults to `value`
}

type Props<T extends string> = {
  label:              string
  options:            FilterMenuOption<T>[]
  selected:           T[]
  onChange:           (selected: T[]) => void
  searchPlaceholder?: string   // shows a search box above the options
  triggerClassName?:  string
}

// Multi-select filter: a "Label (n)" button with checkable options. A popover,
// not a dropdown menu: the menu is modal and locks the whole page while open,
// which made big pages like the planner stutter.
export const FilterMenu = <T extends string>({
  label, options, selected, onChange, searchPlaceholder, triggerClassName,
}: Props<T>) => {
  const [search, setSearch] = useState('')

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return q ? options.filter(o => (o.search ?? o.value).toLowerCase().includes(q)) : options
  }, [options, search])

  const toggle = (value: T) =>
    onChange(selected.includes(value) ? selected.filter(v => v !== value) : [...selected, value])

  return (
    <MyPopover
      align="start"
      onOpenChange={open => { if (!open) setSearch('') }}
      className="w-48 gap-0 p-1"
      trigger={
        <Button
          size="sm"
          variant="outline"
          className={cn('h-6 text-[11px] px-2', selected.length > 0 && 'border-primary/60 bg-primary/10', triggerClassName)}
        >
          <ListFilter size={10} className="mr-1" />
          {label}{selected.length > 0 ? ` (${selected.length})` : ''}
        </Button>
      }
      content={
        <>
          {searchPlaceholder && (
            <div className="p-1">
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
                className="h-7 text-xs"
                autoFocus
              />
            </div>
          )}
          <div className="max-h-56 overflow-y-auto">
            {visible.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-2">Нічого не знайдено</p>
            )}
            {visible.map(opt => {
              const isChecked = selected.includes(opt.value)
              return (
                <Button
                  key={opt.value}
                  type="button"
                  variant="ghost"
                  role="menuitemcheckbox"
                  aria-checked={isChecked}
                  onClick={() => toggle(opt.value)}
                  className="h-auto w-full justify-start gap-2 px-2 py-1.5 text-sm font-normal"
                >
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    {isChecked && <Check className="size-4" />}
                  </span>
                  {opt.label}
                </Button>
              )
            })}
          </div>
          {selected.length > 0 && (
            <>
              <div className="-mx-1 my-1 h-px bg-border" />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange([])}
                className="w-full justify-start gap-2 px-2 h-auto py-1.5 text-xs font-normal text-muted-foreground"
              >
                <X size={12} /> Скинути фільтр
              </Button>
            </>
          )}
        </>
      }
    />
  )
}

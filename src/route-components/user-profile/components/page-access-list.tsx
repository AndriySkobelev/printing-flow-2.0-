import { type Doc } from 'convex/_generated/dataModel'
import { PAGE_LABELS, getUserPages } from '@/constants/page-roles'

type Props = {
  user: Doc<'users'> & { rolePages?: string[] }
}

export const PageAccessList = ({ user }: Props) => {
  const pages = getUserPages(user)

  if (!pages.length) return <span className="text-sm text-muted-foreground">Немає доступних сторінок</span>

  return (
    <div className="flex flex-wrap gap-1.5">
      {pages.map(page => (
        <span key={page} className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
          {PAGE_LABELS[page] ?? page}
        </span>
      ))}
    </div>
  )
}

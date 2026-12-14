type Tag = { name: string; color: string }

export const OrderTags = ({ tags }: { tags: Tag[] }) => {
  if (tags.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((tag, i) => (
        // Tag colors come from KeyCRM data, so they can't be tokens.
        <span
          key={i}
          className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white"
          style={{ backgroundColor: tag.color }}
        >
          {tag.name}
        </span>
      ))}
    </div>
  )
}

import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { cx } from './ui'

type Item = { q: string; a: string }

function AccordionItem({ item, open, onToggle }: { item: Item; open: boolean; onToggle: () => void }) {
  const id = useId()
  return (
    <div className={cx('rounded-[14px] border bg-white transition-colors', open ? 'border-lb-royal/50' : 'border-lb-line')}>
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-4 rounded-[14px] px-5 py-4 text-left text-base font-semibold text-lb-ink sm:px-6 sm:text-[17px]"
        >
          {item.q}
          <span
            className={cx(
              'flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200',
              open ? 'border-lb-royal bg-lb-royal text-white' : 'border-lb-line text-lb-royal',
            )}
          >
            <Plus aria-hidden="true" className={cx('size-4 transition-transform duration-200', open && 'rotate-45')} />
          </span>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-btn`}
        className={cx('grid transition-[grid-template-rows] duration-200', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
        hidden={!open}
      >
        <div className="overflow-hidden">
          <p className="max-w-[68ch] px-5 pb-6 text-[15px] leading-relaxed text-lb-muted sm:px-6 sm:text-base">{item.a}</p>
        </div>
      </div>
    </div>
  )
}

export default function Accordion({ items, defaultOpen = 0 }: { items: Item[]; defaultOpen?: number }) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen)
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => (
        <AccordionItem key={item.q} item={item} open={openIndex === i} onToggle={() => setOpenIndex(openIndex === i ? null : i)} />
      ))}
    </div>
  )
}

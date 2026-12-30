import { Briefcase, Workflow, Sparkles, Database, ChartNoAxesCombined, Settings } from 'lucide-react'

const ICONS = {
  'My Work': Briefcase,
  Processes: Workflow,
  'Review Studio': Sparkles,
  'Business Context': Database,
  Oversight: ChartNoAxesCombined,
  Settings,
}

export function Sidebar({ items, page, collapsed, open, onSelect }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${open ? 'open' : ''}`}>
      <nav>
        {[...items, 'Settings'].map((n) => {
          const Icon = ICONS[n]
          return (
            <button key={n} title={n} aria-label={n} aria-current={n === page ? 'page' : undefined} onClick={() => onSelect(n)}>
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{n}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

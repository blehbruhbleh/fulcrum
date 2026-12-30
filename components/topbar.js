import { useState } from 'react'
import { Bell, Settings } from 'lucide-react'
import data from '@/lib/data.json'

export function Topbar({ showDot, go }) {
  const [read, setRead] = useState(false)
  const open = (id, page, task) => {
    document.getElementById(id).hidePopover()
    go(page, task)
  }

  return (
    <div className="actions">
      <button className="round" aria-label="Notifications" popoverTarget="alerts" onClick={() => setRead(true)}>
        <Bell size={20} strokeWidth={1.75} />
        {showDot && !read && <i />}
      </button>
      <button className="round avatar" aria-label="Account" popoverTarget="account">{data.user.initials}</button>
      <div id="alerts" popover="auto" className="menu">
        <strong>Notifications</strong>
        {data.attention.map(([title, id]) => (
          <button key={id} onClick={() => (id === 'PROC-1042' ? open('alerts', 'Review Studio') : open('alerts', 'Processes', id))}>
            {title}
            <small>{id}</small>
          </button>
        ))}
      </div>
      <div id="account" popover="auto" className="menu">
        <strong>{data.user.name}</strong>
        <small>{data.user.role}</small>
        <button onClick={() => open('account', 'Settings')}><span className="title"><Settings size={16} aria-hidden="true" />Settings</span></button>
      </div>
    </div>
  )
}

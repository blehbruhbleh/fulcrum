import { UserRound, Bell, Sparkles, Monitor } from 'lucide-react'
import data from '@/lib/data.json'
import { notify } from '@/lib/notify'

function Section({ icon: Icon, title, children }) {
  return (
    <section className="card">
      <h3 className="title"><Icon size={18} aria-hidden="true" />{title}</h3>
      {children}
    </section>
  )
}

function Toggle({ label, hint, checked, onChange, disabled }) {
  return (
    <label className="setting" onClick={() => disabled && notify('Your organisation requires approval, so this cannot be turned off.', true)}>
      <span>{label}<small>{hint}</small></span>
      <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => { onChange(e.target.checked); notify(`${label} turned ${e.target.checked ? 'on' : 'off'}`) }} />
    </label>
  )
}

export function Settings({ dark, setDark, showDot, setShowDot, prefs, setPrefs }) {
  const set = (key) => (value) => setPrefs({ ...prefs, [key]: value })

  return (
    <div className="settings">
      <Section icon={UserRound} title="Profile">
        <div className="person">
          <span className="round avatar">{data.user.initials}</span>
          <span><strong>{data.user.name}</strong><small>{data.user.role}</small></span>
        </div>
      </Section>
      <Section icon={Bell} title="Notifications">
        <Toggle label="Unread indicator" hint="Show a red dot on the bell" checked={showDot} onChange={setShowDot} />
        <Toggle label="Approval requests" hint="Email me when work needs my review" checked={prefs.approvals} onChange={set('approvals')} />
        <Toggle label="Daily summary" hint="Email me a summary of open work" checked={prefs.summary} onChange={set('summary')} />
      </Section>
      <Section icon={Sparkles} title="AI agent">
        <Toggle label="Require my approval" hint="Required by your organisation" checked disabled />
        <Toggle label="Show sources" hint="Display the evidence behind each proposed change" checked={prefs.sources} onChange={set('sources')} />
      </Section>
      <Section icon={Monitor} title="Appearance">
        <Toggle label="Dark mode" hint="Use a darker colour theme" checked={dark} onChange={setDark} />
      </Section>
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import data from '@/lib/data.json'
import { MyWork, Processes } from '@/components/work'
import { Review } from '@/components/review'
import { Context, Oversight } from '@/components/insights'
import { PanelLeft } from 'lucide-react'
import { Sidebar } from '@/components/sidebar'
import { Topbar } from '@/components/topbar'
import { Settings } from '@/components/settings'
import { Notices } from '@/components/notices'

const initialDocs = Object.fromEntries(Object.entries(data.artifacts).map(([k, v]) => [k, v.versions]))

export default function Page() {
  const [page, setPage] = useState('My Work')
  const [status, setStatus] = useState('Review requested')
  const [docs, setDocs] = useState(initialDocs)
  const [task, setTask] = useState('PROC-1042')
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const [source, setSource] = useState(null)
  const [focus, setFocus] = useState(null)
  const [showDot, setShowDot] = useState(true)
  const [dark, setDark] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])
  const [prefs, setPrefs] = useState({ approvals: true, summary: false, sources: true })
  const toggle = () => (window.matchMedia('(max-width: 800px)').matches ? setOpen(!open) : setCollapsed(!collapsed))
  const go = (next, id) => {
    setOpen(false)
    setSource(null)
    setPage(next)
    if (id) setTask(id)
    window.scrollTo(0, 0)
  }
  const updates = Object.entries(docs).flatMap(([name, list]) => list.slice(data.artifacts[name].versions.length).map((v) => [v.at, `${name}: ${v.note}`]))
  const views = {
    'My Work': <MyWork status={status} updates={updates} go={go} />,
    Processes: <Processes status={status} task={task} setTask={setTask} go={go} />,
    'Business Context': <Context source={source} onOpen={(name) => { go('Review Studio'); setFocus({ name }) }} />,
    Oversight: <Oversight go={go} />,
    Settings: <Settings dark={dark} setDark={setDark} showDot={showDot} setShowDot={setShowDot} prefs={prefs} setPrefs={setPrefs} />,
  }
  return (
    <>
      <Notices />
      <header>
        <button className="toggle" aria-label="Toggle sidebar" onClick={toggle}><PanelLeft size={20} /></button>
        <b>Fulcrum</b>
        <Topbar showDot={showDot} go={go} />
      </header>
      <div className="shell">
        <Sidebar items={data.nav} page={page} collapsed={collapsed} open={open} onSelect={go} />
        {open && <div className="backdrop" onClick={() => setOpen(false)} />}
        <main>
          <h1>{page}</h1>
          {views[page]}
          <div hidden={page !== 'Review Studio'}>
            <Review showSources={prefs.sources} focus={focus} docs={docs} setDocs={setDocs} status={status} setStatus={setStatus} onSource={(s) => { go('Business Context'); setSource(s) }} />
          </div>
        </main>
      </div>
    </>
  )
}

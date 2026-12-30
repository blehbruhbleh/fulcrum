'use client'
import { useState } from 'react'
import data from '@/lib/data.json'
import { Tabs, Badge, Table, List } from './ui'

const SCOPES = { 'Assigned to me': 'mine', 'My team': 'team', 'Agent work': 'agent' }

export function MyWork({ status, updates, go }) {
  const [scope, setScope] = useState('Assigned to me')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All statuses')
  const [id, setId] = useState('PROC-1042')
  const [tab, setTab] = useState('Overview')
  const all = data.tickets.map((t) => (t.id === 'PROC-1042' ? { ...t, status } : t))
  const list = all.filter((t) => t.scope === SCOPES[scope] && (filter === 'All statuses' || t.status === filter) && `${t.id} ${t.title}`.toLowerCase().includes(query.toLowerCase()))
  const item = list.find((t) => t.id === id) || list[0]
  const main = item?.id === 'PROC-1042'

  return (
    <>
      <Tabs items={Object.keys(SCOPES)} value={scope} onChange={setScope} />
      <div className="filters">
        <input placeholder="Search work" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All statuses', ...new Set(all.map((t) => t.status))].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="split">
        <div className="stack">
          {list.map((t) => (
            <button key={t.id} className={`card pick ${t.id === item?.id ? 'on' : ''}`} onClick={() => setId(t.id)}>
              <small>{t.id} · Due {t.due.replace(/^To/, 'to')}</small>
              <strong>{t.title}</strong>
              <Badge>{t.status}</Badge>
              <progress max={t.steps.length} value={t.status === 'Approved' ? t.steps.length : t.current} />
              <small>{t.status === 'Approved' ? 'All steps complete' : `Step ${t.current + 1} of ${t.steps.length}: ${t.steps[t.current][0]}`}</small>
            </button>
          ))}
          {!list.length && <p className="muted">No work matches these filters.</p>}
        </div>
        {item && (
          <section className="card">
            <h2>{item.title}</h2>
            <p className="muted">{item.project}. Owner: {data.user.name}. Due {item.due.replace(/^To/, 'to')}.</p>
            {!main ? (
              <>
                <p>{item.summary}</p>
                <button className="btn" onClick={() => go('Processes', item.id)}>View process flow</button>
              </>
            ) : (
              <>
                <Tabs items={['Overview', 'Activity', 'Evidence']} value={tab} onChange={setTab} />
                {tab === 'Overview' && (
                  <>
                    <p>{item.summary}</p>
                    <p className="note">Review the revised assessment and confirm the financial assumptions before any supplier change proceeds.</p>
                    <button className="btn" onClick={() => go('Review Studio')}>Open review studio</button>{' '}
                    <button className="btn ghost" onClick={() => go('Processes', item.id)}>View process flow</button>
                  </>
                )}
                {tab === 'Activity' && <List rows={[...updates, ...data.activity]} />}
                {tab === 'Evidence' && <List rows={data.sources.map((x) => x.slice(0, 3))} />}
              </>
            )}
          </section>
        )}
      </div>
    </>
  )
}

export function Processes({ status, task, setTask, go }) {
  const item = data.tickets.find((t) => t.id === task)
  const main = item.id === 'PROC-1042'
  const current = main && status === 'Approved' ? item.steps.length : item.current
  const state = (i) => (i < current ? 'Complete' : i === current ? 'Your turn or in progress' : 'Pending')

  return (
    <>
      <section className="card">
        <div className="filters">
          <select value={task} onChange={(e) => setTask(e.target.value)}>
            {data.tickets.map((t) => <option key={t.id} value={t.id}>{t.id}: {t.title}</option>)}
          </select>
        </div>
        <h2>{item.process}</h2>
        <ol className="flow">
          {item.steps.map(([name, who], i) => (
            <li key={name} className={i === current ? 'on' : i < current ? 'done' : ''}>
              <small>Step {i + 1}, {who}</small>
              <strong>{name}</strong>
              <Badge>{state(i)}</Badge>
            </li>
          ))}
        </ol>
        {main && <button className="btn" onClick={() => go('Review Studio')}>Open review studio</button>}
      </section>
      <section className="card">
        <h3>Process catalogue</h3>
        <Table head={['Process', 'Team', 'Trigger', 'Active runs', 'Version']} rows={data.processes} onRow={(r) => setTask(data.tickets.find((t) => t.process === r[0]).id)} />
      </section>
    </>
  )
}

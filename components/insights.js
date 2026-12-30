'use client'
import { useState } from 'react'
import { Briefcase, Bot, Clock, CircleCheck } from 'lucide-react'
import data from '@/lib/data.json'
import { Tabs } from './ui'
import { notify } from '@/lib/notify'

const NODES = [[20, 16], [20, 136], [390, 16], [390, 136]]
const LINKS = [[0, 1, 'would replace'], [0, 2, 'proposed for'], [1, 3, 'party to'], [3, 2, 'applies to']]

function Diagram({ index, onPick }) {
  return (
    <div className="scroll">
      <svg viewBox="0 0 600 200" className="diagram">
        {LINKS.map(([a, b, label]) => {
          const [x1, y1] = NODES[a]
          const [x2, y2] = NODES[b]
          return (
            <g key={label} className={a === index || b === index ? 'on' : ''}>
              <line x1={x1 + 95} y1={y1 + 24} x2={x2 + 95} y2={y2 + 24} />
              <text x={(x1 + x2) / 2 + 95} y={(y1 + y2) / 2 + (y1 === y2 ? 16 : 28)}>{label}</text>
            </g>
          )
        })}
        {data.records.map(([name], i) => (
          <g key={name} role="button" tabIndex="0" className={i === index ? 'node on' : 'node'} onClick={() => onPick(i)} onKeyDown={(e) => e.key === 'Enter' && onPick(i)}>
            <rect x={NODES[i][0]} y={NODES[i][1]} width="190" height="48" rx="10" />
            <text x={NODES[i][0] + 95} y={NODES[i][1] + 29}>{name}</text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function Context({ source, onOpen }) {
  const [tab, setTab] = useState(source ? 'Sources' : 'Records')
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(() => Math.max(0, data.sources.findIndex((x) => x[0] === source)))
  const entries = tab === 'Records' ? data.records : data.sources
  const item = entries[index] || entries[0]
  const origin = tab === 'Records' ? data.sources.find((x) => x[0] === item[3]) : item
  const [name, meta, quote, usedIn, synced] = origin
  const showSource = () => {
    if (tab === 'Sources') return notify('You are already viewing this source.', true)
    setTab('Sources')
    setQuery('')
    setIndex(data.sources.indexOf(origin))
  }

  return (
    <>
      <p className="muted">Read-only. Business data connected through Fulcrum Ontology.</p>
      <Tabs items={['Records', 'Sources']} value={tab} onChange={(t) => { setTab(t); setIndex(0); setQuery('') }} />
      <div className="split">
        <div className="stack">
          <input placeholder={`Search ${tab.toLowerCase()}`} value={query} onChange={(e) => setQuery(e.target.value)} />
          {entries.map((d, i) => d[0].toLowerCase().includes(query.toLowerCase()) && (
            <button key={d[0]} className={`card pick ${d === item ? 'on' : ''}`} onClick={() => setIndex(i)}>
              <strong>{d[0]}</strong><small>{d[1]}</small>
            </button>
          ))}
        </div>
        <section className="card">
          <h2>{item[0]}</h2>
          <p className="muted">{tab === 'Records' ? `${item[1]}. ${item[2]}.` : item[1]}</p>
          <div className="trace">
            <button onClick={showSource}><small>1. Source</small><strong>{name}</strong><small>{meta}</small></button>
            <div><small>2. Fact</small><blockquote>{quote}</blockquote></div>
            <div>
              <small>3. Used in</small>
              {usedIn.split(', ').map((u) => <button key={u} className="link" onClick={() => onOpen(u)}>{u}</button>)}
            </div>
          </div>
          <small>Read only. Last synced {synced}.</small>
          {tab === 'Records' && (
            <>
              <h3>Relationship map</h3>
              <Diagram index={index} onPick={setIndex} />
            </>
          )}
        </section>
      </div>
    </>
  )
}

const STAT_ICONS = [Briefcase, Bot, Clock, CircleCheck]

export function Oversight({ go }) {
  const [dept, setDept] = useState('All departments')
  const peak = Math.max(...data.trend.map((t) => t[1]))
  const total = data.owners.reduce((sum, o) => sum + o[1], 0)
  const slices = data.owners.map(([, value, color], i) => {
    const start = data.owners.slice(0, i).reduce((sum, o) => sum + o[1], 0)
    return `${color} ${(start / total) * 100}% ${((start + value) / total) * 100}%`
  })
  const widest = Math.max(...data.health.map((h) => h[2]))
  const health = data.health.filter((h) => dept === 'All departments' || h[1] === dept)

  return (
    <>
      <div className="stats">
        {data.stats.map(([label, value, hint], i) => {
          const Icon = STAT_ICONS[i]
          return (
            <div className="card" key={label}>
              <Icon size={20} aria-hidden="true" />
              <b>{value}</b>
              <span>{label}</span>
              <small>{hint}</small>
            </div>
          )
        })}
      </div>
      <div className="dash">
        <section className="card">
          <h3>Completed in the last 7 days</h3>
          <div className="columns">
            {data.trend.map(([day, value]) => (
              <div key={day}><small>{value}</small><i style={{ height: `${(value / peak) * 120}px` }} /><small>{day}</small></div>
            ))}
          </div>
        </section>
        <section className="card">
          <h3>Work by owner</h3>
          <div className="donut" role="img" aria-label="Share of active work by owner" style={{ background: `conic-gradient(${slices})` }}><b>{total}</b></div>
          {data.owners.map(([label, value, color]) => (
            <p className="legend" key={label}><i style={{ background: color }} />{label}<strong>{value}</strong></p>
          ))}
        </section>
        <section className="card">
          <div className="heading">
            <h3>Process health</h3>
            <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>
              {['All departments', ...data.health.map((h) => h[1])].map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          {health.map(([name, department, active, review, exceptions]) => (
            <div className="health" key={name}>
              <span><strong>{name}</strong><small>{department}: {active} active, {review} in review, {exceptions} exceptions</small></span>
              <div style={{ width: `${(active / widest) * 100}%` }}>
                <i style={{ flex: active - review - exceptions }} />
                <i style={{ flex: review }} />
                <i style={{ flex: exceptions }} />
              </div>
            </div>
          ))}
          <small>Teal: in progress. Amber: in review. Red: exceptions.</small>
        </section>
        <div>
          <section className="card">
            <h3>Needs attention</h3>
            {data.attention.map(([title, id, priority]) => (
              <button key={id} className="card pick" onClick={() => (id === 'PROC-1042' ? go('Review Studio') : go('Processes', id))}>
                <span className={`badge ${priority === 'High' ? 'high' : 'warn'}`}>{priority}</span>
                <strong>{title}</strong>
                <small>{id}</small>
              </button>
            ))}
          </section>
          <section className="card">
            <h3>AI agent impact</h3>
            {data.impact.map(([value, label]) => <p className="impact" key={label}><b>{value}</b> {label}</p>)}
            <small>Sample data</small>
          </section>
        </div>
      </div>
    </>
  )
}

'use client'
import { useEffect, useState } from 'react'
import data from '@/lib/data.json'
import { Tabs, Badge } from './ui'
import { notify } from '@/lib/notify'

const now = () => new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })

export function Review({ showSources, focus, docs, setDocs, status, setStatus, onSource }) {
  const [base, setBase] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const [panel, setPanel] = useState('AI agent')
  const [dock, setDock] = useState(false)
  const [revising, setRevising] = useState(false)
  const [reason, setReason] = useState('')
  const [name, setName] = useState('Supplier assessment')
  const [picked, setPicked] = useState(null)
  const [draft, setDraft] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [chat, setChat] = useState([])
  const [proposal, setProposal] = useState(null)
  const { fields, suggestion } = data.artifacts[name]
  const versions = docs[name]
  const latest = versions.length - 1
  const shown = picked ?? latest
  const values = draft ?? versions[shown].values
  const [savings, transition, charge] = docs['Financial model'][name === 'Financial model' ? shown : docs['Financial model'].length - 1].values.map(Number)

  const other = base === null ? null : Math.min(base, latest)
  const show = (v) => (name === 'Financial model' && v !== '' && !isNaN(v) ? `£${Number(v).toLocaleString('en-GB')}` : v)
  const reset = () => { setBase(null); setPicked(null); setDraft(null); setProposal(null) }
  const commit = (next, by, note) => {
    setDocs({ ...docs, [name]: [...versions, { by, at: now(), note, values: next }] })
    setStatus('Review requested')
    reset()
    notify(`Saved as v${versions.length + 1}`)
  }
  useEffect(() => {
    if (!focus || focus.name === name) return
    setName(focus.name)
    setChat([])
    reset()
  }, [focus])
  const ask = (text) => {
    if (!text.trim()) return notify('Type what you want the agent to change first.', true)
    setChat([...chat, ['You', text.trim()], ['AI agent', suggestion.reply]])
    setProposal(suggestion)
    setBase(null)
    setPrompt('')
    setPicked(null)
    setDraft(null)
  }
  const save = () => (draft.every((v, i) => v === versions[latest].values[i]) ? notify('There are no changes to save.', true) : commit(draft, data.user.name, 'Manual edit'))
  const approve = () => (status === 'Approved' ? notify('This case is already approved. Request a revision to reopen it.', true) : setConfirm(true))
  const revise = () => {
    if (!reason.trim()) return notify('Add a reason so the agent knows what to fix.', true)
    setStatus('Revision requested')
    setChat([...chat, ['You', `Revision requested: ${reason.trim()}`], ['AI agent', 'Noted. Send the change you want, or use a quick prompt, and I will propose an update.']])
    setPanel('AI agent')
    setDock(true)
    setReason('')
    setRevising(false)
    notify('Revision requested')
  }
  const accept = () => commit(versions[latest].values.map((v, i) => (i === proposal.field ? proposal.value : v)), `AI agent, accepted by ${data.user.name}`, `Updated ${fields[proposal.field]}`)

  return (
    <>
      <Tabs items={Object.keys(data.artifacts)} value={name} onChange={(n) => { setName(n); setChat([]); reset() }} />
      <div className="studio">
        <section className="card">
          <div className="docbar">
            <div>
              <h2>{name}, v{shown + 1}</h2>
              <Badge>{status}</Badge>
            </div>
          {status === 'Approved' && <p className="success">Approved. The supplier change can now proceed.</p>}
          {versions.length > 1 && !draft && (
              <select aria-label="Compare versions" value={other ?? ''} onChange={(e) => { setProposal(null); setBase(e.target.value === '' ? null : Number(e.target.value)) }}>
                <option value="">Compare with...</option>
                {versions.map((v, i) => <option key={i} value={i}>v{i + 1}: {v.note}</option>)}
              </select>
          )}
          </div>
          {fields.map((f, i) => (
            <label className="field" key={f}>
              <strong>{f}</strong>
              {other !== null && !draft ? (
                <span className="compare">
                  <span className={versions[other].values[i] !== values[i] ? 'removed' : ''}><small>v{other + 1}</small><br />{show(versions[other].values[i])}</span>
                  <span className={versions[other].values[i] !== values[i] ? 'changed' : ''}><small>v{shown + 1}</small><br />{show(values[i])}</span>
                </span>
              ) : proposal && proposal.field === i && shown === latest ? (
                <span className="targeted"><del>{show(values[i])}</del> <ins>{show(proposal.value)}</ins></span>
              ) : draft ? (
                <textarea rows="2" value={values[i]} onChange={(e) => setDraft(draft.map((v, j) => (j === i ? e.target.value : v)))} />
              ) : (
                <span className={shown && versions[shown - 1].values[i] !== values[i] ? 'changed' : ''}>{show(values[i])}</span>
              )}
            </label>
          ))}
          {name === 'Financial model' && <p className="note">Payback: {savings > 0 ? ((transition + charge) / (savings / 12)).toFixed(1) : '-'} months</p>}
          {shown < latest ? (
            <button className="btn" onClick={() => commit(versions[shown].values, data.user.name, `Restored v${shown + 1}`)}>Restore this version</button>
          ) : draft ? (
            <>
              <button className="btn" onClick={save}>Save as new version</button>{' '}
              <button className="btn ghost neutral" onClick={() => { setDraft(null); notify('Edit cancelled') }}>Cancel</button>
            </>
          ) : (
            <>
              <button className="btn ghost neutral" onClick={() => { setDraft([...values]); setProposal(null); setBase(null) }}>Edit</button>{' '}
              <button className="btn" onClick={approve}>Approve case</button>{' '}
              <button className="btn ghost caution" onClick={() => setRevising(true)}>Request revision</button>
            </>
          )}
        </section>
        <aside className={`card dock ${dock ? 'open' : ''}`}>
          <button className="link close" onClick={() => setDock(false)}>Close</button>
          <Tabs items={['AI agent', 'Version history']} value={panel} onChange={setPanel} />
          {panel === 'AI agent' ? (
            <>
              <div className="messages">
                <small>Runs on Fulcrum AI Harness Studio</small>
                {!chat.length && <p className="muted">Ask for a change to this output. You review it before it is saved.</p>}
                {chat.map(([who, text], i) => <p key={i} className={who === 'You' ? 'bubble me' : 'bubble'}><strong>{who}</strong><br />{text}</p>)}
                {proposal && (
                  <div className="note">
                    <strong>Proposed change to {fields[proposal.field]}</strong>
                    <p>The change is highlighted in the document.</p>
                    {showSources && <button className="link" onClick={() => onSource(proposal.source)}>Source: {proposal.source}</button>}<br />
                    <button className="btn" onClick={accept}>Accept</button>{' '}
                    <button className="btn ghost caution" onClick={() => { setProposal(null); notify('Proposed change rejected') }}>Reject</button>
                  </div>
                )}
              </div>
              <div className="chips">
                {data.artifacts[name].prompts.map((q) => <button key={q} onClick={() => ask(q)}>{q}</button>)}
              </div>
              <textarea rows="2" aria-label="Message the AI agent" placeholder="Ask the agent to update this output" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
              <button className="btn" onClick={() => ask(prompt)}>Send</button>
            </>
          ) : (
            <ol className="messages timeline">
              {versions.map((v, i) => (
                <li key={i} className={v.by.startsWith('AI') ? '' : 'human'}>
                  <button aria-current={i === shown ? 'true' : undefined} onClick={() => { reset(); setPicked(i); setDock(false) }}>
                    <span><strong>v{i + 1}</strong> {v.note} {i === latest && <em className="badge ok">Current</em>}</span>
                    <small>{v.by} · {v.at}</small>
                  </button>
                </li>
              )).reverse()}
            </ol>
          )}
        </aside>
      </div>
      <button className="fab" onClick={() => setDock(true)}>AI agent and history</button>
      {revising && (
        <dialog ref={(d) => d && !d.open && d.showModal()} onClose={() => setRevising(false)}>
          <h2>Request a revision</h2>
          {status === 'Approved' && <p className="note">This will reopen an approved case.</p>}
          <textarea rows="3" aria-label="Reason for revision" placeholder="What needs to change?" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="btn" onClick={revise}>Send request</button>{' '}
          <button className="btn ghost neutral" onClick={() => setRevising(false)}>Cancel</button>
        </dialog>
      )}
      {confirm && (
        <dialog ref={(d) => d && !d.open && d.showModal()} onClose={() => setConfirm(false)}>
          <h2>Approve this case?</h2>
          <p>You are approving these versions:</p>
          <ul>{Object.entries(docs).map(([n, list]) => <li key={n}>{n}: v{list.length}</li>)}</ul>
          {proposal && <p className="note">A proposed change is still pending and is not included.</p>}
          <button className="btn" onClick={() => { setStatus('Approved'); setConfirm(false); notify('Case approved') }}>Confirm approval</button>{' '}
          <button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button>
        </dialog>
      )}
    </>
  )
}

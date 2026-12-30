export function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs">
      {items.map((i) => (
        <button key={i} className={i === value ? 'on' : ''} onClick={() => onChange(i)}>{i}</button>
      ))}
    </div>
  )
}

export function Badge({ children }) {
  const tone = /Approved|Complete|Verified/.test(children) ? 'ok' : /Review|Your|Pending|Revision/.test(children) ? 'warn' : ''
  return <span className={`badge ${tone}`}>{children}</span>
}

export function Table({ head, rows, onRow }) {
  return (
    <div className="scroll">
      <table>
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => <td key={i}>{i === 0 && onRow ? <button className="link" onClick={() => onRow(r)}>{c}</button> : c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="muted">No results. Try a different search or filter.</p>}
    </div>
  )
}

export function List({ rows }) {
  return (
    <ul className="list">
      {rows.map(([a, b, c]) => (
        <li key={a + b}><strong>{a}</strong><span>{b}</span>{c && <small>{c}</small>}</li>
      ))}
    </ul>
  )
}

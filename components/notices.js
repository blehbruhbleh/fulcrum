'use client'
import { useEffect, useState } from 'react'

export function Notices() {
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    const show = (e) => setNotice(e.detail)
    window.addEventListener('notify', show)
    return () => window.removeEventListener('notify', show)
  }, [])

  useEffect(() => {
    if (!notice || notice.warn) return
    const timer = setTimeout(() => setNotice(null), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  if (!notice) return null
  if (!notice.warn) return <div className="toast" role="status">{notice.message}</div>
  return (
    <dialog ref={(d) => d && !d.open && d.showModal()} onClose={() => setNotice(null)}>
      <h2>Action not available</h2>
      <p>{notice.message}</p>
      <button className="btn" onClick={() => setNotice(null)}>OK</button>
    </dialog>
  )
}

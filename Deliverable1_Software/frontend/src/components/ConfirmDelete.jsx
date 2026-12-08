import { useState } from 'react'
import Modal from './Modal.jsx'

export default function ConfirmDelete({ department, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const count = Number(department.employeeCount)
  const blocked = count > 0

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title={`Delete ${department.name}?`} onClose={onClose}>
      {blocked ? (
        <p className="banner banner-warn">
          This department still has {count} employee{count === 1 ? '' : 's'}. Move or remove them before deleting it.
        </p>
      ) : (
        <p>This permanently removes the department. It cannot be undone.</p>
      )}
      {error && (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      )}
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onClose} disabled={busy}>
          Keep department
        </button>
        <button className="btn btn-danger" onClick={confirm} disabled={busy || blocked}>
          {busy ? 'Deleting…' : 'Delete department'}
        </button>
      </div>
    </Modal>
  )
}

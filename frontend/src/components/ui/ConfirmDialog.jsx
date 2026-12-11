import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'

export default function ConfirmDialog({ title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="confirm-body"><div className="confirm-icon"><AlertTriangle size={20} /></div><p>{message}</p></div>
      <footer className="modal-footer"><button className="button button-secondary" onClick={onClose} disabled={busy}>Cancel</button><button className="button button-danger" onClick={confirm} disabled={busy}>{busy ? <span className="spinner spinner-small" /> : confirmLabel}</button></footer>
    </Modal>
  )
}

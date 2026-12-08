import { useState } from 'react'
import Modal from './Modal.jsx'
import { validateDepartment, NAME_MAX, CAPACITY_MAX } from '../validation.js'
import { ApiError } from '../api.js'

// `department` is null when adding, or the row being edited.
export default function DepartmentForm({ department, onSave, onClose }) {
  const editing = Boolean(department)
  const employeeCount = editing ? Number(department.employeeCount) : 0

  const [name, setName] = useState(editing ? department.name : '')
  const [capacity, setCapacity] = useState(editing ? String(department.capacity) : '')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setFormError('')
    const found = validateDepartment({ name, capacity }, employeeCount)
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    try {
      await onSave({ name: name.trim(), capacity: Number(capacity) })
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors)
        if (!Object.keys(err.fieldErrors).length) setFormError(err.message)
      } else {
        setFormError('Something went wrong. Please try again.')
      }
      setSaving(false)
    }
  }

  return (
    <Modal title={editing ? 'Edit department' : 'Add department'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {formError && (
          <p className="banner banner-error" role="alert">
            {formError}
          </p>
        )}

        <div className={'field' + (errors.name ? ' field-bad' : '')}>
          <label htmlFor="dept-name">Department name</label>
          <input
            id="dept-name"
            value={name}
            maxLength={NAME_MAX + 20}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="dept-name-msg"
            autoComplete="off"
          />
          <p id="dept-name-msg" className="field-msg">
            {errors.name || `Up to ${NAME_MAX} characters, must be unique.`}
          </p>
        </div>

        <div className={'field' + (errors.capacity ? ' field-bad' : '')}>
          <label htmlFor="dept-capacity">Capacity (maximum employees)</label>
          <input
            id="dept-capacity"
            inputMode="numeric"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            aria-invalid={Boolean(errors.capacity)}
            aria-describedby="dept-capacity-msg"
            autoComplete="off"
          />
          <p id="dept-capacity-msg" className="field-msg">
            {errors.capacity ||
              (editing && employeeCount > 0
                ? `Currently ${employeeCount} employee(s), so capacity cannot go below ${employeeCount}.`
                : `A whole number from 1 to ${CAPACITY_MAX}.`)}
          </p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add department'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

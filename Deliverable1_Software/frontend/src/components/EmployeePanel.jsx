import { useEffect, useState } from 'react'
import { api } from '../api.js'
import Occupancy from './Occupancy.jsx'

export default function EmployeePanel({ department, reloadKey, onClose }) {
  const [state, setState] = useState({ loading: true, error: '', rows: [] })

  useEffect(() => {
    let cancelled = false
    setState({ loading: true, error: '', rows: [] })
    api
      .departmentEmployees(department.departmentId)
      .then((rows) => !cancelled && setState({ loading: false, error: '', rows }))
      .catch((err) => !cancelled && setState({ loading: false, error: err.message, rows: [] }))
    return () => {
      cancelled = true
    }
  }, [department.departmentId, reloadKey])

  return (
    <aside className="panel" aria-label={`Employees of ${department.name}`}>
      <div className="panel-head">
        <div>
          <h2>{department.name}</h2>
          <Occupancy count={department.employeeCount} capacity={department.capacity} />
        </div>
        <button className="btn btn-ghost" onClick={onClose}>
          Close
        </button>
      </div>

      {state.loading && <p className="muted">Loading employees…</p>}
      {state.error && (
        <p className="banner banner-error" role="alert">
          {state.error}
        </p>
      )}
      {!state.loading && !state.error && state.rows.length === 0 && (
        <p className="empty">
          No employees in this department yet. They appear here once they are registered under it.
        </p>
      )}
      {state.rows.length > 0 && (
        <ul className="emp-list">
          {state.rows.map((e) => (
            <li key={e.employeeId}>
              <span className="avatar" aria-hidden="true">
                {(e.firstName[0] || '') + (e.lastName[0] || '')}
              </span>
              <div className="emp-main">
                <strong>
                  {e.firstName} {e.lastName}
                </strong>
                <span>{e.title || 'No title'}</span>
              </div>
              <div className="emp-side">
                <span>{e.email}</span>
                <span className="muted">Employee ID {e.employeeId}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}

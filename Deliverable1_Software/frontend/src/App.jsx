import { useCallback, useEffect, useRef, useState } from 'react'
import { api, setUnauthorizedHandler } from './api.js'
import Login from './components/Login.jsx'
import Header from './components/Header.jsx'
import Toasts from './components/Toasts.jsx'
import DepartmentForm from './components/DepartmentForm.jsx'
import ConfirmDelete from './components/ConfirmDelete.jsx'
import EmployeePanel from './components/EmployeePanel.jsx'
import Occupancy from './components/Occupancy.jsx'

export default function App() {
  const [user, setUser] = useState(undefined) // undefined = still checking, null = signed out
  const [toasts, setToasts] = useState([])
  const loginError = new URLSearchParams(window.location.search).has('loginError')

  const toast = useCallback((text, kind = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, text, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000)
  }, [])
  const dismiss = (id) => setToasts((t) => t.filter((x) => x.id !== id))

  useEffect(() => {
    api
      .me()
      .then((u) => {
        setUser(u)
        // only react to a lost session once someone is actually signed in
        setUnauthorizedHandler(() => {
          setUser(null)
          toast('Your session has ended. Please sign in again.', 'error')
        })
      })
      .catch(() => setUser(null))
  }, [toast])

  async function logout() {
    try {
      await api.logout()
    } catch {
      /* session is gone either way */
    }
    window.location.href = '/'
  }

  if (user === undefined) return <p className="boot">Loading…</p>
  if (user === null)
    return (
      <>
        <Login loginError={loginError} />
        <Toasts toasts={toasts} dismiss={dismiss} />
      </>
    )

  return (
    <>
      <Header user={user} onLogout={logout} />
      <Departments isAdmin={user.role === 'ADMIN'} toast={toast} />
      <Toasts toasts={toasts} dismiss={dismiss} />
    </>
  )
}

function Departments({ isAdmin, toast }) {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState({ loading: true, error: '' })
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState(null) // { department } when open
  const [deleting, setDeleting] = useState(null)
  const firstLoad = useRef(true)

  const load = useCallback(
    async (q) => {
      try {
        const data = await api.listDepartments(q)
        setRows(data)
        setStatus({ loading: false, error: '' })
        return data
      } catch (err) {
        setStatus({ loading: false, error: err.message })
        return null
      }
    },
    []
  )

  // initial load immediately, later searches debounced
  useEffect(() => {
    const delay = firstLoad.current ? 0 : 250
    firstLoad.current = false
    const t = setTimeout(() => load(query.trim()), delay)
    return () => clearTimeout(t)
  }, [query, load])

  const selected = rows.find((r) => r.departmentId === selectedId) || null

  async function save(values) {
    if (form.department) {
      await api.updateDepartment(form.department.departmentId, values)
      toast(`Saved changes to ${values.name}.`, 'ok')
    } else {
      const created = await api.createDepartment(values)
      setSelectedId(created.departmentId)
      toast(`Added ${values.name}.`, 'ok')
    }
    setForm(null)
    setReloadKey((k) => k + 1)
    await load(query.trim())
  }

  async function remove() {
    const target = deleting
    try {
      await api.deleteDepartment(target.departmentId)
    } catch (err) {
      if (err.status === 404) {
        // already gone: refresh instead of leaving a stale row
        setDeleting(null)
        toast(err.message, 'error')
        await load(query.trim())
        return
      }
      throw err
    }
    if (selectedId === target.departmentId) setSelectedId(null)
    setDeleting(null)
    toast(`Deleted ${target.name}.`, 'ok')
    await load(query.trim())
  }

  return (
    <main className={'page' + (selected ? ' page-split' : '')}>
      <section className="list">
        <div className="list-head">
          <div>
            <h1>Departments</h1>
            <p className="muted">
              {isAdmin
                ? 'Add, edit or delete departments. Select one to see its employees.'
                : 'Select a department to see its employees. Only administrators can make changes.'}
            </p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setForm({ department: null })}>
              Add department
            </button>
          )}
        </div>

        <div className="search">
          <label htmlFor="search" className="sr-only">
            Search departments by name
          </label>
          <input
            id="search"
            type="search"
            placeholder="Search by name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {status.loading && <p className="muted">Loading departments…</p>}
        {status.error && (
          <p className="banner banner-error" role="alert">
            {status.error}{' '}
            <button className="link" onClick={() => load(query.trim())}>
              Try again
            </button>
          </p>
        )}
        {!status.loading && !status.error && rows.length === 0 && (
          <p className="empty">
            {query
              ? `No department matches “${query}”.`
              : isAdmin
              ? 'No departments yet. Use Add department to create the first one.'
              : 'No departments have been created yet.'}
          </p>
        )}

        {rows.length > 0 && (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Employees</th>
                {isAdmin && <th className="col-actions">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr
                  key={d.departmentId}
                  className={d.departmentId === selectedId ? 'row-selected' : ''}
                >
                  <td>
                    <button
                      className="row-link"
                      onClick={() => setSelectedId(d.departmentId === selectedId ? null : d.departmentId)}
                      aria-pressed={d.departmentId === selectedId}
                    >
                      {d.name}
                    </button>
                  </td>
                  <td>
                    <Occupancy count={d.employeeCount} capacity={d.capacity} />
                  </td>
                  {isAdmin && (
                    <td className="col-actions">
                      <button className="btn btn-small" onClick={() => setForm({ department: d })}>
                        Edit
                      </button>
                      <button className="btn btn-small btn-danger-outline" onClick={() => setDeleting(d)}>
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {selected && (
        <EmployeePanel department={selected} reloadKey={reloadKey} onClose={() => setSelectedId(null)} />
      )}

      {form && <DepartmentForm department={form.department} onSave={save} onClose={() => setForm(null)} />}
      {deleting && <ConfirmDelete department={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />}
    </main>
  )
}

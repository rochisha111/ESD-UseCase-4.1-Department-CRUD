export default function Header({ user, onLogout }) {
  const isAdmin = user.role === 'ADMIN'
  return (
    <header className="topbar">
      <div className="topbar-brand">
        <strong>Academic ERP</strong>
        <span>Human Resources</span>
      </div>
      <div className="topbar-user">
        <span className={'role-chip ' + (isAdmin ? 'role-admin' : 'role-user')}>
          {isAdmin ? 'Admin' : 'Normal user'}
        </span>
        <span className="topbar-email" title={user.email}>
          {user.email}
        </span>
        <button className="btn btn-ghost-light" onClick={onLogout}>
          Sign out
        </button>
      </div>
    </header>
  )
}

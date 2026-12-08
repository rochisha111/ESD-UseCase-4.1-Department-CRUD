export default function Login({ loginError }) {
  return (
    <main className="login">
      <section className="login-card">
        <h1>Academic ERP</h1>
        <p className="login-sub">Human Resources: Departments</p>
        {loginError && (
          <p className="banner banner-error" role="alert">
            Sign-in did not complete. Use a Google account with a verified e-mail address and try again.
          </p>
        )}
        <a className="btn btn-primary btn-wide" href="/oauth2/authorization/google">
          Sign in with Google
        </a>
        <p className="login-note">Administrators can manage departments. Everyone else can view them.</p>
      </section>
    </main>
  )
}

// All calls to the Spring Boot backend live here.

export class ApiError extends Error {
  constructor(status, body) {
    super((body && body.message) || 'The request failed.')
    this.status = status
    this.fieldErrors = (body && body.fieldErrors) || {}
  }
}

function csrfToken() {
  const m = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return m ? decodeURIComponent(m[1]) : ''
}

let onUnauthorized = () => {}
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

async function request(method, url, body) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') headers['X-XSRF-TOKEN'] = csrfToken()

  let res
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, { message: 'Cannot reach the server. Check that the backend is running.' })
  }

  if (res.status === 204) return null

  let data = null
  try {
    data = await res.json()
  } catch {
    /* empty or non-JSON body */
  }

  if (res.status === 401) {
    onUnauthorized()
    throw new ApiError(401, { message: 'Your session has ended. Please sign in again.' })
  }
  if (res.status === 403 && !(data && data.message)) {
    throw new ApiError(403, { message: 'You do not have permission to do that.' })
  }
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const api = {
  me: () => request('GET', '/api/me'),
  listDepartments: (q) => request('GET', '/api/departments' + (q ? `?q=${encodeURIComponent(q)}` : '')),
  departmentEmployees: (id) => request('GET', `/api/departments/${id}/employees`),
  createDepartment: (d) => request('POST', '/api/departments', d),
  updateDepartment: (id, d) => request('PUT', `/api/departments/${id}`, d),
  deleteDepartment: (id) => request('DELETE', `/api/departments/${id}`),
  logout: () => request('POST', '/logout'),
}

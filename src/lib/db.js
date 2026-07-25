const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || ''

const getToken = () => typeof window !== 'undefined' ? localStorage.getItem('token') : null

const buildUrl = (path) => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return BASE_URL ? `${BASE_URL}${normalizedPath}` : normalizedPath
}

const parseResponse = async (res) => {
  const text = await res.text()
  const body = text ? JSON.parse(text) : null
  if (!res.ok) {
    const error = new Error(body?.error || body?.message || res.statusText)
    error.status = res.status
    error.data = body
    throw error
  }
  return body
}

const api = async (path, options = {}) => {
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    ...options.headers,
  }

  const body = options.body instanceof FormData ? options.body : options.body != null ? JSON.stringify(options.body) : undefined

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
    body,
  })

  return parseResponse(response)
}

const createQueryString = (params) => {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value == null) return
    query.set(key, value)
  })
  return query.toString()
}

const db = {
  auth: {
    isAuthenticated: async () => !!getToken(),
    me: async () => api('/api/auth/me'),
    logout: (returnTo) => {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        if (returnTo) window.location.href = returnTo
      }
    },
    redirectToLogin: (redirectUrl) => {
      if (typeof window !== 'undefined') {
        const target = redirectUrl ? `/login?from=${encodeURIComponent(redirectUrl)}` : '/login'
        window.location.href = target
      }
    },
    loginViaEmailPassword: async (email, password) => {
      const result = await api('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      if (result?.access_token) {
        localStorage.setItem('token', result.access_token)
      }
      return result
    },
    loginWithProvider: async () => {
      throw new Error('Social login is not supported by the local backend.')
    },
    register: async (payload) => api('/api/auth/register', { method: 'POST', body: payload }),
    verifyOtp: async (payload) => {
      const result = await api('/api/auth/verify-otp', {
        method: 'POST',
        body: payload,
      })
      if (result?.access_token) {
        localStorage.setItem('token', result.access_token)
      }
      return result
    },
    resendOtp: async (email) => api('/api/auth/resend-otp', { method: 'POST', body: { email } }),
    resetPasswordRequest: async (email) => api('/api/auth/reset-password-request', { method: 'POST', body: { email } }),
    resetPassword: async (payload) => api('/api/auth/reset-password', { method: 'POST', body: payload }),
    setToken: (token) => {
      if (typeof window !== 'undefined' && token) {
        localStorage.setItem('token', token)
      }
    },
  },
  users: {
    inviteUser: async (email, role) => api('/api/users/invite', { method: 'POST', body: { email, role } }),
  },
  entities: new Proxy({}, {
    get: (_, entityName) => {
      const list = async (sort, limit) => {
        const query = createQueryString({ sort, limit })
        return api(`/api/entities/${entityName}${query ? `?${query}` : ''}`)
      }

      const filter = async (filterObj = {}, sort, limit) => {
        const query = createQueryString({ filter: JSON.stringify(filterObj), sort, limit })
        return api(`/api/entities/${entityName}${query ? `?${query}` : ''}`)
      }

      return {
        filter,
        get: async (id) => api(`/api/entities/${entityName}/${id}`),
        list,
        subscribe: () => () => {},
        create: async (data) => api(`/api/entities/${entityName}`, { method: 'POST', body: data }),
        update: async (id, data) => api(`/api/entities/${entityName}/${id}`, { method: 'PUT', body: data }),
        delete: async (id) => api(`/api/entities/${entityName}/${id}`, { method: 'DELETE' }),
        bulkUpdate: async (payload) => api(`/api/entities/${entityName}/bulk-update`, { method: 'POST', body: payload }),
      }
    },
  }),
  integrations: {
    Core: {
      UploadFile: async (fileData) => {
        const file = fileData?.file || fileData
        if (!file) {
          throw new Error('No file provided for upload')
        }
        const formData = new FormData()
        formData.append('file', file)
        return api('/api/integrations/core/upload', {
          method: 'POST',
          body: formData,
        })
      },
    },
  },
}

export default db;

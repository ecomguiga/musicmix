import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { randomUUID } from 'crypto'
import pkg from 'pg'

const { Pool } = pkg

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const UPLOAD_DIR = path.join(__dirname, 'uploads')

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

const requireEnv = (name) => {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

const pool = new Pool({
  user: requireEnv('PG_USER'),
  host: requireEnv('PG_HOST'),
  database: requireEnv('PG_DATABASE'),
  password: requireEnv('PG_PASSWORD'),
  port: Number(requireEnv('PG_PORT')),
})

const query = async (text, params = []) => {
  const result = await pool.query(text, params)
  return result
}

const ensureSchema = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      name TEXT NOT NULL,
      is_verified BOOLEAN NOT NULL DEFAULT false,
      created_date TIMESTAMPTZ NOT NULL
    )
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS invites (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      role TEXT NOT NULL,
      created_date TIMESTAMPTZ NOT NULL
    )
  `)

  await query(`
    CREATE TABLE IF NOT EXISTS entities (
      id TEXT PRIMARY KEY,
      entity_name TEXT NOT NULL,
      data JSONB NOT NULL,
      created_date TIMESTAMPTZ NOT NULL
    )
  `)

  const adminRes = await query('SELECT id FROM users WHERE email = $1', ['admin@example.com'])
  if (adminRes.rowCount === 0) {
    await query(
      'INSERT INTO users (id, email, password, role, name, is_verified, created_date) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      ['admin', 'admin@example.com', 'admin', 'admin', 'Administrator', true, new Date().toISOString()]
    )
  }
}

const sanitizeUser = (user) => ({
  id: user.id,
  email: user.email,
  role: user.role,
  name: user.name,
})

const getUserByEmail = async (email) => {
  const result = await query('SELECT * FROM users WHERE email = $1', [email])
  return result.rows[0]
}

const getUserById = async (id) => {
  const result = await query('SELECT * FROM users WHERE id = $1', [id])
  return result.rows[0]
}

const updateUserVerified = async (id, isVerified) => {
  await query('UPDATE users SET is_verified = $1 WHERE id = $2', [isVerified, id])
}

const updateUserPassword = async (id, password) => {
  await query('UPDATE users SET password = $1 WHERE id = $2', [password, id])
}

const mapEntityRow = (row) => ({ id: row.id, created_date: row.created_date, ...row.data })

const getEntityStore = async (entityName) => {
  const result = await query('SELECT id, data, created_date FROM entities WHERE entity_name = $1', [entityName])
  return result.rows.map(mapEntityRow)
}

const getEntityById = async (id) => {
  const result = await query('SELECT id, data, created_date FROM entities WHERE id = $1', [id])
  const row = result.rows[0]
  return row ? mapEntityRow(row) : null
}

const storeEntity = async (entityName, item) => {
  await query(
    'INSERT INTO entities (id, entity_name, data, created_date) VALUES ($1,$2,$3,$4)',
    [item.id, entityName, item, item.created_date]
  )
}

const updateEntity = async (id, data) => {
  await query('UPDATE entities SET data = $1 WHERE id = $2', [data, id])
}

const deleteEntity = async (id) => {
  await query('DELETE FROM entities WHERE id = $1', [id])
}

const createInvite = async (email, role) => {
  await query(
    'INSERT INTO invites (id, email, role, created_date) VALUES ($1,$2,$3,$4)',
    [randomUUID(), email, role || 'user', new Date().toISOString()]
  )
}

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}-${safeName}`)
  },
})

const upload = multer({ storage })
const app = express()
const port = process.env.PORT || 3001

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(UPLOAD_DIR))

const authTokens = new Map()
const pendingOtps = new Map()
const resetTokens = new Map()

const createToken = (userId) => {
  const token = randomUUID()
  authTokens.set(token, userId)
  return token
}

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing authentication token' })
  }
  const token = authHeader.slice(7)
  const userId = authTokens.get(token)
  if (!userId) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
  const user = await getUserById(userId)
  if (!user) {
    return res.status(401).json({ error: 'User not found' })
  }
  req.user = user
  req.token = token
  next()
}

const applyFilter = (items, filter) => {
  if (!filter || typeof filter !== 'object') return items
  return items.filter((item) =>
    Object.entries(filter).every(([key, value]) => {
      const itemValue = item[key]
      if (Array.isArray(value)) {
        return value.includes(itemValue)
      }
      if (typeof value === 'string' && typeof itemValue === 'string') {
        return itemValue.toLowerCase() === value.toLowerCase()
      }
      return itemValue === value
    })
  )
}

const applySort = (items, sort) => {
  if (!sort) return items
  const desc = sort.startsWith('-')
  const field = desc ? sort.slice(1) : sort
  return [...items].sort((a, b) => {
    const aValue = a[field]
    const bValue = b[field]
    if (aValue == null) return 1
    if (bValue == null) return -1
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return desc ? bValue.localeCompare(aValue) : aValue.localeCompare(bValue)
    }
    return desc ? bValue - aValue : aValue - bValue
  })
}

app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }
  const existingUser = await getUserByEmail(email)
  if (existingUser) {
    return res.status(400).json({ error: 'Email already registered' })
  }
  const newUser = {
    id: randomUUID(),
    email,
    password,
    role: 'user',
    name: '',
    is_verified: false,
    created_date: new Date().toISOString(),
  }
  await query(
    'INSERT INTO users (id, email, password, role, name, is_verified, created_date) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [newUser.id, newUser.email, newUser.password, newUser.role, newUser.name, newUser.is_verified, newUser.created_date]
  )
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  pendingOtps.set(email, otp)
  console.log(`Local backend OTP for ${email}: ${otp}`)
  res.status(201).json({ success: true })
})

app.post('/api/auth/verify-otp', async (req, res) => {
  const { email, otpCode } = req.body || {}
  if (!email || !otpCode) {
    return res.status(400).json({ error: 'Email and OTP code are required' })
  }
  const expected = pendingOtps.get(email)
  if (!expected || expected !== otpCode) {
    return res.status(400).json({ error: 'Invalid verification code' })
  }
  const user = await getUserByEmail(email)
  if (!user) {
    return res.status(404).json({ error: 'User not found' })
  }
  await updateUserVerified(user.id, true)
  pendingOtps.delete(email)
  const access_token = createToken(user.id)
  res.json({ access_token, user: sanitizeUser(user) })
})

app.post('/api/auth/resend-otp', async (req, res) => {
  const { email } = req.body || {}
  if (!email) {
    return res.status(400).json({ error: 'Email is required' })
  }
  const user = await getUserByEmail(email)
  if (!user) {
    return res.status(200).json({ success: true })
  }
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  pendingOtps.set(email, otp)
  console.log(`Resent local backend OTP for ${email}: ${otp}`)
  res.json({ success: true })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }
  const user = await getUserByEmail(email)
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  if (!user.is_verified) {
    return res.status(403).json({ error: 'Account not verified' })
  }
  const access_token = createToken(user.id)
  res.json({ access_token, user: sanitizeUser(user) })
})

app.get('/api/auth/me', authenticate, async (req, res) => {
  res.json(sanitizeUser(req.user))
})

app.post('/api/auth/reset-password-request', async (req, res) => {
  const { email } = req.body || {}
  if (email) {
    const user = await getUserByEmail(email)
    if (user) {
      const token = randomUUID()
      resetTokens.set(token, email)
      console.log(`Local backend reset token for ${email}: ${token}`)
    }
  }
  res.json({ success: true })
})

app.post('/api/auth/reset-password', async (req, res) => {
  const { resetToken, newPassword } = req.body || {}
  if (!resetToken || !newPassword) {
    return res.status(400).json({ error: 'Reset token and new password are required' })
  }
  const email = resetTokens.get(resetToken)
  if (!email) {
    return res.status(400).json({ error: 'Invalid reset token' })
  }
  const user = await getUserByEmail(email)
  if (!user) {
    return res.status(404).json({ error: 'User not found' })
  }
  await updateUserPassword(user.id, newPassword)
  await updateUserVerified(user.id, true)
  resetTokens.delete(resetToken)
  res.json({ success: true })
})

app.post('/api/users/invite', authenticate, async (req, res) => {
  const { email, role } = req.body || {}
  if (!email) {
    return res.status(400).json({ error: 'Email is required' })
  }
  await createInvite(email, role)
  console.log(`Invite created for ${email} with role ${role || 'user'}`)
  res.json({ success: true })
})

app.post('/api/integrations/core/upload', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'File upload failed' })
  }
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
  res.json({ file_url: fileUrl })
})

app.get('/api/entities/:entity', authenticate, async (req, res) => {
  const entityName = req.params.entity
  const filter = req.query.filter ? JSON.parse(req.query.filter) : null
  const sort = req.query.sort || null
  const limit = req.query.limit ? Number(req.query.limit) : undefined
  let items = await getEntityStore(entityName)
  if (filter) {
    items = applyFilter(items, filter)
  }
  if (sort) {
    items = applySort(items, sort)
  }
  if (typeof limit === 'number' && !Number.isNaN(limit)) {
    items = items.slice(0, limit)
  }
  res.json(items)
})

app.get('/api/entities/:entity/:id', authenticate, async (req, res) => {
  const item = await getEntityById(req.params.id)
  if (!item) {
    return res.status(404).json({ error: 'Entity not found' })
  }
  res.json(item)
})

app.post('/api/entities/:entity', authenticate, async (req, res) => {
  const entityName = req.params.entity
  const item = {
    id: randomUUID(),
    created_date: new Date().toISOString(),
    ...req.body,
  }
  await storeEntity(entityName, item)
  res.status(201).json(item)
})

app.put('/api/entities/:entity/:id', authenticate, async (req, res) => {
  const item = await getEntityById(req.params.id)
  if (!item) {
    return res.status(404).json({ error: 'Entity not found' })
  }
  const updated = {
    ...item,
    ...req.body,
  }
  await updateEntity(req.params.id, updated)
  res.json(updated)
})

app.delete('/api/entities/:entity/:id', authenticate, async (req, res) => {
  const item = await getEntityById(req.params.id)
  if (!item) {
    return res.status(404).json({ error: 'Entity not found' })
  }
  await deleteEntity(req.params.id)
  res.json({ success: true })
})

app.post('/api/entities/:entity/bulk-update', authenticate, async (req, res) => {
  if (!Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Request body must be an array' })
  }
  const result = []
  for (const update of req.body) {
    const item = await getEntityById(update.id)
    if (!item) continue
    const updated = { ...item, ...update }
    await updateEntity(update.id, updated)
    result.push(updated)
  }
  res.json(result)
})

await ensureSchema()

app.listen(port, () => {
  console.log(`Local backend running at http://localhost:${port}`)
})

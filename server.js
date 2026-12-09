import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = 3000
const HOST = '0.0.0.0'

app.use(express.json())

// MOCKED — in-memory database seeded from database/schema.sql (data lost on container sleep)
const md5 = (value) => crypto.createHash('md5').update(String(value)).digest('hex')

const users = [
  { id: 1, username: 'admin', password: md5('admin123') },
]

let employes = [
  { numEmp: 1, nom: 'Jean Dupont', salaire: 800 },
  { numEmp: 2, nom: 'Marie Claire', salaire: 3000 },
  { numEmp: 3, nom: 'Paul Martin', salaire: 6000 },
]
let nextNumEmp = 4

function getObservation(salaire) {
  const val = Number(salaire)
  if (val < 1000) return 'médiocre'
  if (val <= 5000) return 'moyen'
  return 'grand'
}

// POST /backend/api/login.php
app.post('/backend/api/login.php', (req, res) => {
  const username = String(req.body?.username ?? '').trim()
  const password = String(req.body?.password ?? '')

  if (!username || !password) {
    return res.json({
      success: false,
      message: 'Connexion échouée : champs manquants',
    })
  }

  const passwordHash = md5(password)
  const user = users.find(
    (u) => u.username === username && u.password === passwordHash
  )

  if (user) {
    return res.json({
      success: true,
      message: 'Connexion réussie',
      user: user.username,
    })
  }

  return res.json({
    success: false,
    message: 'Connexion échouée : identifiants incorrects',
  })
})

// GET /backend/api/employes.php
app.get('/backend/api/employes.php', (req, res) => {
  if (req.query.bilan !== undefined) {
    const nombre = employes.length
    const salaires = employes.map((e) => Number(e.salaire))
    const total = salaires.reduce((sum, s) => sum + s, 0)
    const minimal = nombre > 0 ? Math.min(...salaires) : 0
    const maximal = nombre > 0 ? Math.max(...salaires) : 0

    return res.json({
      success: true,
      data: { total, minimal, maximal, nombre },
    })
  }

  const data = employes.map((emp) => ({
    ...emp,
    obs: getObservation(emp.salaire),
  }))

  return res.json({ success: true, data })
})

// POST /backend/api/ajouter.php
app.post('/backend/api/ajouter.php', (req, res) => {
  const nom = String(req.body?.nom ?? '').trim()
  const salaireRaw = req.body?.salaire
  const salaire = Number(salaireRaw)

  if (!nom || salaireRaw === '' || salaireRaw === undefined || salaireRaw === null || Number.isNaN(salaire)) {
    return res.json({
      success: false,
      message: 'Insertion échouée : champs manquants',
    })
  }

  employes.push({
    numEmp: nextNumEmp++,
    nom,
    salaire,
  })

  return res.json({
    success: true,
    message: 'Insertion réussie',
  })
})

// PUT /backend/api/modifier.php
app.put('/backend/api/modifier.php', (req, res) => {
  const numEmp = req.body?.numEmp
  const nom = String(req.body?.nom ?? '').trim()
  const salaireRaw = req.body?.salaire
  const salaire = Number(salaireRaw)

  if (!numEmp || !nom || salaireRaw === '' || salaireRaw === undefined || salaireRaw === null || Number.isNaN(salaire)) {
    return res.json({
      success: false,
      message: 'Modification échouée : champs manquants',
    })
  }

  const emp = employes.find((e) => Number(e.numEmp) === Number(numEmp))
  if (emp) {
    emp.nom = nom
    emp.salaire = salaire
  }

  return res.json({
    success: true,
    message: 'Modification réussie',
  })
})

// DELETE /backend/api/supprimer.php
app.delete('/backend/api/supprimer.php', (req, res) => {
  const numEmp = req.body?.numEmp

  if (!numEmp) {
    return res.json({
      success: false,
      message: 'Suppression échouée : ID manquant',
    })
  }

  employes = employes.filter((e) => Number(e.numEmp) !== Number(numEmp))

  return res.json({
    success: true,
    message: 'Suppression réussie',
  })
})

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      root: path.resolve(__dirname, 'frontend'),
      configFile: path.resolve(__dirname, 'frontend/vite.config.js'),
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distDir = path.resolve(__dirname, 'frontend/dist')
    app.use(express.static(distDir))
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`)
  })
}

startServer()

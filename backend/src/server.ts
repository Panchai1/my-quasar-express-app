import taskRoutes from './routes/task.routes'

const express = require('express')
const { appendFile, mkdir } = require('node:fs/promises')
const path = require('node:path')

const app = express()
const port = Number(process.env.PORT ?? 3000)
const logsDir = path.join(__dirname, 'logs')
const accessLog = path.join(logsDir, 'access.log')
app.use(express.json())
app.use('/api/tasks', taskRoutes)

app.get('/api/health', (_req: import('express').Request, res: import('express').Response) => {
  res.json({ status: 'ok' })
})

app.get('/api/demo', async (_req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => {
  try {
    await appendFile(accessLog, `${new Date().toISOString()} GET /api/demo\n`)
    res.json({
       git: {
        title: 'Advanced Git Workflow',
        detail: 'ใช้ feature branch และตรวจการเปลี่ยนแปลงผ่าน Pull Request เพิ่ม: ปณชัย กันทะสาร',
      },
      docker: {
        title: 'Advanced Docker',
        detail: 'ใช้ healthcheck, network และ volume เพื่อรันหลายบริการด้วย Compose: 6704101347',
      },
    })
  } catch (error) {
    next(error)
  }
})

app.use((error: unknown, req: import('express').Request, res: import('express').Response, _next: import('express').NextFunction) => {
  console.error(error)
  res.status(500).json({ error: 'Internal server error' })
})

async function start() {
  await mkdir(logsDir, { recursive: true })
  app.listen(port, '0.0.0.0', () => {
    console.log(`Express API listening on port ${port}`)
  })
}

start().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
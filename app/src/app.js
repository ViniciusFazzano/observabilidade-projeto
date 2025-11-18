const express = require('express')
const client = require('prom-client')
const pool = require('./db')

const app = express()
const PORT = process.env.PORT || 3000

// Registry do Prometheus
const register = new client.Registry()
client.collectDefaultMetrics({ register })

// Métricas customizadas
const httpRequestCounter = new client.Counter({
  name: 'http_requests_total',
  help: 'Total de requisições HTTP',
  labelNames: ['method', 'route', 'status_code']
})

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duração das requisições HTTP em segundos',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 3, 5]
})

const httpRequestErrors = new client.Counter({
  name: 'http_requests_errors_total',
  help: 'Total de requisições HTTP com erro (5xx)',
  labelNames: ['method', 'route']
})

register.registerMetric(httpRequestCounter)
register.registerMetric(httpRequestDuration)
register.registerMetric(httpRequestErrors)

// Middleware para medir tempo e contar requests
app.use((req, res, next) => {
  const start = process.hrtime.bigint()

  res.on('finish', () => {
    const end = process.hrtime.bigint()
    const diffNs = end - start
    const durationSeconds = Number(diffNs) / 1e9

    const route = req.route ? req.route.path : req.path
    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode
    }

    httpRequestCounter.inc(labels)
    httpRequestDuration.observe(labels, durationSeconds)

    if (res.statusCode >= 500) {
      httpRequestErrors.inc({ method: req.method, route })
    }
  })

  next()
})

// Endpoint health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Endpoint de negócio: vendas por categoria
app.get('/vendas/por-categoria', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT categoria, SUM(valor) AS total_vendas
       FROM vendas
       WHERE ativa = TRUE
       GROUP BY categoria
       ORDER BY total_vendas DESC`
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao consultar vendas' })
  }
})

// Endpoint: últimas vendas
app.get('/vendas/ultimas', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, data_venda, categoria, valor, ativa
       FROM vendas
       ORDER BY data_venda DESC
       LIMIT 10`
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao consultar últimas vendas' })
  }
})

// Endpoint: total de registros e média de valor
app.get('/vendas/estatisticas', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*) AS total_registros,
              AVG(valor) AS valor_medio
       FROM vendas
       WHERE ativa = TRUE`
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erro ao consultar estatísticas' })
  }
})

// Endpoint /metrics para Prometheus
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType)
    res.end(await register.metrics())
  } catch (err) {
    res.status(500).end(err.message)
  }
})

app.listen(PORT, () => {
  console.log(`App rodando na porta ${PORT}`)
})

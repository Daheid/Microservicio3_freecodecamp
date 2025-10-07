require("dotenv").config()
const express = require("express")
const cors = require("cors")
const app = express()

// Basic Configuration
const port = process.env.PORT || 3000

app.use(cors())

app.use("/public", express.static(`${process.cwd()}/public`))

app.use(express.urlencoded({ extended: false })) // Para manejar POST form data

let urlDatabase = {} // Memoria temporal: { short_url: original_url }
let idCounter = 1 // Contador para generar short_url

const dns = require("dns")
const urlParser = require("url")

app.post("/api/shorturl", (req, res) => {
  const originalUrl = req.body.url

  let parsedUrl

  // 1. Validar formato de la URL
  try {
    parsedUrl = new URL(originalUrl)

    // Asegurarse de que el protocolo sea http o https
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return res.json({ error: "invalid url" })
    }
  } catch (e) {
    return res.json({ error: "invalid url" })
  }

  // 2. Validar DNS del hostname
  dns.lookup(parsedUrl.hostname, (err) => {
    if (err) {
      return res.json({ error: "invalid url" })
    } else {
      // URL válida
      const shortUrl = idCounter++
      urlDatabase[shortUrl] = originalUrl
      res.json({
        original_url: originalUrl,
        short_url: shortUrl,
      })
    }
  })
})

app.get("/api/shorturl/:short_url", (req, res) => {
  const shortUrl = req.params.short_url
  const originalUrl = urlDatabase[shortUrl]

  if (originalUrl) {
    res.redirect(originalUrl)
  } else {
    res.json({ error: "No se encontró la URL" })
  }
})

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html")
})

// Your first API endpoint
app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" })
})

app.listen(port, function () {
  console.log(`Listening on port ${port}`)
})

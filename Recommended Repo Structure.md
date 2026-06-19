tech-and-sells/
├── api/
│   └── index.js              # Vercel entry — exports the Express app
├── src/
│   ├── app.js                # Express app factory (used by api/index.js + local dev)
│   ├── routes/
│   │   ├── webhook.js        # GET handshake + POST event handler
│   │   ├── admin.js          # /api/admin/* JSON endpoints
│   │   └── health.js
│   ├── middleware/
│   │   ├── hmacVerify.js     # raw-body capture + X-Hub-Signature-256 check
│   │   ├── rateLimit.js      # express-rate-limit configs
│   │   └── auth.js           # admin cookie auth
│   ├── lib/
│   │   ├── db.js             # libSQL client (file:local.db or Turso)
│   │   ├── llm.js            # Groq primary + Gemini fallback
│   │   ├── whatsapp.js       # Graph API send/template helpers
│   │   ├── instagram.js      # IG send helpers (same patterns)
│   │   └── session.js        # load/save N-turn context
│   ├── prompts/
│   │   └── system.es.txt     # Spanish retirement-plan persona
│   └── server.js             # local dev: app.listen(3000)
├── db/
│   ├── schema.sql            # CREATE TABLE statements (see below)
│   ├── migrate.js            # runs schema.sql against TURSO_DATABASE_URL
│   └── seed.js               # demo data
├── public/                   # served by Vercel's CDN
│   ├── index.html            # admin login
│   ├── admin/
│   │   ├── conversations.html
│   │   ├── conversation.html # ?id=
│   │   ├── logs.html
│   │   ├── config.html
│   │   ├── templates.html
│   │   └── shared.js
│   └── css/
│       └── custom.css        # ~50 lines on top of Pico
├── .env.example
├── vercel.json               # rewrites /api/* → api/index.js, all else → /public
├── package.json
└── README.md

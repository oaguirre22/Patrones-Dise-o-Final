# VISUAL_UPGRADE.md — Instrucciones de diseño visual

## Objetivo
Transformar las 6 pantallas del admin panel de un look básico con Pico CSS a un dashboard profesional estilo SaaS moderno. El resultado debe causar un "wow" inmediato al presentarlo.

## Reglas inquebrantables
- NO agregar React, Vue, Tailwind, ni ningún framework JS
- NO agregar build steps (no webpack, no vite, no bundler)
- SÍ puedes reemplazar Pico CSS por CSS custom si es necesario
- SÍ puedes usar Google Fonts (Inter o DM Sans) vía CDN
- SÍ puedes usar lucide-icons vía CDN (https://unpkg.com/lucide@latest)
- SÍ puedes usar chart.js vía CDN para gráficas del dashboard
- Todo sigue siendo vanilla HTML + CSS + JS en /public/
- Mantén shared.js funcional — no rompas fetchJson(), formatDate(), etc.
- Los endpoints del backend NO cambian

## Paleta de colores (dark theme obligatorio)
```css
:root {
  --bg-primary: #0f1117;      /* fondo principal */
  --bg-secondary: #1a1d27;    /* cards, sidebar */
  --bg-tertiary: #242733;     /* inputs, hover states */
  --accent: #6366f1;          /* indigo — botones, links activos */
  --accent-hover: #818cf8;
  --accent-glow: rgba(99, 102, 241, 0.15);
  --success: #22c55e;
  --warning: #f59e0b;
  --error: #ef4444;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --border: #2a2d3a;
  --border-subtle: #1e2130;
  --chat-user: #6366f1;       /* burbuja del usuario */
  --chat-bot: #1e293b;        /* burbuja del bot */
  --gradient-accent: linear-gradient(135deg, #6366f1, #8b5cf6);
}
```

## Layout general (TODAS las pantallas)



┌──────────────────────────────────────────────┐
│ [Sidebar 240px fija]  │  [Área principal]    │
│                       │                      │
│  Logo Tech & Sells    │  Header con:         │
│  (ícono + texto)      │  - Título de página  │
│                       │  - Breadcrumb sutil  │
│  ─────────────────    │  - Botón de logout   │
│  📊 Dashboard         │                      │
│  💬 Conversaciones    │  [Contenido]         │
│  📋 Logs              │                      │
│  ⚙️ Configuración    │                      │
│  📝 Plantillas        │                      │
│                       │                      │
│  ─────────────────    │                      │
│  v1.0 · Tech & Sells │                      │
└──────────────────────────────────────────────┘



- Sidebar: fondo --bg-secondary, borde derecho sutil, íconos de lucide
- Item activo: fondo --accent-glow, borde izquierdo 3px --accent, texto --accent
- Logo arriba con gradiente en el texto "Tech & Sells"
- Al fondo de la sidebar: versión en texto --text-muted
- Transiciones suaves en hover (0.2s ease)

## Pantalla 1 — Dashboard / Conversaciones (conversations.html)
Esta es la pantalla principal. Debe impresionar.

### Fila de métricas (4 cards arriba):



- Cards con fondo --bg-secondary, borde-radius 12px, padding 24px
- Número grande (32px, font-weight 700, --text-primary)
- Label pequeño abajo (13px, --text-secondary)
- Ícono de lucide en la esquina superior derecha, color acento suave
- Hover: sombra sutil + translateY(-2px)
- La card de "Activas" tiene borde superior con --accent
- La de "Errores" tiene borde superior con --error

### Mini gráfica (opcional pero wow):
- Debajo de las métricas: chart.js line chart mostrando "Mensajes últimas 24h"
- Línea con gradiente del accent color, fondo con fill semi-transparente
- Eje Y oculto, solo puntos en hover
- Fondo transparente, grid lines en --border-subtle

### Tabla de conversaciones:
- Tabla con fondo --bg-secondary, border-radius 12px
- Header de tabla: texto uppercase 11px, letter-spacing 0.05em, --text-muted
- Filas con hover: fondo --bg-tertiary
- Badges de estado:
  - "activa" → pill verde (bg #22c55e/15%, text #22c55e)  
  - "espera" → pill amarillo
  - "error" → pill rojo
  - "cerrada" → pill gris
- Canal: ícono de WhatsApp (verde) o Instagram (gradiente rosa) al lado del texto
- Avatar del usuario: círculo con iniciales, fondo con gradiente aleatorio basado en el nombre
- Última actividad: timestamp relativo ("hace 3 min") en --text-muted
- Paginación: botones con estilo pill, "Anterior" / "Siguiente"

## Pantalla 2 — Detalle de conversación (conversation.html)
Layout dividido:


┌─────────────────────────┬──────────────┐
│  Chat (70% del ancho)   │  Info panel  │
│                         │  (30%)       │
│  [Burbujas de chat]     │              │
│                         │  Avatar      │
│                         │  Nombre      │
│                         │  Canal: WA   │
│                         │  Estado      │
│                         │  First seen  │
│                         │              │
│  ────────────────────   │  [Pausar bot]│
│  [textarea] [Enviar]    │  [Cerrar]    │
└─────────────────────────┴──────────────┘


### Burbujas de chat (lo más importante visualmente):
- Mensajes del usuario: alineados a la DERECHA, fondo --chat-user, texto blanco, border-radius: 18px 18px 4px 18px
- Mensajes del bot: alineados a la IZQUIERDA, fondo --chat-bot, texto --text-primary, border-radius: 18px 18px 18px 4px
- Badge "IA" pequeño en las respuestas del bot (pill con --accent, font 10px)
- Badge del provider (groq/gemini) en texto --text-muted debajo del mensaje
- Timestamp debajo de cada burbuja en --text-muted, 11px
- Espacio entre mensajes del mismo remitente: 4px; entre diferentes: 16px
- Auto-scroll al fondo del chat
- Animación fadeIn sutil al cargar mensajes

### Info panel derecho:
- Avatar grande con iniciales (64px, gradiente)
- Datos: userId, canal, estado, fecha de primera interacción
- Botón "Pausar bot" / "Reanudar bot" con ícono (toggle)
- Botón "Cerrar conversación"
- Métricas mini: total mensajes, tiempo promedio de respuesta

### Textarea de respuesta:
- Input oscuro (--bg-tertiary), placeholder "Escribe una respuesta..."
- Botón de enviar: círculo con ícono de flecha, fondo --accent
- Al enviar: textarea se limpia, mensaje aparece como burbuja del operador

## Pantalla 3 — Logs (logs.html)
- Filtros arriba: chips/pills seleccionables para nivel (Todos, Info, Warn, Error, Debug)
  - Chip activo: fondo del color correspondiente al nivel
  - Error = rojo, Warn = amarillo, Info = azul, Debug = gris
- Campo de búsqueda: input con ícono de lupa (lucide search)
- Tabla:
  - Columna "Nivel": badge/pill con color
  - Columna "Fuente": texto con ícono (webhook=globe, llm=brain, sender=send, admin=shield)
  - Columna "Mensaje": truncado a 80 chars con tooltip en hover
  - Columna "Timestamp": relativo + absoluto en tooltip
- Al hacer clic en una fila: se expande mostrando el campo "context" como JSON formateado con fondo --bg-primary y monospace font

## Pantalla 4 — Configuración (config.html)
- Lista de key-value como cards individuales (no tabla)
- Cada card: 
  - Key en bold, value en input editable
  - Botón "Guardar" por card (ícono check)
  - Al guardar: feedback visual (borde verde momentáneo)
- Formulario "Agregar nueva configuración" al final
- Sección de credenciales Meta arriba con campos tipo password (enmascarados)

## Pantalla 5 — Plantillas (templates.html)
- Grid de cards (no tabla), 2-3 columnas
- Cada card:
  - Nombre de la plantilla en bold
  - Preview del body con variables {{1}} resaltadas en --accent
  - Badge de estado: "Aprobada" (verde), "Pendiente" (amarillo), "Rechazada" (rojo)
  - Idioma y categoría en pills grises
- Botón "Sincronizar con Meta" arriba: con ícono de refresh, animación de spin mientras carga
- Botón "+ Nueva plantilla" (secundario, outline)

## Pantalla 0 — Login (index.html)
- Centrado vertical y horizontal en la pantalla
- Card de login: --bg-secondary, border-radius 16px, max-width 400px
- Logo de Tech & Sells arriba con el gradiente
- Input de contraseña: estilo dark, ícono de candado
- Botón "Entrar": full width, gradiente --gradient-accent, border-radius 8px
- Animación sutil de shake si la contraseña es incorrecta
- Fondo con patrón sutil de grid dots o gradiente radial oscuro

## Animaciones y microinteracciones
- Todos los botones: transform scale(0.98) on :active
- Cards: box-shadow transition en hover
- Tablas: filas aparecen con stagger fadeIn (CSS animation-delay)
- Sidebar items: fondo transition 0.2s ease
- Badges: small pulse animation on new items (optional)
- Loading state: skeleton placeholders con shimmer animation antes de que cargue la data
- Toast notifications: para éxito/error de operaciones (esquina inferior derecha, auto-dismiss 3s)

## Tipografía
- Font: 'Inter' de Google Fonts (CDN)
- Headings: 600 weight
- Body: 400 weight  
- Monospace (para JSON, IDs): 'JetBrains Mono' o 'Fira Code' de Google Fonts
- Tamaños: h1=28px, h2=22px, h3=18px, body=14px, small=12px, micro=11px

## Assets
- No se necesitan imágenes — todo con íconos de Lucide y CSS
- Logo: solo texto "Tech & Sells" con gradiente CSS
- Favicon: emoji 🤖 via data URI o un SVG inline simple

## Orden de implementación
1. Primero: crear el layout general (sidebar + header + main) en un template base
2. Luego: custom.css completo con todas las variables y componentes base
3. Después: shared.js actualizado con los nuevos helpers de UI (toast, skeleton, etc.)
4. Pantalla por pantalla: login → conversations → conversation detail → logs → config → templates
5. Al final: animaciones y polish



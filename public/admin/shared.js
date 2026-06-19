const TZ = 'America/Mexico_City';

const ICONS = {
  activity: '<path d="M22 12h-4l-3 8L9 4l-3 8H2"/>',
  alertTriangle: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="3"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  brain: '<path d="M9.5 2A3.5 3.5 0 0 0 6 5.5v.3A3.5 3.5 0 0 0 4 9v1a3 3 0 0 0 .8 2 3.5 3.5 0 0 0 1.7 6.5H9"/><path d="M14.5 2A3.5 3.5 0 0 1 18 5.5v.3A3.5 3.5 0 0 1 20 9v1a3 3 0 0 1-.8 2 3.5 3.5 0 0 1-1.7 6.5H15"/><path d="M12 2v20"/><path d="M8 12h8"/>',
  bug: '<path d="m8 2 1.9 1.9"/><path d="M14.1 3.9 16 2"/><path d="M9 7.1V6a3 3 0 0 1 6 0v1.1"/><path d="M4 13h3"/><path d="M17 13h3"/><path d="M5.5 18 8 15.5"/><path d="m16 15.5 2.5 2.5"/><rect width="10" height="12" x="7" y="7" rx="4"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 0 20"/><path d="M12 2a15.3 15.3 0 0 0 0 20"/>',
  hash: '<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3 8 21"/><path d="m16 3-2 18"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4Z"/><path d="M17.5 6.5h.01"/>',
  keyRound: '<path d="M2 18v3h3l9.5-9.5"/><circle cx="16" cy="8" r="6"/><path d="m15 9 2 2 4-4"/>',
  layoutDashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  messageCircle: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
  messageSquare: '<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  pause: '<path d="M10 4H6v16h4Z"/><path d="M18 4h-4v16h4Z"/>',
  play: '<path d="m6 3 14 9-14 9Z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  refreshCw: '<path d="M21 12a9 9 0 0 0-15.4-6.4L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.4 6.4L21 16"/><path d="M16 16h5v5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  settings: '<path d="M12.2 2h-.4a2 2 0 0 0-2 1.7l-.1.8a2 2 0 0 1-1.1 1.5l-.8.3a2 2 0 0 0-1 2.6l.4.8a2 2 0 0 1 0 1.8l-.4.8a2 2 0 0 0 1 2.6l.8.3a2 2 0 0 1 1.1 1.5l.1.8a2 2 0 0 0 2 1.7h.4a2 2 0 0 0 2-1.7l.1-.8a2 2 0 0 1 1.1-1.5l.8-.3a2 2 0 0 0 1-2.6l-.4-.8a2 2 0 0 1 0-1.8l.4-.8a2 2 0 0 0-1-2.6l-.8-.3a2 2 0 0 1-1.1-1.5l-.1-.8a2 2 0 0 0-2-1.7Z"/><circle cx="12" cy="12" r="3"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V5l8-3 8 3Z"/>',
  sparkles: '<path d="m12 3-1.9 5.8L4 11l6.1 2.2L12 19l1.9-5.8L20 11l-6.1-2.2Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
  user: '<path d="M19 21a7 7 0 0 0-14 0"/><circle cx="12" cy="7" r="4"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  xCircle: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.8-1.6l9-10A1 1 0 0 1 14 3v7h6a1 1 0 0 1 .8 1.6l-9 10A1 1 0 0 1 10 21v-7Z"/>',
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin/dashboard.html', icon: 'layoutDashboard' },
  { id: 'conversations', label: 'Conversaciones', href: '/admin/conversations.html', icon: 'messageCircle' },
  { id: 'funnel', label: 'Embudo', href: '/admin/funnel.html', icon: 'activity' },
  { id: 'intelligence', label: 'Inteligencia', href: '/admin/intelligence.html', icon: 'brain' },
  { id: 'chatbot', label: 'Chatbot', href: '/admin/chatbot.html', icon: 'bot' },
  { id: 'sandbox', label: 'Sandbox', href: '/admin/sandbox.html', icon: 'sparkles' },
  { id: 'logs', label: 'Logs', href: '/admin/logs.html', icon: 'fileText' },
  { id: 'config', label: 'Configuracion', href: '/admin/config.html', icon: 'settings' },
  { id: 'templates', label: 'Plantillas', href: '/admin/templates.html', icon: 'messageSquare' },
];

export function formatDate(unixSeconds) {
  if (!unixSeconds) return '-';
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: TZ,
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(Number(unixSeconds) * 1000));
}

export function relativeTime(unixSeconds) {
  if (!unixSeconds) return 'Sin actividad';
  const diffMs = Number(unixSeconds) * 1000 - Date.now();
  const divisions = [
    ['year', 31536000000],
    ['month', 2592000000],
    ['week', 604800000],
    ['day', 86400000],
    ['hour', 3600000],
    ['minute', 60000],
    ['second', 1000],
  ];
  const formatter = new Intl.RelativeTimeFormat('es-MX', { numeric: 'auto' });
  const [unit, value] = divisions.find(([, amount]) => Math.abs(diffMs) >= amount) ?? ['second', 1000];
  return formatter.format(Math.round(diffMs / value), unit);
}

export async function fetchJson(url, options = {}) {
  const headers = { ...(options.headers ?? {}) };
  if (options.body) headers['Content-Type'] = 'application/json';
  const res = await fetch(url, {
    credentials: 'include',
    headers,
    ...options,
  });
  if (res.status === 401) {
    window.location.href = '/index.html';
    return null;
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? res.statusText);
  }
  return res.json();
}

export function renderTable(tbodyId, rows, colFns) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = rows.length
    ? rows.map((r, index) => `<tr style="animation-delay:${index * 24}ms">${colFns.map(fn => `<td>${fn(r)}</td>`).join('')}</tr>`).join('')
    : `<tr><td colspan="${colFns.length}"><div class="empty-state">Sin resultados</div></td></tr>`;
}

export function redirectIfLoggedOut() {
  fetchJson('/api/admin/config').catch(() => {});
}

export function showError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
}

export function hideMessage(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

export function escHtml(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

export function icon(name, className = '') {
  const path = ICONS[name] ?? ICONS.circle;
  const klass = className ? `icon ${className}` : 'icon';
  return `<svg class="${klass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function mountAdminShell(activePage) {
  const sidebar = document.querySelector('[data-sidebar]');
  if (sidebar) {
    sidebar.innerHTML = `
      <a class="brand-block" href="/admin/dashboard.html">
        <span class="brand-mark">${icon('bot')}</span>
        <span class="brand-copy">
          <span class="brand-name">Tech &amp; Sells</span>
          <span class="brand-subtitle">Admin console</span>
        </span>
      </a>
      <div class="side-divider"></div>
      <nav class="side-nav" aria-label="Principal">
        ${NAV_ITEMS.map(item => `
          <a class="nav-link ${item.id === activePage ? 'active' : ''}" href="${item.href}">
            ${icon(item.icon)}
            <span>${item.label}</span>
          </a>
        `).join('')}
      </nav>
      <div class="sidebar-footer">v1.0 &middot; Tech &amp; Sells</div>
    `;
  }

  document.querySelectorAll('[data-logout]').forEach(btn => {
    if (!btn.dataset.ready) {
      btn.dataset.ready = 'true';
      btn.innerHTML = `${icon('logOut')}<span>Cerrar sesion</span>`;
      btn.addEventListener('click', async event => {
        event.preventDefault();
        await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
        window.location.href = '/index.html';
      });
    }
  });
}

export function showToast(message, type = 'success') {
  let stack = document.querySelector('.toast-stack');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toast-stack';
    document.body.appendChild(stack);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const toastIcon = type === 'error' ? 'xCircle' : type === 'warning' ? 'alertTriangle' : 'check';
  toast.innerHTML = `${icon(toastIcon)}<span>${escHtml(message)}</span>`;
  stack.appendChild(toast);
  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    window.setTimeout(() => toast.remove(), 180);
  }, 3000);
}

export function setButtonBusy(button, busy, labelWhenBusy = 'Procesando') {
  if (!button) return;
  if (busy) {
    button.dataset.originalHtml = button.innerHTML;
    button.classList.add('is-busy');
    button.disabled = true;
    button.innerHTML = `${icon('refreshCw')}<span>${labelWhenBusy}</span>`;
    return;
  }
  button.classList.remove('is-busy');
  button.disabled = false;
  if (button.dataset.originalHtml) {
    button.innerHTML = button.dataset.originalHtml;
    delete button.dataset.originalHtml;
  }
}

export function initials(value) {
  const text = String(value || 'Usuario').trim();
  const parts = text.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function toneFor(value) {
  const text = String(value || 'usuario');
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash + text.charCodeAt(i) * (i + 1)) % 6;
  return hash;
}

export function avatarHtml(name, size = '') {
  const sizeClass = size === 'lg' ? ' avatar-lg' : '';
  return `<span class="avatar avatar-tone-${toneFor(name)}${sizeClass}">${escHtml(initials(name))}</span>`;
}

export function conversationName(row) {
  return row.display_name || row.phone || row.external_id || `Usuario ${row.id ?? ''}`;
}

export function statusBadge(status) {
  const labels = {
    open: 'Activa',
    handover: 'Espera',
    closed: 'Cerrada',
    error: 'Error',
  };
  const classes = {
    open: 'success',
    handover: 'warning',
    closed: 'muted',
    error: 'danger',
  };
  return `<span class="badge badge-${classes[status] ?? 'muted'}">${labels[status] ?? escHtml(status || 'Sin estado')}</span>`;
}

export function botBadge(enabled) {
  return enabled
    ? `<span class="badge badge-accent">${icon('bot')}Activo</span>`
    : `<span class="badge badge-muted">${icon('pause')}Pausado</span>`;
}

export function channelPill(channel) {
  const isInstagram = channel === 'instagram';
  const label = isInstagram ? 'Instagram' : 'WhatsApp';
  const iconName = isInstagram ? 'instagram' : 'messageCircle';
  const klass = isInstagram ? 'channel-ig' : 'channel-wa';
  return `<span class="channel-pill ${klass}">${icon(iconName)}${label}</span>`;
}

export function levelBadge(level) {
  const map = {
    debug: ['bug', 'muted'],
    info: ['info', 'info'],
    warn: ['alertTriangle', 'warning'],
    error: ['xCircle', 'danger'],
  };
  const [iconName, klass] = map[level] ?? ['circle', 'muted'];
  return `<span class="level-badge badge-${klass}">${icon(iconName)}${escHtml(String(level || 'log').toUpperCase())}</span>`;
}

export function sourcePill(source) {
  const key = String(source || '').toLowerCase();
  const iconName = key.includes('webhook') ? 'globe'
    : key.includes('llm') ? 'brain'
      : key.includes('sender') || key.includes('whatsapp') ? 'send'
        : key.includes('admin') ? 'shield'
          : 'activity';
  return `<span class="source-pill badge-muted">${icon(iconName)}${escHtml(source || 'sistema')}</span>`;
}

export function templateStatusBadge(status) {
  const normalized = String(status || '').toUpperCase();
  const labels = {
    APPROVED: 'Aprobada',
    PENDING: 'Pendiente',
    REJECTED: 'Rechazada',
  };
  const classes = {
    APPROVED: 'success',
    PENDING: 'warning',
    REJECTED: 'danger',
  };
  return `<span class="badge badge-${classes[normalized] ?? 'muted'}">${labels[normalized] ?? escHtml(status || 'Sin estado')}</span>`;
}

export function highlightVariables(text) {
  return escHtml(text || 'Sin contenido').replace(/(\{\{[0-9]+\}\})/g, '<span class="template-variable">$1</span>');
}

export function formatJson(value) {
  if (!value) return 'Sin contexto';
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return String(value);
  }
}

export function formatMs(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return '-';
  if (number < 1000) return `${Math.round(number)} ms`;
  return `${(number / 1000).toFixed(1)} s`;
}

export function formatCurrencyMXN(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function leadIntelligence(conversation = {}, messages = []) {
  const text = normalizeText(messages.map(message => message.body).join(' '));
  const channelBoost = conversation.channel ? 8 : 0;
  const signals = [
    {
      id: 'product',
      label: 'Interes de producto',
      active: /retiro|patrimonio|ahorro|plan|pension|ley 73|cotiz/.test(text),
      weight: 22,
    },
    {
      id: 'income',
      label: 'Ingreso o sueldo',
      active: /12\s?000|12000|ingreso|sueldo|salario|nomina|mensual/.test(text),
      weight: 18,
    },
    {
      id: 'age',
      label: 'Edad objetivo',
      active: /edad|anos|\b2[5-9]\b|\b3[0-9]\b|\b4[0-9]\b|\b5[0-5]\b/.test(text),
      weight: 16,
    },
    {
      id: 'budget',
      label: 'Aportacion estimada',
      active: /3500|3,500|aportacion|ticket|presupuesto|cuota|mensualidad/.test(text),
      weight: 14,
    },
    {
      id: 'schedule',
      label: 'Intencion de agenda',
      active: /agenda|cita|asesor|llamada|sesion|reunion|whatsapp/.test(text),
      weight: 22,
    },
    {
      id: 'ley73',
      label: 'Posible Ley 73',
      active: /ley 73|julio de 1997|1997|cotizo|imss|pension/.test(text),
      weight: 18,
    },
  ];

  const score = Math.min(100, channelBoost + signals.reduce((sum, signal) => sum + (signal.active ? signal.weight : 0), 0));
  const segment = signals.find(signal => signal.id === 'ley73')?.active
    ? 'Estrategia pension Ley 73'
    : signals.find(signal => signal.id === 'product')?.active
      ? 'Plan de retiro patrimonial'
      : 'Lead en descubrimiento';

  const missing = signals.filter(signal => !signal.active);
  let nextAction = 'Abrir con una pregunta de diagnostico para identificar edad, ingreso y objetivo financiero.';
  if (signals.find(signal => signal.id === 'schedule')?.active) {
    nextAction = 'Derivar a un asesor y enviar material previo antes de la sesion.';
  } else if (signals.find(signal => signal.id === 'product')?.active && signals.find(signal => signal.id === 'income')?.active && signals.find(signal => signal.id === 'age')?.active) {
    nextAction = 'Generar cotizacion preliminar y cerrar con pregunta de agenda.';
  } else if (missing.find(signal => signal.id === 'income')) {
    nextAction = 'Preguntar ingreso mensual para filtrar si supera el umbral de $12,000.';
  } else if (missing.find(signal => signal.id === 'age')) {
    nextAction = 'Preguntar edad para validar si esta dentro del rango ideal de 25 a 40.';
  }

  const color = score >= 72 ? '#22c55e' : score >= 45 ? '#f59e0b' : '#6366f1';
  const label = score >= 72 ? 'Alta prioridad' : score >= 45 ? 'Nutrir' : 'Explorar';

  return { score, label, color, segment, signals, nextAction };
}

export const PPR_EXAMPLES = [
  { monthly: 3000, annual: 36000, accumulated: 900000, projected: 3694948, net: 3298180, bonus: 23400 },
  { monthly: 4000, annual: 48000, accumulated: 1200000, projected: 4969637, net: 4432356, bonus: 31200 },
  { monthly: 6000, annual: 72000, accumulated: 1800000, projected: 7537245, net: 6718933, bonus: 54000 },
];

export function estimatePprProjection(monthly = 3500, options = {}) {
  const contribution = Math.max(1000, Number(monthly || 0));
  const startAge = Number(options.startAge || options.age || 23);
  const years = Number(options.years || (options.toAge65 ? Math.max(1, 65 - startAge) : 25));
  const annualRate = Number(options.annualRate || 0.12);
  const isrRate = Number(options.isrRate ?? 0.3);
  const deductible = Boolean(options.deductible);
  const inflationIncrease = Boolean(options.inflationIncrease);
  const inflationRate = Number(options.inflationRate || 0.04);
  const portfolio = options.portfolio || (contribution >= 6000 ? 'Dinamico' : 'Moderado');
  const annualContribution = contribution * 12;
  const accumulated = Math.round(Array.from({ length: years }).reduce((sum, _, index) => (
    sum + annualContribution * (inflationIncrease ? Math.pow(1 + inflationRate, index) : 1)
  ), 0));
  const nearest = PPR_EXAMPLES.reduce((best, item) => (
    Math.abs(item.monthly - contribution) < Math.abs(best.monthly - contribution) ? item : best
  ), PPR_EXAMPLES[0]);
  const scale = contribution / nearest.monthly;
  const horizonFactor = years === 25 ? 1 : Math.pow(1 + annualRate, years - 25);
  const projected = Math.round(nearest.projected * scale * horizonFactor);
  const netRatio = nearest.net / nearest.projected;
  const bonusRatio = nearest.bonus / nearest.accumulated;
  const annualTaxBenefit = deductible ? Math.round(annualContribution * isrRate) : 0;
  const taxBenefitAccumulated = deductible
    ? Math.round(Array.from({ length: years }).reduce((sum, _, index) => sum + annualTaxBenefit * Math.pow(1 + annualRate, Math.max(0, years - index - 1)), 0))
    : 0;
  return {
    monthly: contribution,
    annual: annualContribution,
    years,
    startAge,
    endAge: startAge + years,
    annualRate,
    isrRate,
    deductible,
    inflationIncrease,
    portfolio,
    accumulated: Math.round(accumulated),
    projected,
    net: Math.round(projected * netRatio),
    bonus: Math.round(accumulated * bonusRatio),
    taxBenefitAccumulated,
  };
}

export function pprOptionsFromProfile(profile = {}) {
  const capacity = Number(profile.monthlyCapacity || profile.monthly || 3500);
  const base = capacity > 0 ? capacity : 3500;
  const options = base <= 4500
    ? [3000, 4000, 6000]
    : [0.75, 1, 1.35]
      .map(multiplier => Math.round((base * multiplier) / 500) * 500)
      .map(value => Math.max(1500, value));
  return [...new Set(options)].map(monthly => estimatePprProjection(monthly, {
    years: Number(profile.years || 25),
    startAge: Number(profile.age || 23),
    annualRate: Number(profile.annualRate || 0.12),
    isrRate: Number(profile.isrRate ?? 0.3),
    deductible: Boolean(profile.deductible),
    toAge65: Boolean(profile.toAge65),
    inflationIncrease: Boolean(profile.inflationIncrease),
    portfolio: profile.risk === 'dinamico' ? 'Dinamico' : profile.risk === 'conservador' ? 'Conservador' : 'Moderado',
  }));
}

export function extractPprProfileFromText(textValue = '') {
  const text = normalizeText(textValue);
  const ageMatch = text.match(/\b(2[0-9]|3[0-9]|4[0-9]|5[0-5])\b/);
  const moneyMatches = [...text.matchAll(/\$?\s?([0-9]{1,3}(?:[,.\s][0-9]{3})+|[0-9]{4,6})/g)]
    .map(match => Number(match[1].replace(/[,.\s]/g, '')))
    .filter(Boolean);
  const milMatches = [...text.matchAll(/\b([0-9]{1,3})\s*(?:mil|k)\b/g)]
    .map(match => Number(match[1]) * 1000)
    .filter(Boolean);
  const allMoney = [...moneyMatches, ...milMatches];
  const income = allMoney.find(value => value >= 12000) || 0;
  const monthlyCapacity = allMoney.find(value => value >= 1500 && value <= 10000) || 0;
  const objective = /retiro|patrimonio|ahorro|ppr|plan/.test(text) ? 'retiro patrimonial' : 'diagnostico';
  const risk = /conservador|seguro|riesgo bajo/.test(text) ? 'conservador'
    : /dinamico|arriesg|riesgo alto|crecer/.test(text) ? 'dinamico'
      : 'moderado';
  return {
    age: ageMatch ? Number(ageMatch[1]) : 0,
    income,
    monthlyCapacity,
    objective,
    risk,
    years: 25,
  };
}

export function pprDisclaimer() {
  return 'Proyeccion ilustrativa basada en ejemplos OptiMaxx Plus a 25 anos con tasa anual proyectada de referencia del 12% antes de cargos. No constituye contrato ni garantia de rendimiento.';
}

export function pprAnnualRows(quote) {
  const rows = [];
  let accumulated = 0;
  const startFundRatio = quote.projected / Math.max(1, quote.accumulated);
  for (let year = 1; year <= quote.years; year += 1) {
    const annual = Math.round(quote.annual * (quote.inflationIncrease ? Math.pow(1.04, year - 1) : 1));
    accumulated += annual;
    const progress = year / quote.years;
    const growthCurve = Math.pow(progress, 1.55);
    const fund = Math.round((quote.projected * growthCurve) + (annual * startFundRatio * 0.2));
    const available = year === quote.years ? quote.projected : Math.max(0, Math.round(fund * 0.78 - quote.bonus * (1 - progress)));
    const net = year === quote.years ? quote.net : Math.max(0, Math.round(available * (quote.net / quote.projected)));
    const taxBenefit = quote.deductible
      ? Math.round((quote.annual * quote.isrRate) * ((Math.pow(1 + quote.annualRate, year) - 1) / quote.annualRate))
      : 0;
    rows.push({
      year,
      age: quote.startAge + year,
      annual,
      accumulated: Math.round(accumulated),
      fund,
      available,
      net,
      taxBenefit,
    });
  }
  return rows;
}

export function pprQuotePayload(profile = {}) {
  const cleanProfile = {
    fullName: profile.fullName || profile.name || 'Nombre Completo',
    age: Number(profile.age || 23),
    income: Number(profile.income || 0),
    isrRate: Number(profile.isrRate ?? 0.3),
    risk: profile.risk || 'moderado',
    monthlyCapacity: Number(profile.monthlyCapacity || 3500),
    annualRate: Number(profile.annualRate || 0.12),
    inflationIncrease: Boolean(profile.inflationIncrease),
  };
  const quote25 = estimatePprProjection(cleanProfile.monthlyCapacity, {
    startAge: cleanProfile.age,
    years: 25,
    annualRate: cleanProfile.annualRate,
    isrRate: cleanProfile.isrRate,
    deductible: false,
    inflationIncrease: cleanProfile.inflationIncrease,
    portfolio: cleanProfile.risk === 'dinamico' ? 'Dinamico' : cleanProfile.risk === 'conservador' ? 'Conservador' : 'Moderado',
  });
  const quote65 = estimatePprProjection(cleanProfile.monthlyCapacity, {
    startAge: cleanProfile.age,
    toAge65: true,
    annualRate: cleanProfile.annualRate,
    isrRate: cleanProfile.isrRate,
    deductible: true,
    inflationIncrease: cleanProfile.inflationIncrease,
    portfolio: cleanProfile.risk === 'dinamico' ? 'Dinamico' : cleanProfile.risk === 'conservador' ? 'Conservador' : 'Moderado',
  });
  return {
    profile: cleanProfile,
    generatedAt: new Date().toISOString(),
    quotes: [
      { id: 'ppr-25', title: 'PPR 25 anos', subtitle: 'Plazo comprometido fijo', ...quote25 },
      { id: 'ppr-65', title: 'PPR hasta 65', subtitle: 'Escenario con beneficio fiscal ilustrativo', ...quote65 },
    ],
  };
}

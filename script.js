/**
 * MVP - Assessoria Imobiliária CP
 * --------------------------------
 * - Carrega os imóveis de data/imoveis.json
 * - Renderiza os cards
 * - Filtra por tipo, bairro, faixa de preço e status
 * - Formulário de contato abre o WhatsApp com a mensagem pronta
 *
 * Para atualizar os imóveis, edite apenas: data/imoveis.json
 */

const WHATSAPP_NUMBER = '5543999820785'; // DDI+DDD+número (só dígitos)
const DATA_URL = 'data/imoveis.json';

let allProperties = [];

/* ---------- Utilitários ---------- */
function formatPrice(value) {
  const num = Number(value);
  if (!num || num <= 0) return 'Consulte o valor';
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function whatsappLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buildPropertyMessage(property) {
  const price = formatPrice(property.preco);
  const location = [property.bairro, property.cidade].filter(Boolean).join(' - ');
  return `Olá! Tenho interesse no imóvel "${property.titulo}" (${property.tipo}, ${location}, ${price}). Poderia me passar mais informações?`;
}

/* ---------- Renderização ---------- */
function featureItem(iconSvg, label) {
  return `<span class="feature">${iconSvg}<span>${label}</span></span>`;
}

const icons = {
  bed: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><path d="M3 11V7a2 2 0 0 1 2-2h5v6"/><path d="M21 18v2M3 18v2"/></svg>',
  bath: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12h16v2a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-2z"/><path d="M7 12V7a2 2 0 0 1 4 0v1"/><path d="M9 20v1M15 20v1"/></svg>',
  car: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 17h14v-4l-1.5-4.5A2 2 0 0 0 15.6 7H8.4a2 2 0 0 0-1.9 1.5L5 13v4z"/><path d="M7.5 17a1.5 1.5 0 1 0 0 .01M16.5 17a1.5 1.5 0 1 0 0 .01M5 13h14"/></svg>',
  area: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.7"/></svg>'
};

function renderFeatures(p) {
  const items = [];
  if (Number(p.quartos) > 0) items.push(featureItem(icons.bed, `${p.quartos} quarto${p.quartos > 1 ? 's' : ''}`));
  if (Number(p.banheiros) > 0) items.push(featureItem(icons.bath, `${p.banheiros} banheiro${p.banheiros > 1 ? 's' : ''}`));
  if (Number(p.vagas) > 0) items.push(featureItem(icons.car, `${p.vagas} vaga${p.vagas > 1 ? 's' : ''}`));
  if (Number(p.area) > 0) items.push(featureItem(icons.area, `${p.area} m²`));
  // Mantém altura consistente do card mesmo sem infos
  if (items.length === 0) return '<div class="card-features"><span class="feature">Consulte detalhes</span></div>';
  return `<div class="card-features">${items.join('')}</div>`;
}

function renderCard(property) {
  const price = formatPrice(property.preco);
  const priceClass = Number(property.preco) > 0 ? 'card-price' : 'card-price is-muted';
  const location = [property.bairro, property.cidade].filter(Boolean).join(', ');
  const status = property.status === 'vendido' ? 'vendido' : 'disponivel';
  const statusLabel = status === 'vendido' ? 'Vendido' : 'Disponível';
  const statusClass = status === 'vendido' ? 'badge badge-status-vendido' : 'badge badge-status-disponivel';
  const message = buildPropertyMessage(property);
  const wa = whatsappLink(message);
  const img = escapeHtml(property.imagem || '');
  const title = escapeHtml(property.titulo || 'Imóvel');
  const type = escapeHtml(property.tipo || 'Imóvel');

  const actionHtml = status === 'vendido'
    ? `<span class="btn btn-disabled btn-block" aria-disabled="true">Imóvel vendido</span>`
    : `<a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener noreferrer">Tenho interesse</a>`;

  return `
    <article class="property-card ${status === 'vendido' ? 'is-sold' : ''}" data-id="${escapeHtml(property.id || '')}">
      <div class="card-media">
        <img src="${img}" alt="${title} - ${escapeHtml(location)}" loading="lazy" width="900" height="700">
        <div class="card-badges">
          <span class="badge badge-type">${type}</span>
          <span class="${statusClass}">${statusLabel}</span>
        </div>
      </div>
      <div class="card-body">
        <p class="${priceClass}">${price}</p>
        <h3 class="card-title">${title}</h3>
        <p class="card-location">${icons.pin}<span>${escapeHtml(location)}</span></p>
        ${renderFeatures(property)}
      </div>
      <div class="card-actions">
        ${actionHtml}
      </div>
    </article>
  `;
}

function renderProperties(list) {
  const grid = document.getElementById('propertyGrid');
  const empty = document.getElementById('emptyState');
  const count = document.getElementById('resultCount');
  if (!grid) return;

  grid.innerHTML = list.map(renderCard).join('');

  const n = list.length;
  if (count) count.textContent = `${n} ${n === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}`;
  if (empty) empty.hidden = n !== 0;
}

/* ---------- Filtros ---------- */
function getFilters() {
  return {
    tipo: document.getElementById('filterTipo')?.value || '',
    bairro: document.getElementById('filterBairro')?.value || '',
    preco: document.getElementById('filterPreco')?.value || '',
    status: document.getElementById('filterStatus')?.value ?? 'disponivel'
  };
}

function applyFilters() {
  const { tipo, bairro, preco, status } = getFilters();

  let min = 0;
  let max = Infinity;
  if (preco) {
    const [a, b] = preco.split('-').map(Number);
    min = a || 0;
    max = b || Infinity;
  }

  const filtered = allProperties.filter((p) => {
    if (tipo && p.tipo !== tipo) return false;
    if (bairro && p.bairro !== bairro) return false;
    if (status && p.status !== status) return false;
    if (preco) {
      const price = Number(p.preco) || 0;
      // Imóveis sem preço (consulte) só aparecem quando não há filtro de preço
      if (price < min || price > max) return false;
    }
    return true;
  });

  renderProperties(filtered);
}

function populateBairroFilter(properties) {
  const select = document.getElementById('filterBairro');
  if (!select) return;

  const bairros = [...new Set(properties.map((p) => p.bairro).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));

  // Mantém a primeira opção ("Todos os bairros")
  select.innerHTML = '<option value="">Todos os bairros</option>' +
    bairros.map((b) => `<option value="${escapeHtml(b)}">${escapeHtml(b)}</option>`).join('');
}

function setupFilters() {
  ['filterTipo', 'filterBairro', 'filterPreco', 'filterStatus'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', applyFilters);
  });

  const clearBtn = document.getElementById('clearFilters');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      const tipo = document.getElementById('filterTipo');
      const bairro = document.getElementById('filterBairro');
      const preco = document.getElementById('filterPreco');
      const status = document.getElementById('filterStatus');
      if (tipo) tipo.value = '';
      if (bairro) bairro.value = '';
      if (preco) preco.value = '';
      if (status) status.value = 'disponivel';
      applyFilters();
    });
  }

  const emptyClear = document.getElementById('emptyClear');
  if (emptyClear) {
    emptyClear.addEventListener('click', () => {
      document.getElementById('clearFilters')?.click();
    });
  }
}

/* ---------- Formulário -> WhatsApp ---------- */
function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = document.getElementById('nome')?.value.trim() || '';
    const telefone = document.getElementById('telefone')?.value.trim() || '';
    const interesse = document.getElementById('interesse')?.value || '';
    const mensagem = document.getElementById('mensagem')?.value.trim() || '';

    const parts = [
      'Olá! Vim pelo site e gostaria de atendimento.',
      nome ? `Nome: ${nome}` : '',
      telefone ? `Telefone: ${telefone}` : '',
      interesse ? `Interesse: ${interesse}` : '',
      mensagem ? `Mensagem: ${mensagem}` : ''
    ].filter(Boolean);

    const text = parts.join('\n');
    window.open(whatsappLink(text), '_blank', 'noopener');
  });

  // Botões/links que preenchem o interesse (data-interest)
  document.querySelectorAll('[data-interest]').forEach((el) => {
    el.addEventListener('click', () => {
      const value = el.getAttribute('data-interest');
      const select = document.getElementById('interesse');
      if (select && value) {
        // Seleciona a opção que combina; se não existir, cria
        let option = Array.from(select.options).find((o) => o.value === value || o.textContent === value);
        if (!option) {
          option = document.createElement('option');
          option.value = value;
          option.textContent = value;
          select.appendChild(option);
        }
        select.value = option.value;
      }
    });
  });
}

/* ---------- Menu mobile ---------- */
function setupMenu() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  };

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });

  // Fecha ao clicar em um link
  nav.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      if (window.innerWidth <= 900) close();
    });
  });

  // Fecha ao redimensionar para desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 900) close();
    }, 100);
  });
}

/* ---------- Footer year ---------- */
function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

/* ---------- Carregar dados ---------- */
async function loadProperties() {
  const grid = document.getElementById('propertyGrid');
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error('JSON inválido: esperado um array');
    allProperties = data;
  } catch (err) {
    console.error('Erro ao carregar imóveis:', err);
    if (grid) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <strong>Não foi possível carregar os imóveis.</strong>
          <p style="margin-top:8px; color:#5f6f7f; font-size:0.92rem;">
            Se você abriu o arquivo direto (file://), use um servidor local para carregar o JSON.<br>
            Ex.: <code>python3 -m http.server 8000</code> e abra <code>http://localhost:8000</code>.
          </p>
        </div>`;
    }
    return;
  }

  populateBairroFilter(allProperties);
  applyFilters();
}

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  setYear();
  setupMenu();
  setupFilters();
  setupContactForm();
  loadProperties();
});

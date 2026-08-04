/* Healthcare Integration Documentation Portal — App Logic */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  renderProjects();
  renderApiModules();
  renderHL7();
  renderMappings();
  renderWorkflows();
  renderSequences();
  renderErrors();
  renderChangelog();
  renderWork();
  initPostman();
  initSearch();
  initTheme();
  hljs.highlightAll();
});

/* ---------- Navigation ---------- */
function initNavigation() {
  const items = document.querySelectorAll('.sidebar-nav .nav-item');
  const sections = document.querySelectorAll('.section');
  const breadcrumb = document.getElementById('breadcrumb');

  items.forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault();
      const sectionId = item.dataset.section;
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      sections.forEach(s => s.classList.remove('active'));
      const target = document.getElementById(sectionId);
      if (target) target.classList.add('active');
      const name = item.querySelector('a').textContent.trim();
      breadcrumb.innerHTML = `<li class="breadcrumb-item"><a href="#dashboard">Home</a></li><li class="breadcrumb-item active">${name}</li>`;
      // close sidebar on mobile
      document.getElementById('sidebar').classList.remove('open');
      window.scrollTo(0, 0);
    });
  });

  document.getElementById('btnOpenSidebar')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.add('open');
  });
  document.getElementById('btnCloseSidebar')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
  });
}

/* ---------- Projects ---------- */
function renderProjects() {
  const container = document.getElementById('projectCards');
  container.innerHTML = PROJECTS.map(p => `
    <div class="col-lg-4 col-md-6">
      <div class="card glass project-card h-100">
        <div class="card-body">
          <div class="d-flex align-items-center gap-2 mb-3">
            <i class="fas ${p.icon} fa-2x text-${p.color}"></i>
            <div>
              <h5 class="mb-0" style="font-size:1rem">${p.title}</h5>
              <small class="text-muted">v${p.version} · ${p.date}</small>
            </div>
          </div>
          <p class="text-muted" style="font-size:0.88rem">${p.description}</p>
          <div class="mb-2">
            ${p.tech.map(t => `<span class="badge bg-secondary me-1 mb-1">${t}</span>`).join('')}
          </div>
          <div class="project-meta">
            <span class="badge bg-success">${p.status}</span>
            <span class="badge bg-primary">${p.endpoints} Endpoints</span>
            ${p.messages.length ? `<span class="badge bg-info">${p.messages.length} HL7</span>` : ''}
            <span class="badge bg-warning">${p.mappings.length} Mappings</span>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------- API Modules ---------- */
function renderApiModules() {
  const list = document.getElementById('apiModuleList');
  list.innerHTML = Object.entries(API_MODULES).map(([key, mod]) => `
    <a class="list-group-item list-group-item-action" data-module="${key}">
      <i class="fas ${mod.icon} me-2"></i>${mod.name}
      <span class="badge bg-secondary float-end">${mod.apis.length}</span>
    </a>
  `).join('');

  list.querySelectorAll('.list-group-item').forEach(el => {
    el.addEventListener('click', () => {
      list.querySelectorAll('.list-group-item').forEach(x => x.classList.remove('active'));
      el.classList.add('active');
      renderApiDetail(el.dataset.module);
    });
  });
}

function renderApiDetail(moduleKey) {
  const mod = API_MODULES[moduleKey];
  const container = document.getElementById('apiDetailContainer');
  container.innerHTML = `
    <h4 class="mb-3"><i class="fas ${mod.icon}"></i> ${mod.name}</h4>
    ${mod.apis.map((api, idx) => `
      <div class="card glass endpoint-card ${api.method.toLowerCase()} mb-3">
        <div class="card-body">
          <div class="d-flex align-items-center gap-2 mb-2 flex-wrap">
            <span class="method-badge ${api.method}">${api.method}</span>
            <code class="text-break">${api.path}</code>
          </div>
          <p class="text-muted mb-2" style="font-size:0.88rem">${api.desc}</p>
          <p class="mb-1"><small><strong>URL:</strong> <code>${api.url}</code></small></p>
          <p class="mb-1"><small><strong>Auth:</strong> ${api.auth || '—'}</small></p>
          <p class="mb-1"><small><strong>Source:</strong> ${api.source}</small></p>
          ${api.query ? `<p class="mb-1"><small><strong>Query:</strong> ${api.query.join(', ')}</small></p>` : ''}
          ${api.businessRules ? `
            <div class="mt-2">
              <strong style="font-size:0.85rem">Business Rules:</strong>
              <ul class="mb-0" style="font-size:0.82rem">${api.businessRules.map(r => `<li>${r}</li>`).join('')}</ul>
            </div>` : ''}
          <div class="mt-3">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="toggleApiSection('${moduleKey}-${idx}-req')">Request</button>
            <button class="btn btn-sm btn-outline-success me-1" onclick="toggleApiSection('${moduleKey}-${idx}-res')">Response</button>
            ${api.errorCodes ? `<button class="btn btn-sm btn-outline-danger" onclick="toggleApiSection('${moduleKey}-${idx}-err')">Errors</button>` : ''}
          </div>
          <div id="${moduleKey}-${idx}-req" class="mt-2" style="display:none">
            <pre class="code-block"><code class="language-json">${JSON.stringify(api.body || api.bodyForm || api.headers || {}, null, 2)}</code></pre>
          </div>
          <div id="${moduleKey}-${idx}-res" class="mt-2" style="display:none">
            <pre class="code-block"><code class="language-json">${JSON.stringify(api.response || {}, null, 2)}</code></pre>
          </div>
          ${api.errorCodes ? `
          <div id="${moduleKey}-${idx}-err" class="mt-2" style="display:none">
            <table class="table table-dark table-sm"><thead><tr><th>Code</th><th>Message</th></tr></thead>
            <tbody>${api.errorCodes.map(e => `<tr><td><code>${e.code}</code></td><td>${e.msg}</td></tr>`).join('')}</tbody></table>
          </div>` : ''}
        </div>
      </div>
    `).join('')}
  `;
  setTimeout(() => hljs.highlightAll(), 50);
}

window.toggleApiSection = function(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = el.style.display === 'none' ? 'block' : 'none';
};

/* ---------- HL7 ---------- */
function renderHL7() {
  const tabs = document.getElementById('hl7Tabs');
  const content = document.getElementById('hl7TabContent');
  const keys = Object.keys(HL7_MESSAGES);

  tabs.innerHTML = keys.map((k, i) => `
    <li class="nav-item">
      <button class="nav-link ${i === 0 ? 'active' : ''}" data-bs-toggle="tab" data-bs-target="#hl7-${i}">${k}</button>
    </li>
  `).join('');

  content.innerHTML = keys.map((k, i) => {
    const msg = HL7_MESSAGES[k];
    return `
      <div class="tab-pane fade ${i === 0 ? 'show active' : ''}" id="hl7-${i}">
        <h5>${msg.title}</h5>
        <p class="text-muted"><small>Version: ${msg.version} · Source: ${msg.source}</small></p>
        <h6>Sample Message</h6>
        <pre class="hl7-viewer"><code class="language-plaintext">${escapeHtml(msg.sample)}</code></pre>
        <h6 class="mt-3">Segments & Fields</h6>
        ${msg.segments.map(seg => `
          <div class="mb-3">
            <strong class="text-info">${seg.name}</strong>
            <table class="table table-dark table-sm mt-1">
              <thead><tr><th>Field</th><th>Name</th><th>Req</th><th>Note</th></tr></thead>
              <tbody>
                ${seg.fields.map(f => `
                  <tr>
                    <td><code>${f.id}</code></td>
                    <td>${f.name}</td>
                    <td>${f.req ? '<span class="badge bg-danger">X</span>' : ''}</td>
                    <td style="font-size:0.8rem">${f.note || ''}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `).join('')}
      </div>
    `;
  }).join('');
}

/* ---------- Mappings ---------- */
function renderMappings() {
  const tabs = document.getElementById('mappingTabs');
  const content = document.getElementById('mappingTabContent');
  const keys = Object.keys(MAPPINGS);

  tabs.innerHTML = keys.map((k, i) => `
    <li class="nav-item">
      <button class="nav-link ${i === 0 ? 'active' : ''}" data-bs-toggle="tab" data-bs-target="#map-${i}">${MAPPINGS[k].title}</button>
    </li>
  `).join('');

  content.innerHTML = keys.map((k, i) => {
    const m = MAPPINGS[k];
    return `
      <div class="tab-pane fade ${i === 0 ? 'show active' : ''}" id="map-${i}">
        <div class="table-responsive">
          <table class="table table-dark table-hover table-sm">
            <thead><tr>${m.headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
            <tbody>
              ${m.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');
}

/* ---------- Workflows ---------- */
function renderWorkflows() {
  const container = document.getElementById('workflowContainer');
  container.innerHTML = WORKFLOWS.map(wf => `
    <div class="card glass mb-4">
      <div class="card-header"><h5>${wf.title}</h5></div>
      <div class="card-body">
        ${wf.steps.map((s, i) => `
          <div class="workflow-box">
            <div class="workflow-step">
              <span class="step-num">${i + 1}</span>
              <span>${s}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

/* ---------- Sequence (simplified visual) ---------- */
function renderSequences() {
  const container = document.getElementById('sequenceContainer');
  const sequences = [
    {
      title: 'LIS — GET chỉ định & trả kết quả',
      actors: ['KTV / LIS', 'HIS API', 'HIS DB'],
      steps: [
        { from: 0, to: 1, msg: 'GET /lis/chi-dinh?maHoSo=...&thoiGianThucHien=...' },
        { from: 1, to: 2, msg: 'Query chỉ định thỏa điều kiện' },
        { from: 2, to: 1, msg: 'OML^O21 data' },
        { from: 1, to: 0, msg: 'Response {code:0, data:[HL7]}' },
        { from: 0, to: 1, msg: 'POST /lis/trang-thai (ORC-1=OE)' },
        { from: 0, to: 1, msg: 'POST /lis/ket-qua (ORU^R01)' },
        { from: 0, to: 1, msg: 'POST /nb-ho-so/lis (PDF)' }
      ]
    },
    {
      title: 'PACS — GET chỉ định & trả KQ',
      actors: ['KTV / RIS', 'HIS API', 'PACS'],
      steps: [
        { from: 0, to: 1, msg: 'GET /pacs/vr/chi-dinh?soPhieu=...' },
        { from: 1, to: 0, msg: 'OMI^O23 (Hl7Data)' },
        { from: 0, to: 2, msg: 'Điều phối Modality → Chụp' },
        { from: 0, to: 1, msg: 'POST /pacs/vr/ket-qua (ORU^R01)' },
        { from: 1, to: 0, msg: 'ACK^O23 (MSA|CA)' },
        { from: 0, to: 1, msg: 'POST /pacs/vr/ket-qua-pdf' }
      ]
    },
    {
      title: 'Blood Bank — Phát máu',
      actors: ['NHM', 'HIS API'],
      steps: [
        { from: 0, to: 1, msg: 'GET chỉ định dự trù' },
        { from: 0, to: 1, msg: 'POST /tu-mau/thuc-hien (cấp code)' },
        { from: 0, to: 1, msg: 'POST /tu-mau/nb-dv-xet-nghiem' },
        { from: 0, to: 1, msg: 'PUT /tu-mau/ket-qua-che-pham-mau' },
        { from: 0, to: 1, msg: 'POST /tu-mau/phat' },
        { from: 0, to: 1, msg: 'POST /nb-ho-so/truyen-mau (PDF)' }
      ]
    }
  ];

  container.innerHTML = sequences.map(seq => `
    <div class="card glass mb-4">
      <div class="card-header"><h5>${seq.title}</h5></div>
      <div class="card-body">
        <div class="row mb-3">
          ${seq.actors.map(a => `<div class="col"><div class="seq-actor">${a}</div></div>`).join('')}
        </div>
        ${seq.steps.map(s => `
          <div class="seq-arrow">
            <span style="min-width:100px;font-size:0.75rem">${seq.actors[s.from]}</span>
            <div class="arrow-line"></div>
            <code style="font-size:0.78rem;flex:2">${s.msg}</code>
            <span style="min-width:80px;font-size:0.75rem;text-align:right">${seq.actors[s.to]}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

/* ---------- Errors ---------- */
function renderErrors() {
  const container = document.getElementById('errorCards');
  const typeColor = { success: 'success', auth: 'warning', business: 'danger', hl7: 'info', http: 'secondary', validation: 'warning' };
  container.innerHTML = ERRORS.map(e => `
    <div class="col-md-4 col-sm-6">
      <div class="card glass h-100">
        <div class="card-body">
          <div class="error-code">${e.code}</div>
          <h6 class="mt-1">${e.title}</h6>
          <p class="text-muted mb-2" style="font-size:0.85rem">${e.desc}</p>
          <span class="badge bg-${typeColor[e.type] || 'secondary'}">${e.type}</span>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------- Changelog ---------- */
function renderChangelog() {
  const container = document.getElementById('changelogTimeline');
  container.innerHTML = CHANGELOG.map(c => `
    <div class="timeline-item">
      <div class="timeline-date">${c.date}</div>
      <div class="timeline-title">${c.version}</div>
      <p class="text-muted mb-0" style="font-size:0.88rem">${c.changes}</p>
    </div>
  `).join('');
}

/* ---------- Work ---------- */
function renderWork() {
  const container = document.getElementById('workCards');
  container.innerHTML = WORK_ITEMS.map(w => `
    <div class="col-md-6 col-lg-4">
      <div class="card glass h-100">
        <div class="card-body">
          <i class="fas ${w.icon} fa-2x text-primary mb-3"></i>
          <h6>${w.title}</h6>
          <p class="text-muted mb-0" style="font-size:0.85rem">${w.desc}</p>
        </div>
      </div>
    </div>
  `).join('');
}

/* ---------- Postman Simulator ---------- */
function initPostman() {
  const select = document.getElementById('apiQuickSelect');
  const allApis = [];
  Object.values(API_MODULES).forEach(mod => {
    mod.apis.forEach(api => {
      allApis.push(api);
      const opt = document.createElement('option');
      opt.value = allApis.length - 1;
      opt.textContent = `${api.method} ${api.path}`;
      select.appendChild(opt);
    });
  });

  select.addEventListener('change', () => {
    const api = allApis[select.value];
    if (!api) return;
    document.getElementById('reqMethod').value = api.method;
    document.getElementById('reqUrl').value = api.url;
    document.getElementById('reqBodyText').value = JSON.stringify(api.body || api.bodyForm || {}, null, 2);
  });

  document.getElementById('btnSendReq').addEventListener('click', () => {
    const idx = select.value;
    const api = allApis[idx];
    const statusEl = document.getElementById('respStatus');
    const timeEl = document.getElementById('respTime');
    const bodyEl = document.getElementById('respBody');

    statusEl.textContent = '200 OK';
    statusEl.className = 'badge bg-success';
    timeEl.textContent = `${Math.floor(80 + Math.random() * 200)} ms`;
    bodyEl.textContent = JSON.stringify(api?.response || { code: 0, message: 'Simulated response from documentation', data: null }, null, 2);
    hljs.highlightElement(bodyEl);
  });
}

/* ---------- Search ---------- */
function initSearch() {
  const input = document.getElementById('globalSearch');
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const q = input.value.toLowerCase().trim();
      if (!q) return;
      // simple navigation hint
      if (q.includes('api') || q.includes('endpoint')) document.querySelector('[data-section="apis"]').click();
      else if (q.includes('hl7') || q.includes('omi') || q.includes('oru')) document.querySelector('[data-section="hl7"]').click();
      else if (q.includes('map')) document.querySelector('[data-section="mapping"]').click();
      else if (q.includes('error') || q.includes('lỗi')) document.querySelector('[data-section="errors"]').click();
      else if (q.includes('workflow') || q.includes('luồng')) document.querySelector('[data-section="workflows"]').click();
      else document.querySelector('[data-section="dashboard"]').click();
    }
  });
}

/* ---------- Theme ---------- */
function initTheme() {
  const btn = document.getElementById('btnTheme');
  const icon = document.getElementById('themeIcon');
  if (!btn) return;

  // Restore saved preference (default = light)
  const saved = localStorage.getItem('his-portal-theme');
  if (saved === 'dark') {
    document.body.classList.add('dark-theme');
    if (icon) icon.className = 'fas fa-sun';
  } else {
    document.body.classList.remove('dark-theme');
    if (icon) icon.className = 'fas fa-moon';
  }

  btn.addEventListener('click', () => {
    const isDark = document.body.classList.toggle('dark-theme');
    if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem('his-portal-theme', isDark ? 'dark' : 'light');
  });
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

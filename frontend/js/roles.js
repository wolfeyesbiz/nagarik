window.NagarikRoles = (function () {
  let selectedAuthReportId = null;

  function renderAuthorityDashboard() {
    const s = window.NagarikStore.get();
    const reports = s.reports;
    const active = reports.find(r => r.id === selectedAuthReportId) || reports[0];

    return `
      <div class="container">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:24px;">
          <div>
            <span class="eyebrow">Municipal Ward Authority Portal &bull; Official Grievance Inbox</span>
            <h2>Ward Nodal Officer Console</h2>
            <p style="color:var(--muted);">Incoming citizen reports and AI-formatted formal representations appear here automatically for inspection & action logging.</p>
          </div>
          <a href="#/report" class="btn btn-outline">+ Simulate New Citizen Report</a>
        </div>

        <div class="grid-4" style="margin-bottom:24px;">
          <div class="card"><span style="color:var(--muted);font-size:0.8rem;">Formal Letters Received</span><h3>${reports.length}</h3></div>
          <div class="card"><span style="color:var(--muted);font-size:0.8rem;">Pending Inspection</span><h3>${reports.filter(r => r.authority_status === 'Pending Ward Inspection').length}</h3></div>
          <div class="card"><span style="color:var(--muted);font-size:0.8rem;">Work Order Issued</span><h3>${reports.filter(r => r.authority_status === 'Work Order Issued').length}</h3></div>
          <div class="card"><span style="color:var(--muted);font-size:0.8rem;">Resolved & Closed</span><h3>${reports.filter(r => r.authority_status === 'Resolved').length}</h3></div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <h3 style="margin-bottom:12px;">Incoming Formal Citizen Letters</h3>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Ref ID</th><th>Subject & Citizen</th><th>Severity</th><th>Action</th></tr></thead>
                <tbody>
                  ${reports.map(r => `
                    <tr style="${active && active.id === r.id ? 'background:rgba(255,103,31,0.06);' : ''}">
                      <td><code style="font-family:'JetBrains Mono',monospace;font-size:0.76rem;">${r.tracking_id}</code></td>
                      <td><strong>${r.title}</strong><br/><span style="font-size:0.78rem;color:var(--muted);">From: ${r.reporter_name} &bull; ${r.neighbourhood}</span></td>
                      <td><span class="badge badge-saffron">${r.ai_analysis?.severity || 'High'}</span></td>
                      <td><button class="btn btn-sm btn-navy" onclick="window.NagarikRoles.selectAuthReport('${r.id}')">Open Letter</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            ${active ? `
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                <h3>Official Representation Dossier</h3>
                <span class="badge badge-green">${active.authority_status}</span>
              </div>
              <div class="formal-letter-sheet" style="font-size:0.81rem;max-height:360px;overflow-y:auto;margin-bottom:16px;">${active.formal_letter}</div>

              <form id="authority-action-form">
                <input type="hidden" name="report_id" value="${active.id}" />
                <div class="form-group">
                  <label>Update Official Ward Status</label>
                  <select name="authority_status" class="select">
                    <option value="Pending Ward Inspection" ${active.authority_status === 'Pending Ward Inspection' ? 'selected' : ''}>Pending Ward Inspection</option>
                    <option value="Site Inspection Scheduled" ${active.authority_status === 'Site Inspection Scheduled' ? 'selected' : ''}>Site Inspection Scheduled</option>
                    <option value="Work Order Issued" ${active.authority_status === 'Work Order Issued' ? 'selected' : ''}>Work Order Issued</option>
                    <option value="Resolved" ${active.authority_status === 'Resolved' ? 'selected' : ''}>Resolved (With Field Verification)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>Official Engineer / Ward Remarks (Visible to Citizen)</label>
                  <input class="input" name="remarks" value="${active.authority_remarks || ''}" placeholder="e.g., JE assigned for desilting on Friday 9 AM." required />
                </div>
                <button type="submit" class="btn btn-green">Record Official Response</button>
              </form>
            ` : `<p style="color:var(--muted);">No formal letters received yet.</p>`}
          </div>
        </div>
      </div>
    `;
  }

  function renderCommunityIssues() {
    const s = window.NagarikStore.get();
    return `
      <div class="container">
        <span class="eyebrow">Live Civic Intelligence Map &bull; Bharat</span>
        <h2 style="margin-bottom:8px;">Neighbourhood Issue Clusters & OpenStreetMap</h2>
        <p style="color:var(--muted);margin-bottom:20px;">Visualising citizen reports and consolidated community dossiers across wards.</p>

        <div class="card" style="margin-bottom:24px;">
          <div id="public-issues-map" class="map-box"></div>
        </div>

        <div class="grid-2">
          ${s.communityIssues.map(ci => `
            <div class="card">
              <div style="display:flex;justify-content:space-between;margin-bottom:8px;">
                <span class="badge">${ci.category}</span>
                <span class="badge badge-navy">${ci.status.replace('_', ' ').toUpperCase()}</span>
              </div>
              <h3>${ci.title}</h3>
              <p style="font-size:0.88rem;color:var(--muted);margin:8px 0 12px;">${ci.description}</p>
              <div style="font-size:0.82rem;color:var(--muted);margin-bottom:12px;">
                <strong>${ci.neighbourhood}, ${ci.city}</strong> &bull; ${ci.supporting_count} Citizen Reports Linked
              </div>
              <div style="background:var(--bg);padding:12px;border-radius:10px;">
                ${ci.activities.map(a => `<div style="font-size:0.8rem;margin-bottom:4px;"><strong>${a.date} (${a.type}):</strong> ${a.description}</div>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderCoordinatorDashboard() {
    const s = window.NagarikStore.get();
    return `
      <div class="container">
        <span class="eyebrow">RWA & Mohalla Coordinator Workspace</span>
        <h2 style="margin-bottom:18px;">Community Issue Clustering & Escalation</h2>
        <div class="grid-2">
          <div class="card">
            <h3>Incoming Citizen Submissions (${s.reports.length})</h3>
            ${s.reports.map(r => `
              <div style="padding:12px;border:1px solid var(--border);border-radius:10px;margin-top:10px;">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${r.title}</strong>
                  <span class="badge">${r.tracking_id}</span>
                </div>
                <p style="font-size:0.82rem;color:var(--muted);margin-top:4px;">${r.neighbourhood} &bull; Authority Status: ${r.authority_status}</p>
              </div>
            `).join('')}
          </div>
          <div class="card">
            <h3>How RWA Escalation Works</h3>
            <p style="font-size:0.88rem;color:var(--muted);margin-top:8px;">Coordinators group nearby citizen reports, attach verified NGO audits, and co-sign formal letters to Municipal Ward Offices.</p>
            <a href="#/authority/dashboard" class="btn btn-navy" style="margin-top:16px;">Inspect Ward Authority Inbox</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderOrganisationDashboard() {
    const s = window.NagarikStore.get();
    const org = s.organisations[0];
    return `
      <div class="container">
        <span class="eyebrow">Verified NGO Partner Portal</span>
        <h2>${org.name}</h2>
        <p style="color:var(--muted);margin-bottom:20px;">${org.organisation_type} &bull; Reg: ${org.registration_number}</p>
        <div class="card">
          <h3>Active Neighbourhood Collaborations</h3>
          <p style="font-size:0.9rem;color:var(--muted);margin-top:8px;">Supporting ${org.supported_categories.join(', ')} across ${org.areas_served.join(', ')}.</p>
        </div>
      </div>
    `;
  }

  function renderAdminDashboard() {
    const s = window.NagarikStore.get();
    const routes = ['Telegram: Ward 82 NGO & Community', 'Telegram: Bengaluru Civic Partners', 'Telegram: Municipal Scheme Desk'];
    return `
      <div class="container">
        <span class="eyebrow">Platform Governance</span>
        <h2 style="margin-bottom:20px;">NAGARIK Administrator Console</h2>
        <div class="grid-3" style="margin-bottom:24px;">
          <div class="card"><span>Demo Accounts Active</span><h3>${s.demoAccounts.length}</h3></div>
          <div class="card"><span>Citizen Reports & Letters</span><h3>${s.reports.length}</h3></div>
          <div class="card"><span>RWA Communities</span><h3>${s.communities.length}</h3></div>
        </div>
        <div class="card">
          <h3>Audit Log</h3>
          ${s.auditLogs.map(a => `<div style="padding:8px 0;border-bottom:1px solid var(--border);font-size:0.84rem;"><code>${a.timestamp}</code> â€” <strong>${a.actor}</strong>: ${a.action} (${a.target})</div>`).join('')}
        </div>
        <div class="card" style="margin-top:24px;">
          <span class="eyebrow">Admin-only community routing</span>
          <h3 style="margin:6px 0 8px;">Dispatch report to approved Telegram destinations</h3>
          <p style="font-size:.88rem;color:var(--muted);margin-bottom:14px;">The group owner must add the bot or authorise the app. NAGARIK sends selected route labels and report evidence to one secure n8n webhook; it never stores a Telegram bot token.</p>
          <form id="community-dispatch-form">
            <div class="form-group"><label>Report</label><select class="select" name="report_id">${s.reports.map(r => `<option value="${r.id}">${r.tracking_id} — ${r.title}</option>`).join('')}</select></div>
            <div class="form-group"><label>Approved destinations</label>${routes.map((route, i) => `<label style="display:block;margin:8px 0;font-size:.88rem;"><input type="checkbox" name="destinations" value="${route}" ${i === 0 ? 'checked' : ''}> ${route}</label>`).join('')}</div>
            <button class="btn btn-primary" ${s.reports.length ? '' : 'disabled'}>Send to n8n / Telegram</button>
            <p class="dispatch-mode-note">${window.NagarikAPI && window.NagarikAPI.isApiMode() ? 'API mode: the backend verifies workflow configuration before delivery.' : 'Demo mode: configure the backend and sign in through API mode before external delivery is enabled.'}</p>
          </form>
        </div>
      </div>
    `;
  }

  function bindEvents() {
    const authForm = document.getElementById('authority-action-form');
    if (authForm) {
      authForm.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(authForm);
        const s = window.NagarikStore.get();
        const rep = s.reports.find(r => r.id === fd.get('report_id'));
        if (rep) {
          rep.authority_status = fd.get('authority_status');
          rep.authority_remarks = fd.get('remarks');
          rep.formal_letter = window.NagarikStore.buildFormalLetter(rep) + `\n\n[OFFICIAL WARD AUTHORITY ENDORSEMENT]\nStatus: ${rep.authority_status}\nRemarks: ${rep.authority_remarks}`;
          s.notifications.unshift({
            id: 'n-' + Date.now(),
            title: `Ward Authority Updated ${rep.tracking_id}`,
            message: `Status changed to "${rep.authority_status}": ${rep.authority_remarks}`,
            created_at: 'Just now'
          });
          window.NagarikStore.save(s);
          window.NagarikApp.toast('Official Authority response recorded & synced to Citizen Dashboard!');
          window.NagarikApp.render();
        }
      };
    }

    const dispatchForm = document.getElementById('community-dispatch-form');
    if (dispatchForm) {
      dispatchForm.onsubmit = async (e) => {
        e.preventDefault();
        const data = new FormData(dispatchForm);
        const destinations = data.getAll('destinations');
        if (!destinations.length) return window.NagarikApp.toast('Choose at least one approved destination.');
        if (!window.NagarikAPI || !window.NagarikAPI.isApiMode()) return window.NagarikApp.toast('External dispatch is disabled in local demo mode.');
        const button = dispatchForm.querySelector('button[type="submit"]');
        button.disabled = true;
        button.textContent = 'Dispatching…';
        try {
          const report = window.NagarikStore.get().reports.find(item => item.id === data.get('report_id'));
          if (!report) throw new Error('Choose a report before dispatching.');
          // Direct letter delivery is the resilient path when the browser report has not yet persisted.
          const result = await window.NagarikAPI.dispatchCommunityLetter(report, destinations);
          window.NagarikApp.toast(`${result.tracking_id} dispatched to ${result.destinations.length} approved route(s).`);
        } catch (error) {
          window.NagarikApp.toast(error.message || 'Community dispatch failed.');
        } finally {
          button.disabled = false;
          button.textContent = 'Send to n8n / Telegram';
        }
      };
    }

    const mapEl = document.getElementById('public-issues-map');
    if (mapEl && window.L) {
      setTimeout(() => {
        const s = window.NagarikStore.get();
        const map = L.map(mapEl).setView([12.9784, 77.6408], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map);
        const infoIcon = L.divIcon({ className: 'issue-info-marker', html: 'i', iconSize: [28, 28], iconAnchor: [14, 14] });
        const mapIssues = [...s.communityIssues, ...s.reports];
        mapIssues.forEach(issue => {
          const address = issue.address || `${issue.neighbourhood || 'Location not specified'}, ${issue.city || ''}`;
          const description = issue.description || 'No additional description supplied.';
          const reference = issue.tracking_id ? `<br><strong>Reference:</strong> ${issue.tracking_id}` : '';
          const status = issue.authority_status || issue.status || 'Open';
          L.marker([issue.latitude, issue.longitude], { icon: infoIcon })
            .bindPopup(`<strong>${issue.title}</strong><br><br><strong>Problem description:</strong> ${description}<br><br><strong>Address:</strong> ${address}${reference}<br><strong>Status:</strong> ${status}`)
            .addTo(map);
        });
      }, 60);
    }
  }

  return {
    renderAuthorityDashboard,
    renderCommunityIssues,
    renderCoordinatorDashboard,
    renderOrganisationDashboard,
    renderAdminDashboard,
    bindEvents,
    selectAuthReport(id) {
      selectedAuthReportId = id;
      window.NagarikApp.render();
    }
  };
})();

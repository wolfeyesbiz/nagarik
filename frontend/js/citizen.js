window.NagarikCitizen = (function () {
  let selectedId = null, attachments = [], reportLocation = null, reportMap = null, reportMarker = null;
  const categories = ['Drainage', 'Solid Waste', 'Road Damage', 'Street Lighting', 'Water Supply', 'Public Sanitation', 'Public Infrastructure', 'Other'];
  const t = key => window.NagarikI18n ? NagarikI18n.t(key) : key;

  async function imageProvenanceLabel(file) {
    const markers = ['adobe firefly', 'midjourney', 'stable diffusion', 'stablediffusion', 'dall-e', 'openai', 'generative fill', 'generative ai', 'c2pa', 'content credentials'];
    const bytes = new Uint8Array(await file.arrayBuffer());
    const content = new TextDecoder('latin1').decode(bytes).toLowerCase();
    const marker = markers.find(value => content.includes(value) || file.name.toLowerCase().includes(value.replace(/\s/g, '')));
    return marker
      ? 'AI-generation metadata detected'
      : 'No AI metadata found — not proof of a real photo';
  }

  function dashboard() {
    const s = NagarikStore.get(), u = s.currentUser;
    if (!u) return '<div class="container"><div class="card">Please <a href="#/login">sign in</a>.</div></div>';
    const reports = s.reports.filter(r => u.account_role !== 'citizen' || r.user_id === u.id);
    const active = reports.find(r => r.id === selectedId) || reports[0];
    return `<div class="container"><span class="eyebrow">${t('Citizen civic workspace')} • ${u.city}</span><h2>Namaste, ${u.full_name}</h2><div class="grid-2" style="margin-top:20px"><div class="card"><h3>${t('Submitted reports')}</h3>${reports.length ? reports.map(r => `<div style="padding:12px 0;border-bottom:1px solid var(--border)"><strong>${r.title}</strong><br><small>${r.tracking_id} • ${r.authority_status}</small><br><button class="btn btn-sm btn-navy" onclick="NagarikCitizen.viewLetter('${r.id}')">View letter</button></div>`).join('') : '<p>No reports yet.</p>'}</div><div class="card"><h3>${t('Formal municipal letter')}</h3>${active ? `<p class="badge badge-green">${active.authority_status}</p><div class="formal-letter-sheet" style="font-size:.82rem;max-height:460px;overflow:auto">${active.formal_letter}</div>` : '<p>Submit an issue to generate a letter.</p>'}</div></div></div>`;
  }

  function report() {
    return `<div class="container" style="max-width:860px"><span class="eyebrow">Citizen report + formal representation generator</span><h2>${t('Submit civic report')}</h2><p style="color:var(--muted);margin:8px 0 18px">Add up to three photos so the ward team can understand the issue before a site inspection.</p><div class="card"><form id="report-form"><div class="form-group"><label>${t('Issue title')}</label><input class="input" name="title" required minlength="4"></div><div class="form-group"><label>${t('Category')}</label><select class="select" name="category">${categories.map(c => `<option>${c}</option>`).join('')}</select></div><div class="form-group"><label>${t('Description')}</label><textarea class="textarea" name="description" required minlength="8"></textarea></div><div class="form-group"><label for="evidence-files">${t('Photo evidence (JPEG, PNG, or WebP — up to 3 files)')}</label><input id="evidence-files" class="input" type="file" accept="image/jpeg,image/png,image/webp" multiple><small style="color:var(--muted)">Up to 1 MB per photo. Photos are stored only in this browser demo and added to the formal letter dossier.</small></div><div class="evidence-preview">${attachments.map((file, i) => `<figure><img src="${file.dataUrl}" alt="Evidence preview ${i + 1}"><figcaption>${file.name}<button type="button" class="btn btn-sm btn-outline" onclick="NagarikCitizen.removeAttachment(${i})">Remove</button></figcaption></figure>`).join('')}</div><section class="location-picker"><div class="location-picker__heading"><div><h3>${t('Report location')}</h3><p>${t('Your browser will ask permission before sharing your location.')}</p></div><div class="location-picker__actions"><button type="button" class="btn btn-navy btn-sm" onclick="NagarikCitizen.useLiveLocation()">◎ ${t('Use my live location')}</button><button type="button" class="btn btn-outline btn-sm" onclick="NagarikCitizen.focusLocationMap()">⌖ ${t('Pick on map')}</button></div></div><div id="report-location-map" class="map-box map-box--picker"></div><p id="location-status" class="location-status">${reportLocation ? `✓ ${t('Location captured')}: ${reportLocation.address}` : t('Click the map to pin the issue location.')}</p><input type="hidden" name="city"><input type="hidden" name="neighbourhood"><input type="hidden" name="address"><input type="hidden" name="latitude"><input type="hidden" name="longitude"></section><button class="btn btn-primary">${t('Submit report & send letter')}</button></form></div></div>`;
  }

  function updateLocation(latitude, longitude, details = {}) {
    reportLocation = { latitude, longitude, city: details.city || 'Bengaluru', neighbourhood: details.neighbourhood || details.city || 'Selected map location', address: details.address || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` };
    const form = document.getElementById('report-form');
    if (form) { Object.keys(reportLocation).forEach(key => { if (form.elements[key]) form.elements[key].value = reportLocation[key]; }); document.getElementById('location-status').textContent = `✓ ${t('Location captured')}: ${reportLocation.address}`; }
    if (reportMap) { if (reportMarker) reportMarker.setLatLng([latitude, longitude]); else reportMarker = L.marker([latitude, longitude]).addTo(reportMap); reportMap.setView([latitude, longitude], 16); }
    if (!details.address) reverseGeocode(latitude, longitude);
  }

  async function reverseGeocode(latitude, longitude) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`, { headers: { Accept: 'application/json' } });
      if (!response.ok) return;
      const place = await response.json(), a = place.address || {};
      if (reportLocation && reportLocation.latitude === latitude && reportLocation.longitude === longitude) updateLocation(latitude, longitude, { city: a.city || a.town || a.village || a.county || 'Bengaluru', neighbourhood: a.neighbourhood || a.suburb || a.city_district || a.city || a.town || 'Selected map location', address: place.display_name });
    } catch (_) { /* manual coordinates remain valid when reverse geocoding is unavailable */ }
  }

  function setupLocationMap() {
    const el = document.getElementById('report-location-map');
    if (!el || !window.L) return;
    reportMap = L.map(el).setView(reportLocation ? [reportLocation.latitude, reportLocation.longitude] : [12.9716, 77.5946], reportLocation ? 15 : 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(reportMap);
    reportMap.on('click', e => updateLocation(e.latlng.lat, e.latlng.lng));
    if (reportLocation) reportMarker = L.marker([reportLocation.latitude, reportLocation.longitude]).addTo(reportMap);
  }

  function bindEvents() {
    setupLocationMap();
    const input = document.getElementById('evidence-files');
    if (input) input.closest('.form-group')?.querySelector('small')?.replaceChildren('Each image is checked locally for embedded AI-generation metadata. A missing marker cannot prove an image is real.');
    if (input) input.onchange = async event => { const files = Array.from(event.target.files || []), allowed = files.filter(file => file.type.startsWith('image/') && file.size <= 1024 * 1024).slice(0, 3 - attachments.length); if (allowed.length !== files.length) NagarikApp.toast('Use image files up to 1 MB; only three attachments can be added.'); for (const file of allowed) { const label = await imageProvenanceLabel(file); const reader = new FileReader(); reader.onload = () => { attachments.push({ name: `${file.name} — ${label}`, dataUrl: reader.result, provenance: label }); NagarikApp.render(); }; reader.readAsDataURL(file); } };
    const form = document.getElementById('report-form');
    if (!form) return;
    if (reportLocation) updateLocation(reportLocation.latitude, reportLocation.longitude, reportLocation);
    form.onsubmit = async event => {
      event.preventDefault();
      if (!reportLocation) return NagarikApp.toast(t('Location needed'));
      const v = Object.fromEntries(new FormData(form)), s = NagarikStore.get(), u = s.currentUser || s.demoAccounts[0];
      const draft = {
        ...v,
        latitude: Number(v.latitude), longitude: Number(v.longitude),
        evidence_urls: attachments.map(a => a.dataUrl),
        authority_status: 'Pending Ward Inspection', authority_remarks: '',
        ai_analysis: { severity: ['Drainage', 'Road Damage', 'Water Supply'].includes(v.category) ? 'High' : 'Medium', recommended_department: `${v.category} Engineering Cell` },
      };
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Saving report…';
      try {
        const browserLetter = () => {
          const local = { ...draft, id: `rep-${Date.now()}`, user_id: u.id, reporter_name: u.full_name, tracking_id: `NGR-${v.city.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-6)}`, created_at: new Date().toISOString(), local_only: true };
          local.formal_letter = NagarikStore.buildFormalLetter(local);
          return local;
        };
        let r;
        let savedLocally = false;
        if (window.NagarikAPI?.isApiMode()) {
          try {
            // The server assigns the durable ID/tracking number used by admin dispatch and n8n.
            r = await window.NagarikAPI.createReport(draft);
            r.reporter_name = u.full_name;
            r.evidence_urls = draft.evidence_urls;
          } catch (_) {
            r = browserLetter();
            savedLocally = true;
          }
        } else {
          r = browserLetter();
        }
        s.reports = [r, ...s.reports.filter(existing => existing.id !== r.id)];
        NagarikStore.save(s);
        attachments = []; reportLocation = null; selectedId = r.id;
        NagarikApp.toast(savedLocally ? `Formal letter ${r.tracking_id} is ready on this device. Sign in as admin to send it via n8n.` : `Formal letter ${r.tracking_id} saved to the Authority Inbox.`);
        location.hash = '#/dashboard';
      } catch (error) {
        NagarikApp.toast(error.message || 'Could not save the report.');
      } finally {
        button.disabled = false;
        button.textContent = t('Submit report & send letter');
      }
    };
  }

  return { renderDashboard: dashboard, renderReportWizard: report, bindEvents, viewLetter(id) { selectedId = id; NagarikApp.render(); }, removeAttachment(index) { attachments.splice(index, 1); NagarikApp.render(); }, focusLocationMap() { document.getElementById('report-location-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, useLiveLocation() { if (!navigator.geolocation) return NagarikApp.toast('Live location is not available in this browser. Choose the point on the map instead.'); NagarikApp.toast('Requesting your location…'); navigator.geolocation.getCurrentPosition(p => updateLocation(p.coords.latitude, p.coords.longitude), () => NagarikApp.toast('Location permission was not granted. Choose the point on the map instead.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }); } };
})();

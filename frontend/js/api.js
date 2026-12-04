(function () {
  const cfg = window.NAGARIK_CONFIG;
  let sbClient = null;
  if (cfg.MODE === 'api' && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase) {
    sbClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  }

  const STORAGE_KEY = 'nagarik_india_prototype_v2';

  function buildFormalLetter(report) {
    const dateStr = new Date(report.created_at || Date.now()).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
    const dept = report.ai_analysis?.recommended_department || `Ward Engineering & Civic Cell (${report.neighbourhood})`;
    return `FORMAL CIVIC REPRESENTATION & GRIEVANCE DOSSIER
Reference ID: ${report.tracking_id}
Date: ${dateStr}
Status: ${report.authority_status || 'Awaiting Ward Authority Acknowledgment'}

To,
The Assistant Executive Engineer / Ward Nodal Officer,
${dept},
Municipal Corporation â€” ${report.city}.

Subject: Urgent Civic Representation Regarding ${report.title} (${report.category}) at ${report.neighbourhood}, ${report.city}.

Respected Sir / Madam,

1. PURPOSE OF REPRESENTATION
On behalf of the residents of ${report.neighbourhood}, ${report.city}, this formal representation is submitted through the NAGARIK Civic Intelligence Network to bring to your immediate notice a verified ${report.category.toLowerCase()} issue requiring municipal intervention.

2. LOCATION & GEO-TAGGED DETAILS
- Ward / Neighbourhood: ${report.neighbourhood}, ${report.city}
- Landmark / Street: ${report.address || 'Adjacent to Main Public Road'}
- GPS Coordinates: ${Number(report.latitude).toFixed(5)}Â° N, ${Number(report.longitude).toFixed(5)}Â° E

3. FACTUAL DESCRIPTION OF ISSUE
${report.description}

4. AI EVIDENCE TRIAGE & SEVERITY ASSESSMENT
- Classified Category: ${report.category}
- Assessed Severity: ${report.ai_analysis?.severity || 'High'}
- Evidence Attached: ${(report.evidence_urls || []).length} photograph(s)
- Triage Note: ${report.ai_analysis?.analysis_summary || 'Verified citizen observation logged with timestamped coordinates.'}

5. REQUESTED ADMINISTRATIVE ACTION
We respectfully request the concerned ${dept} to:
(a) Conduct a physical site inspection within 48 hours;
(b) Execute necessary desilting / repair / restoration work; and
(c) Update the resolution status and field action remarks on the NAGARIK Authority Portal against Tracking ID ${report.tracking_id}.

Yours faithfully,
${report.reporter_name || 'Concerned Citizen'}
Resident, ${report.neighbourhood}, ${report.city}
(Generated via NAGARIK â€” Citizen-Centric Civic Intelligence Prototype)`;
  }

  const INITIAL_DEMO_STATE = {
    currentUser: {
      id: 'u-cit-1',
      full_name: 'Aarav Sharma',
      email: 'aarav.citizen@nagarik.in',
      password: 'Password@123',
      city: 'Bengaluru',
      phone: '+91-98450-11223',
      account_role: 'citizen',
      role_label: 'Citizen (Indiranagar / Ward 82)'
    },
    demoAccounts: [
      {
        id: 'u-cit-1',
        full_name: 'Aarav Sharma',
        email: 'aarav.citizen@nagarik.in',
        password: 'Password@123',
        city: 'Bengaluru',
        phone: '+91-98450-11223',
        account_role: 'citizen',
        role_label: 'Citizen Resident',
        badge: 'Submit Reports & Track Letters'
      },
      {
        id: 'u-auth-1',
        full_name: 'Smt. Meera Deshmukh (IAS / Ward Officer)',
        email: 'authority.ward82@bbmp-demo.gov.in',
        password: 'Authority@123',
        city: 'Bengaluru',
        phone: '080-2297-5800',
        account_role: 'authority',
        role_label: 'Municipal Ward Authority',
        badge: 'Receives Formal Citizen Letters & Updates Action'
      },
      {
        id: 'u-coord-1',
        full_name: 'Vikramaditya Nair (RWA President)',
        email: 'rwa.coordinator@nagarik.in',
        password: 'Password@123',
        city: 'Bengaluru',
        phone: '+91-98801-44556',
        account_role: 'coordinator',
        role_label: 'RWA Community Coordinator',
        badge: 'Clusters Reports & Connects Communities'
      },
      {
        id: 'u-org-1',
        full_name: 'JalMitra Civic Foundation (NGO)',
        email: 'partner@jalmitra.org.in',
        password: 'Password@123',
        city: 'Bengaluru',
        phone: '+91-80-4122-9000',
        account_role: 'organisation',
        role_label: 'Verified NGO Partner',
        badge: 'Accepts Ward Referrals & Field Audits'
      },
      {
        id: 'u-admin-1',
        full_name: 'NAGARIK State Steward',
        email: 'admin@nagarik.in',
        password: 'Admin@123',
        city: 'New Delhi',
        phone: '+91-11-2301-0000',
        account_role: 'admin',
        role_label: 'Platform Administrator',
        badge: 'Verifies NGOs, Authorities & Audit Logs'
      }
    ],
    communities: [
      {
        id: 'comm-blr-82',
        name: 'Indiranagar & Domlur RWA Federation (Ward 82)',
        description: 'Uniting 14 resident welfare associations across Bengaluru East to resolve stormwater drain blockages, footpath encroachment, and dark spots.',
        city: 'Bengaluru',
        neighbourhood: 'Ward 82 - Indiranagar',
        ward_name: 'BBMP Ward 82',
        member_count: 318,
        joined: true,
        bridge_type: 'RWA â†” BBMP Ward Office',
        issue_categories: ['Drainage', 'Solid Waste', 'Road Damage', 'Street Lighting']
      },
      {
        id: 'comm-mum-hw',
        name: 'Bandra West ALM (Advanced Locality Management)',
        description: 'Citizen-led zero-waste segregation network and coastal monsoon flooding watch connecting 42 housing societies.',
        city: 'Mumbai',
        neighbourhood: 'H-West Ward, Bandra',
        ward_name: 'BMC H-West Ward',
        member_count: 492,
        joined: false,
        bridge_type: 'Housing Societies â†” BMC ALM Cell',
        issue_categories: ['Solid Waste', 'Drainage', 'Public Sanitation']
      },
      {
        id: 'comm-del-gk',
        name: 'Greater Kailash-II Senior & Resident Forum',
        description: 'Collaborative neighbourhood grid tracking park maintenance, water supply pressure, and pedestrian safety.',
        city: 'New Delhi',
        neighbourhood: 'GK-II, South Delhi',
        ward_name: 'MCD Ward 173',
        member_count: 265,
        joined: false,
        bridge_type: 'RWA â†” MCD & Jal Board',
        issue_categories: ['Water Supply', 'Street Lighting', 'Public Infrastructure']
      }
    ],
    reports: [],
    communityIssues: [
      {
        id: 'ci-501',
        community_id: 'comm-blr-82',
        title: 'Recurring Stormwater Drain Overflow near Indiranagar Metro Gate B',
        description: 'Consolidated dossier linking 6 independent citizen reports documenting choked silt traps and pedestrian waterlogging.',
        category: 'Drainage',
        city: 'Bengaluru',
        neighbourhood: 'Ward 82 - Indiranagar',
        latitude: 12.9784,
        longitude: 77.6408,
        status: 'organisation_referred',
        supporting_count: 6,
        followed: true,
        first_reported_at: '2026-11-26',
        last_reported_at: '2026-12-02',
        activities: [
          { date: '2026-11-28', type: 'RWA Consolidation', description: 'Merged 6 duplicate citizen submissions into one ward dossier.' },
          { date: '2026-12-01', type: 'Formal Letter Dispatched', description: 'Delivered formal representation NGR-BEN-2612-IND1 to Ward 82 Authority Inbox.' }
        ]
      }
    ],
    organisations: [
      {
        id: 'org-1',
        name: 'JalMitra Civic Foundation',
        description: 'Urban hydrology & rainwater harvesting NGO partnering with Indian RWAs for storm-drain desilting audits.',
        organisation_type: 'Registered Public Charitable Trust',
        registration_number: 'E-14920/BLR/2018',
        city: 'Bengaluru',
        areas_served: ['Ward 82 - Indiranagar', 'Koramangala', 'Domlur'],
        supported_categories: ['Drainage', 'Water Supply', 'Public Sanitation'],
        verification_status: 'verified'
      },
      {
        id: 'org-2',
        name: 'Swachh Mohalla Collective',
        description: 'Community composting, black-spot beautification, and dry-waste recovery network.',
        organisation_type: 'Section 8 Non-Profit',
        registration_number: 'U93000MH2020NPL34112',
        city: 'Mumbai',
        areas_served: ['H-West Ward, Bandra', 'Khar West'],
        supported_categories: ['Solid Waste', 'Public Sanitation'],
        verification_status: 'verified'
      }
    ],
    notifications: [
      {
        id: 'n-1',
        title: 'Formal Letter Sent to Ward 82 Authority',
        message: 'Your report NGR-BEN-2612-IND1 generated a formal municipal letter now visible in the Authority Login portal.',
        created_at: '2026-12-01'
      }
    ],
    auditLogs: [
      { timestamp: '2026-12-01 09:30', actor: 'NAGARIK State Steward', action: 'AUTHORITY_NODE_VERIFIED', target: 'Ward 82 Municipal Desk (BBMP Demo)' }
    ]
  };

  // Seed initial report with its auto-generated formal letter
  const seedReport = {
    id: 'rep-101',
    tracking_id: 'NGR-BEN-2612-IND1',
    user_id: 'u-cit-1',
    reporter_name: 'Aarav Sharma',
    title: 'Blocked stormwater culvert overflowing near 100 Feet Road Junction',
    description: 'Heavy silt and plastic waste have blocked the roadside storm drain outside Metro Gate B, causing knee-deep waterlogging and mosquito breeding.',
    category: 'Drainage',
    city: 'Bengaluru',
    neighbourhood: 'Ward 82 - Indiranagar',
    address: '100 Feet Road, Near Metro Gate B',
    latitude: 12.9784,
    longitude: 77.6408,
    status: 'dispatched_to_authority',
    authority_status: 'Pending Ward Inspection',
    authority_remarks: '',
    created_at: '2026-12-01T09:15:00Z',
    evidence_urls: [],
    ai_analysis: {
      predicted_category: 'Drainage',
      severity: 'High',
      confidence: 0.95,
      recommended_department: 'Storm Water Drain (SWD) Division â€” Ward 82',
      analysis_summary: 'High-priority urban drainage obstruction affecting main commuter corridor.'
    }
  };
  seedReport.formal_letter = buildFormalLetter(seedReport);
  INITIAL_DEMO_STATE.reports.push(seedReport);

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_STATE));
    return JSON.parse(JSON.stringify(INITIAL_DEMO_STATE));
  }

  function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  async function accessToken() {
    if (!sbClient) return null;
    const { data } = await sbClient.auth.getSession();
    return data.session && data.session.access_token;
  }

  async function apiFetch(path, options = {}) {
    const token = await accessToken();
    if (!token) throw new Error('Sign in with a Supabase account before continuing.');
    const response = await fetch(`${cfg.API_BASE}${path}`, {
      ...options,
      headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || 'The API request failed.');
    return data;
  }

  window.NagarikAPI = {
    isApiMode() { return cfg.MODE === 'api'; },
    async signIn(email, password) {
      if (!sbClient) throw new Error('Supabase sign-in is not configured.');
      const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (!data.session) throw new Error('Sign-in succeeded but no browser session was created. Please try again.');
      const profile = await apiFetch('/api/auth/me');
      return { ...profile, email: data.user?.email || email };
    },
    async loadReports() { return apiFetch('/api/reports'); },
    async createReport(report) {
      return apiFetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(report)
      });
    },
    async dispatchCommunityReport(reportId, destinations) {
      return apiFetch(`/api/admin/reports/${encodeURIComponent(reportId)}/community-dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ destinations })
      });
    },
    async dispatchCommunityLetter(report, destinations) {
      return apiFetch('/api/admin/community-letter-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          destinations,
          tracking_id: report.tracking_id,
          title: report.title,
          description: report.description,
          category: report.category,
          city: report.city,
          neighbourhood: report.neighbourhood,
          address: report.address,
          latitude: Number(report.latitude),
          longitude: Number(report.longitude),
          formal_letter: report.formal_letter,
          evidence_urls: report.evidence_urls || []
        })
      });
    }
  };

  window.NagarikStore = {
    get: loadState,
    save: saveState,
    buildFormalLetter,
    loginWithDemoAccount(accountId) {
      const s = loadState();
      const acc = s.demoAccounts.find(a => a.id === accountId) || s.demoAccounts[0];
      s.currentUser = { ...acc };
      saveState(s);
      return s.currentUser;
    },
    loginByCredentials(email, password) {
      const s = loadState();
      const acc = s.demoAccounts.find(
        a => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
      );
      if (!acc) return null;
      s.currentUser = { ...acc };
      saveState(s);
      return s.currentUser;
    },
    setAuthenticatedUser(user, reports) {
      const s = loadState();
      s.currentUser = { ...user, email: user.email || '', role_label: user.account_role };
      // Keep browser-only letters until an admin has dispatched them through n8n.
      const pendingBrowserReports = s.reports.filter(report => report.local_only);
      s.reports = [...reports, ...pendingBrowserReports.filter(local => !reports.some(remote => remote.id === local.id))];
      saveState(s);
      return s.currentUser;
    },
    logout() {
      const s = loadState();
      s.currentUser = null;
      saveState(s);
    }
  };
})();

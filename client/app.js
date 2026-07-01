// FutureCRM Client Logic
const apiBase = `${window.location.origin}/api`;
let currentPage = 1;
let totalPages = 1;
let currentEditId = null;
let currentDrawerLeadId = null;

const authTokenKey = 'crm_auth_token';

// Chart.js Instances
let statusChartInstance = null;
let sourceChartInstance = null;
let growthChartInstance = null;

// DOM Elements
const loginPage = document.getElementById('loginPage');
const loginForm = document.getElementById('loginForm');
const appShell = document.querySelector('.app-shell');

const pageTitle = document.getElementById('pageTitle');
const pageSubtitle = document.getElementById('pageSubtitle');
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const logoutBtn = document.getElementById('logoutBtn');
const themeToggle = document.getElementById('themeToggle');
const lastLoginText = document.getElementById('lastLoginText');
const currentTimeEl = document.getElementById('currentTime');

const totalLeadsEl = document.getElementById('totalLeads');
const newLeadsEl = document.getElementById('newLeads');
const contactedLeadsEl = document.getElementById('contactedLeads');
const convertedLeadsEl = document.getElementById('convertedLeads');
const recentLeadsBody = document.getElementById('recentLeadsBody');
const leadTableBody = document.getElementById('leadTableBody');

const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const sortSelect = document.getElementById('sortSelect');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const paginationInfo = document.getElementById('paginationInfo');

const addLeadBtn = document.getElementById('addLeadBtn');
const viewLeadsBtn = document.getElementById('viewLeadsBtn');
const exportBtn = document.getElementById('exportBtn');

const leadModal = document.getElementById('leadModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const leadForm = document.getElementById('leadForm');
const modalTitle = document.getElementById('modalTitle');

const toast = document.getElementById('toast');
const toastIcon = document.getElementById('toastIcon');
const toastMsg = document.getElementById('toastMsg');

const confirmDialog = document.getElementById('confirmDialog');
const confirmMessage = document.getElementById('confirmMessage');
const confirmOkBtn = document.getElementById('confirmOkBtn');
const confirmCancelBtn = document.getElementById('confirmCancelBtn');

// Drawer Elements
const leadDetailsDrawer = document.getElementById('leadDetailsDrawer');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');
const drawerOverlay = document.getElementById('drawerOverlay');
const drawerTitleName = document.getElementById('drawerTitleName');
const drawerSubtitleCompany = document.getElementById('drawerSubtitleCompany');
const drawerStatusBadge = document.getElementById('drawerStatusBadge');
const drawerEmailLink = document.getElementById('drawerEmailLink');
const drawerPhoneLink = document.getElementById('drawerPhoneLink');
const drawerSource = document.getElementById('drawerSource');
const drawerCreatedDate = document.getElementById('drawerCreatedDate');
const drawerTimeline = document.getElementById('drawerTimeline');
const drawerNoteForm = document.getElementById('drawerNoteForm');
const drawerNoteInput = document.getElementById('drawerNoteInput');

// Sidebar user elements
const userAvatar = document.getElementById('userAvatar');
const profileEmail = document.getElementById('profileEmail');

// SVGs for Toast Icons
const successSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
const errorSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`;

// SVGs for Theme Toggle
const sunSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon-sun"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
const moonSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="theme-icon-moon"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

// Notification Toast Utility
let toastTimeout = null;
const showToast = (message, type = 'success') => {
  toastMsg.textContent = message;
  toastIcon.innerHTML = type === 'success' ? successSvg : errorSvg;
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3500);
};

// Token utilities
const getToken = () => localStorage.getItem(authTokenKey);
const setToken = (token) => localStorage.setItem(authTokenKey, token);
const clearToken = () => localStorage.removeItem(authTokenKey);

const showLoginScreen = () => {
  loginPage.classList.remove('hidden');
  appShell.classList.add('hidden');
  document.body.classList.add('login-view');
};

const showAppShell = () => {
  loginPage.classList.add('hidden');
  appShell.classList.remove('hidden');
  document.body.classList.remove('login-view');
};

// Start system clock
const startClock = () => {
  const update = () => {
    const now = new Date();
    currentTimeEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' • ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  update();
  setInterval(update, 1000);
};

// Fetch User Profile
const fetchProfile = async () => {
  const data = await apiRequest('/auth/me');
  if (!data) return;
  lastLoginText.textContent = data.lastLogin ? `Last Login: ${formatDate(data.lastLogin)}` : '';
  profileEmail.textContent = data.email;
  userAvatar.textContent = data.email.charAt(0).toUpperCase();
};

// Fetch API helper
const apiRequest = async (path, options = {}) => {
  const token = getToken();
  const headers = options.headers || {};
  headers['Content-Type'] = 'application/json';

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${apiBase}${path}`, { ...options, headers });
    if (response.status === 401) {
      clearToken();
      window.location.reload();
      return;
    }
    return response.json();
  } catch (error) {
    showToast('Network error, please try again.', 'error');
    console.error(error);
  }
};

// Format Date Utility
const formatDate = (value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// Navigate between views
const setActivePage = (pageId) => {
  pages.forEach((page) => page.id === `${pageId}Page` ? page.classList.add('active') : page.classList.remove('active'));
  navLinks.forEach((link) => link.dataset.page === pageId ? link.classList.add('active') : link.classList.remove('active'));
  
  if (pageId === 'dashboard') {
    pageTitle.textContent = 'Dashboard Overview';
    pageSubtitle.textContent = 'Manage customers, track leads and close deals faster.';
    updateDashboard();
  } else if (pageId === 'leads') {
    pageTitle.textContent = 'Leads Directory';
    pageSubtitle.textContent = 'Search, filter, sort, and manage customer pipelines.';
    loadLeads();
  } else if (pageId === 'reports') {
    pageTitle.textContent = 'Analytics Reports';
    pageSubtitle.textContent = 'Visual reports on sales stages, sources, and growth trends.';
    loadReports();
  }
};

// Update dashboard stats & recent list
const updateDashboard = async () => {
  const data = await apiRequest('/leads/dashboard');
  if (!data) return;
  totalLeadsEl.textContent = data.totalLeads;
  newLeadsEl.textContent = data.newLeads;
  contactedLeadsEl.textContent = data.contactedLeads;
  convertedLeadsEl.textContent = data.convertedLeads;
  recentLeadsBody.innerHTML = data.recentLeads.map((lead) => `
    <tr class="recent-lead-row" data-id="${lead._id}">
      <td><strong>${lead.fullName}</strong></td>
      <td>${lead.email}</td>
      <td><span class="status-pill status-${lead.status.replace(' ', '-')}">${lead.status}</span></td>
      <td>${formatDate(lead.createdAt)}</td>
    </tr>
  `).join('');
};

// Load leads list with filtering and search
const loadLeads = async () => {
  const queryParams = new URLSearchParams({
    page: currentPage,
    limit: 10,
    status: statusFilter.value,
    search: searchInput.value,
    sort: sortSelect.value,
  });
  const data = await apiRequest(`/leads?${queryParams.toString()}`);
  if (!data) return;
  totalPages = data.pages;
  leadTableBody.innerHTML = data.leads.map((lead) => `
    <tr class="lead-data-row" data-id="${lead._id}">
      <td><strong>${lead.fullName}</strong></td>
      <td>${lead.email}</td>
      <td>${lead.company || '<span class="detail-label">—</span>'}</td>
      <td>${lead.source}</td>
      <td>
        <select class="inline-status-select status-pill status-${lead.status.replace(' ', '-')}" data-id="${lead._id}">
          <option value="New" ${lead.status === 'New' ? 'selected' : ''}>New</option>
          <option value="Contacted" ${lead.status === 'Contacted' ? 'selected' : ''}>Contacted</option>
          <option value="Follow-up" ${lead.status === 'Follow-up' ? 'selected' : ''}>Follow-up</option>
          <option value="Qualified" ${lead.status === 'Qualified' ? 'selected' : ''}>Qualified</option>
          <option value="Converted" ${lead.status === 'Converted' ? 'selected' : ''}>Converted</option>
          <option value="Lost" ${lead.status === 'Lost' ? 'selected' : ''}>Lost</option>
        </select>
      </td>
      <td>${formatDate(lead.createdAt)}</td>
      <td>
        <div class="action-buttons">
          <button class="btn btn-icon btn-sm" data-action="edit" data-id="${lead._id}" title="Edit Lead">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
          </button>
          <button class="btn btn-icon delete btn-sm" data-action="delete" data-id="${lead._id}" title="Delete Lead">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  paginationInfo.textContent = `Page ${data.page} of ${data.pages}`;
};

// Lead details slide drawer
const openDetailsDrawer = async (id) => {
  const lead = await apiRequest(`/leads/${id}`);
  if (!lead) return;
  
  currentDrawerLeadId = id;
  
  drawerTitleName.textContent = lead.fullName;
  drawerSubtitleCompany.textContent = lead.company || 'Individual / No Company';
  
  drawerStatusBadge.className = `status-pill status-${lead.status.replace(' ', '-')}`;
  drawerStatusBadge.textContent = lead.status;
  
  drawerEmailLink.href = `mailto:${lead.email}`;
  drawerEmailLink.textContent = lead.email;
  
  drawerPhoneLink.href = `tel:${lead.phone}`;
  drawerPhoneLink.textContent = lead.phone;
  
  drawerSource.textContent = lead.source || 'Website';
  drawerCreatedDate.textContent = formatDate(lead.createdAt);
  
  // Render timeline logs
  renderTimeline(lead.notes, lead.createdAt);
  
  leadDetailsDrawer.classList.remove('hidden');
};

const closeDrawer = () => {
  currentDrawerLeadId = null;
  leadDetailsDrawer.classList.add('hidden');
  drawerNoteInput.value = '';
};

// Parse structured timestamped notes string into visual timeline objects
const parseNotesToTimeline = (notesText, createdAt) => {
  const timeline = [];
  
  // Initial creation event
  timeline.push({
    time: formatDate(createdAt),
    text: 'Lead created and added to database.'
  });
  
  if (!notesText || notesText.trim() === '') {
    return timeline;
  }
  
  const entries = notesText.split('\n');
  let currentEntry = null;
  
  for (const line of entries) {
    // Matches patterns like [2026-06-30 14:15:00]: Content
    const match = line.match(/^\[(.*?)\]:\s*(.*)/);
    if (match) {
      if (currentEntry) {
        timeline.push(currentEntry);
      }
      currentEntry = {
        time: match[1],
        text: match[2]
      };
    } else if (line.trim() !== '') {
      if (currentEntry) {
        currentEntry.text += '\n' + line;
      } else {
        currentEntry = {
          time: 'Activity note',
          text: line
        };
      }
    }
  }
  
  if (currentEntry) {
    timeline.push(currentEntry);
  }
  
  return timeline;
};

// HTML escape helper to prevent scripting vulnerabilities in notes timeline
const escapeHTML = (str) => {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Render notes timeline logs
const renderTimeline = (notesText, createdAt) => {
  const items = parseNotesToTimeline(notesText, createdAt);
  // Show latest updates first
  const reversedItems = [...items].reverse();
  
  drawerTimeline.innerHTML = reversedItems.map(item => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <span class="timeline-time">${item.time}</span>
      <p class="timeline-text">${escapeHTML(item.text)}</p>
    </div>
  `).join('');
};

// Add Lead Dialog Modal
const openModal = (isEdit = false, lead = null) => {
  leadModal.classList.remove('hidden');
  modalTitle.textContent = isEdit ? 'Edit Lead' : 'Add Lead';
  leadForm.fullName.value = lead?.fullName || '';
  leadForm.email.value = lead?.email || '';
  leadForm.phone.value = lead?.phone || '';
  leadForm.company.value = lead?.company || '';
  leadForm.source.value = lead?.source || 'Website';
  leadForm.status.value = lead?.status || 'New';
  leadForm.notes.value = lead?.notes || '';
};

const closeModal = () => {
  currentEditId = null;
  leadModal.classList.add('hidden');
  leadForm.reset();
};

// Perform action edit/delete
const handleLeadAction = async (action, id) => {
  if (action === 'edit') {
    const data = await apiRequest(`/leads/${id}`);
    if (!data) return;
    currentEditId = id;
    openModal(true, data);
  }

  if (action === 'delete') {
    confirmMessage.textContent = 'Are you sure you want to delete this lead permanently? This action cannot be undone.';
    confirmDialog.classList.remove('hidden');
    confirmOkBtn.onclick = async () => {
      const response = await apiRequest(`/leads/${id}`, { method: 'DELETE' });
      confirmDialog.classList.add('hidden');
      if (response) {
        showToast('Lead deleted successfully');
        loadLeads();
        updateDashboard();
      }
    };
  }
};

// Row click listener to open slide drawer (excluding edit/delete clicks)
const handleRowClick = (event, bodyEl) => {
  if (event.target.closest('.action-buttons') || event.target.closest('.inline-status-select')) {
    return;
  }
  const row = event.target.closest('tr');
  if (!row) return;
  const leadId = row.dataset.id;
  if (leadId) {
    openDetailsDrawer(leadId);
  }
};

// Inline status switcher updates
const handleInlineStatusChange = async (event) => {
  const leadId = event.target.dataset.id;
  const newStatus = event.target.value;
  
  const lead = await apiRequest(`/leads/${leadId}`);
  if (!lead) return;
  
  const oldStatus = lead.status;
  lead.status = newStatus;
  
  // Format log timestamp
  const now = new Date();
  const dateStr = now.toISOString().replace('T', ' ').substring(0, 19);
  const logEntry = `[${dateStr}]: Status updated from ${oldStatus} to ${newStatus}`;
  lead.notes = (lead.notes || '').trim() ? `${lead.notes}\n${logEntry}` : logEntry;
  
  const response = await apiRequest(`/leads/${leadId}`, {
    method: 'PUT',
    body: JSON.stringify(lead)
  });
  
  if (response) {
    showToast(`Status updated to ${newStatus}`);
    
    // Dynamically update class for inline pill colors
    event.target.className = `inline-status-select status-pill status-${newStatus.replace(' ', '-')}`;
    
    // Refresh tables and stats
    loadLeads();
    updateDashboard();
  }
};

// Form submits
const handleSubmitLead = async (event) => {
  event.preventDefault();
  const payload = {
    fullName: leadForm.fullName.value,
    email: leadForm.email.value,
    phone: leadForm.phone.value,
    company: leadForm.company.value,
    source: leadForm.source.value,
    status: leadForm.status.value,
    notes: leadForm.notes.value,
  };

  const path = currentEditId ? `/leads/${currentEditId}` : '/leads';
  const method = currentEditId ? 'PUT' : 'POST';
  const response = await apiRequest(path, { method, body: JSON.stringify(payload) });
  
  if (response) {
    closeModal();
    showToast(currentEditId ? 'Lead updated successfully' : 'Lead added successfully');
    loadLeads();
    updateDashboard();
  }
};

// Note submitted from details drawer
const handleDrawerNoteSubmit = async (event) => {
  event.preventDefault();
  const noteContent = drawerNoteInput.value.trim();
  if (!noteContent || !currentDrawerLeadId) return;
  
  const lead = await apiRequest(`/leads/${currentDrawerLeadId}`);
  if (!lead) return;
  
  const now = new Date();
  const dateStr = now.toISOString().replace('T', ' ').substring(0, 19);
  const newNoteEntry = `[${dateStr}]: ${noteContent}`;
  
  lead.notes = (lead.notes || '').trim() ? `${lead.notes}\n${newNoteEntry}` : newNoteEntry;
  
  const response = await apiRequest(`/leads/${currentDrawerLeadId}`, {
    method: 'PUT',
    body: JSON.stringify(lead),
  });
  
  if (response) {
    drawerNoteInput.value = '';
    showToast('Log event recorded');
    renderTimeline(response.notes, response.createdAt);
    loadLeads();
    updateDashboard();
  }
};

// Bind actions and events
const handleAppEvents = () => {
  navLinks.forEach((link) => {
    link.addEventListener('click', () => setActivePage(link.dataset.page));
  });

  logoutBtn.addEventListener('click', () => {
    clearToken();
    showToast('Successfully logged out');
    showLoginScreen();
  });

  // Theme Toggler
  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
    const isLight = document.documentElement.classList.contains('light');
    themeToggle.innerHTML = isLight ? moonSvg : sunSvg;
    
    // Refresh active charts if user switches theme to adjust labels colors
    if (pages[2].classList.contains('active')) {
      loadReports();
    }
  });

  addLeadBtn.addEventListener('click', () => openModal());
  viewLeadsBtn.addEventListener('click', () => setActivePage('leads'));
  exportBtn.addEventListener('click', handleExport);

  closeModalBtn.addEventListener('click', closeModal);
  cancelModalBtn.addEventListener('click', closeModal);
  leadForm.addEventListener('submit', handleSubmitLead);
  
  confirmCancelBtn.addEventListener('click', () => confirmDialog.classList.add('hidden'));

  // Drawer Events
  closeDrawerBtn.addEventListener('click', closeDrawer);
  drawerOverlay.addEventListener('click', closeDrawer);
  drawerNoteForm.addEventListener('submit', handleDrawerNoteSubmit);

  // Pagination click handlers
  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage -= 1;
      loadLeads();
    }
  });
  nextPageBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage += 1;
      loadLeads();
    }
  });

  // Table Event Delegation (Edit/Delete buttons, row clicks, status inline selectors)
  leadTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) {
      const action = button.dataset.action;
      const id = button.dataset.id;
      handleLeadAction(action, id);
    } else {
      handleRowClick(event, leadTableBody);
    }
  });
  
  // Dashboard table row click listener
  recentLeadsBody.addEventListener('click', (event) => {
    handleRowClick(event, recentLeadsBody);
  });

  leadTableBody.addEventListener('change', (event) => {
    if (event.target.classList.contains('inline-status-select')) {
      handleInlineStatusChange(event);
    }
  });

  // Search input debouncer (300ms window)
  let searchDebounce = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      currentPage = 1;
      loadLeads();
    }, 300);
  });

  // Dropdown filter triggers
  [statusFilter, sortSelect].forEach((control) => {
    control.addEventListener('change', () => {
      currentPage = 1;
      loadLeads();
    });
  });
};

const handleLoginSubmit = async (event) => {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const payload = {
    email: formData.get('email'),
    password: formData.get('password'),
    rememberMe: formData.get('rememberMe') === 'on',
  };

  try {
    const response = await fetch(`${apiBase}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      setToken(data.token);
      showToast('Welcome back to FutureCRM!');
      await initializeApp();
    } else {
      const errorData = await response.json();
      showToast(errorData.message || 'Authentication failed', 'error');
    }
  } catch (error) {
    showToast('Failed to connect to authentication server', 'error');
  }
};

const handleExport = async () => {
  const token = getToken();
  if (!token) {
    showToast('Authorization expired. Please log in.', 'error');
    showLoginScreen();
    return;
  }

  showToast('Preparing report export...');
  try {
    const response = await fetch(`${apiBase}/leads/export`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      showToast('Export failed. Server returned error.', 'error');
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_export_${new Date().toISOString().substring(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Leads exported successfully.');
  } catch (error) {
    showToast('CSV export failed due to download error.', 'error');
  }
};

// Analytics reports dynamic visualizer charts (Chart.js)
const loadReports = async () => {
  // Fetch up to 1000 leads for chart distribution metrics
  const data = await apiRequest('/leads?limit=1000');
  if (!data || !data.leads) return;
  
  const leads = data.leads;
  
  const isLight = document.documentElement.classList.contains('light');
  const textColor = isLight ? '#0f172a' : '#f9fafb';
  const gridColor = isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.06)';

  // Chart 1: Status Funnel breakdown
  const statusCounts = { 'New': 0, 'Contacted': 0, 'Follow-up': 0, 'Qualified': 0, 'Converted': 0, 'Lost': 0 };
  leads.forEach(l => {
    if (statusCounts[l.status] !== undefined) statusCounts[l.status]++;
  });
  
  if (statusChartInstance) statusChartInstance.destroy();
  statusChartInstance = new Chart(document.getElementById('statusChart'), {
    type: 'doughnut',
    data: {
      labels: Object.keys(statusCounts),
      datasets: [{
        data: Object.values(statusCounts),
        backgroundColor: [
          'rgba(59, 130, 246, 0.75)',  // New (blue)
          'rgba(6, 182, 212, 0.75)',   // Contacted (cyan)
          'rgba(245, 158, 11, 0.75)',  // Follow-up (orange)
          'rgba(139, 92, 246, 0.75)',  // Qualified (purple)
          'rgba(16, 185, 129, 0.75)',  // Converted (green)
          'rgba(239, 68, 68, 0.75)'    // Lost (red)
        ],
        borderColor: isLight ? '#ffffff' : '#1f2937',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: textColor,
            font: { family: 'Plus Jakarta Sans', size: 12, weight: '500' }
          }
        }
      }
    }
  });

  // Chart 2: Source Channels distribution
  const sourceCounts = {};
  leads.forEach(l => {
    const src = l.source || 'Website';
    sourceCounts[src] = (sourceCounts[src] || 0) + 1;
  });
  // Top 5 sources
  const sortedSources = Object.entries(sourceCounts).sort((a,b) => b[1]-a[1]).slice(0, 5);
  
  if (sourceChartInstance) sourceChartInstance.destroy();
  sourceChartInstance = new Chart(document.getElementById('sourceChart'), {
    type: 'bar',
    data: {
      labels: sortedSources.map(x => x[0]),
      datasets: [{
        label: 'Leads count',
        data: sortedSources.map(x => x[1]),
        backgroundColor: 'rgba(59, 130, 246, 0.8)',
        hoverBackgroundColor: 'rgba(59, 130, 246, 0.95)',
        borderRadius: 8,
        barThickness: 24
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
          grid: { color: gridColor }
        },
        y: {
          ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', weight: '600' } },
          grid: { display: false }
        }
      }
    }
  });

  // Chart 3: Leads Cumulative growth curve
  const chronLeads = [...leads].sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
  const growthPoints = {};
  let totalSoFar = 0;
  chronLeads.forEach(l => {
    const key = formatDate(l.createdAt);
    totalSoFar++;
    growthPoints[key] = totalSoFar;
  });

  const ctx = document.getElementById('growthChart').getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 250);
  gradient.addColorStop(0, 'rgba(59, 130, 246, 0.35)');
  gradient.addColorStop(1, 'rgba(59, 130, 246, 0.00)');

  if (growthChartInstance) growthChartInstance.destroy();
  growthChartInstance = new Chart(document.getElementById('growthChart'), {
    type: 'line',
    data: {
      labels: Object.keys(growthPoints),
      datasets: [{
        label: 'Cumulative Contacts',
        data: Object.values(growthPoints),
        borderColor: '#3b82f6',
        borderWidth: 3,
        fill: true,
        backgroundColor: gradient,
        tension: 0.35,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: isLight ? '#ffffff' : '#111827',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
          grid: { display: false }
        },
        y: {
          ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
          grid: { color: gridColor }
        }
      }
    }
  });
};

const initializeApp = async () => {
  showAppShell();
  setActivePage('dashboard');
  startClock();
  await fetchProfile();
  await updateDashboard();
  await loadLeads();
};

const init = async () => {
  handleAppEvents();
  loginForm.addEventListener('submit', handleLoginSubmit);

  const token = getToken();
  if (!token) {
    showLoginScreen();
    return;
  }

  await initializeApp();
};

init();

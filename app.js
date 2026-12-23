(() => {
  'use strict';

  const STORAGE_KEY = 'enrollia-web-workspace-v1';
  const routeNames = {
    overview: 'Overview', applications: 'Applications', students: 'Students', family: 'Family portal',
    classes: 'Classes & sections', fees: 'School fees', documents: 'Documents', reports: 'Reports', settings: 'Account & settings'
  };
  const roleNames = { ADMIN: 'Administrator', ADMISSIONS: 'Admissions staff', TEACHER: 'Teacher', FAMILY: 'Parent / student' };
  const icons = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    inbox: '<path d="M4 4h16v16H4z"/><path d="M4 13h4l2 3h4l2-3h4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    classroom: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10m6-10v10"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    chart: '<path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 6-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2z"/>',
    chevron: '<path d="m7 10 5 5 5-5"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>', check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m18 6-12 12M6 6l12 12"/>', more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>',
    file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M13 2v7h7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    fees: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3m4 0h3"/>'
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const pageContent = $('#pageContent');
  const modalHost = $('#modalHost');
  const toastRegion = $('#toastRegion');
  const globalSearch = $('#globalSearch');
  let route = 'overview';
  let applicationFilter = 'ALL';
  let searchText = '';
  let toastTimer;
  let state = loadState();
  let crossTabChannel = null;
  try { crossTabChannel = new BroadcastChannel('enrollia-local-workspace'); } catch (_) { /* Older browsers use storage events. */ }

  function icon(name, size = 18) {
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.file}</svg>`;
  }

  function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  }

  function initials(name = '') {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    return parts.slice(0, 2).map(part => part[0]).join('').toUpperCase() || 'S';
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return `enr-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function makeInitialState() {
    return {
      version: 1,
      school: { name: 'My School', year: '2026–27', currency: 'INR' },
      profile: { name: 'School Administrator', email: '', role: 'ADMIN', familyType: 'GUARDIAN', staffMemberId: 'staff-admin' },
      applications: [],
      classes: [],
      staffMembers: [{ id: 'staff-admin', name: 'School Administrator', email: '', phone: '', title: 'School administrator', role: 'ADMIN', active: true, createdAt: new Date().toISOString() }],
      feeCharges: [],
      feePayments: [],
      feeSequence: 1,
      notifications: true,
      sequence: 1
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return makeInitialState();
      const saved = JSON.parse(raw);
      const defaults = makeInitialState();
      return {
        ...defaults,
        ...saved,
        school: { ...defaults.school, ...(saved.school || {}) },
        profile: { ...defaults.profile, ...(saved.profile || {}) },
        applications: Array.isArray(saved.applications) ? saved.applications : [],
        classes: Array.isArray(saved.classes) ? saved.classes : [],
        staffMembers: Array.isArray(saved.staffMembers) ? saved.staffMembers : defaults.staffMembers,
        feeCharges: Array.isArray(saved.feeCharges) ? saved.feeCharges : [],
        feePayments: Array.isArray(saved.feePayments) ? saved.feePayments : [],
        feeSequence: Number.isInteger(saved.feeSequence) ? saved.feeSequence : 1,
        sequence: Number.isInteger(saved.sequence) ? saved.sequence : 1
      };
    } catch (error) {
      console.warn('Could not read the saved Enrollia workspace.', error);
      return makeInitialState();
    }
  }

  function saveState(announce = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (crossTabChannel) crossTabChannel.postMessage({ type: 'workspace-updated', at: Date.now() });
      if (announce) render();
      return true;
    } catch (error) {
      showToast('Could not save changes', 'Your browser storage may be full or unavailable. Export a backup before continuing.', 'error');
      return false;
    }
  }

  function sortedApplications() {
    return [...state.applications].sort((left, right) => new Date(right.submittedAt) - new Date(left.submittedAt));
  }

  function getApplication(id) {
    return state.applications.find(application => application.id === id);
  }

  function countStatus(status) {
    return state.applications.filter(application => application.status === status).length;
  }

  function activeRole() { return state.profile.role || 'ADMIN'; }
  function canManageApplications() { return ['ADMIN', 'ADMISSIONS'].includes(activeRole()); }
  function isFamilyRole() { return activeRole() === 'FAMILY'; }
  function canManageFees() { return activeRole() === 'ADMIN'; }
  function isAdministrator() { return activeRole() === 'ADMIN'; }

  function approvedStudents() { return state.applications.filter(item => item.status === 'APPROVED'); }
  function familyApplications() {
    const email = String(state.profile.email || '').trim().toLowerCase();
    if (!email) return [];
    const familyType = state.profile.familyType || 'GUARDIAN';
    return state.applications.filter(item => {
      const portalMatch = String(item.portalAccountEmail || '').trim().toLowerCase() === email && (!item.portalAccountType || item.portalAccountType === familyType);
      const identityEmail = familyType === 'STUDENT' ? item.studentEmail : item.guardianEmail;
      return portalMatch || String(identityEmail || '').trim().toLowerCase() === email;
    });
  }
  function chargePaid(chargeId) { return state.feePayments.filter(item => item.chargeId === chargeId).reduce((sum, item) => sum + Number(item.amount || 0), 0); }
  function chargeBalance(charge) { return Math.max(0, Number(charge.amount || 0) - chargePaid(charge.id)); }
  function feeTotals() {
    const billed = state.feeCharges.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const collected = state.feePayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const overdue = state.feeCharges.filter(item => item.dueDate && item.dueDate < localDateString() && chargeBalance(item) > 0).reduce((sum, item) => sum + chargeBalance(item), 0);
    return { billed, collected, due: Math.max(0, billed - collected), overdue };
  }
  function money(value) {
    const currency = state.school.currency || 'INR';
    try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value) || 0); }
    catch (_) { return `${currency} ${(Number(value) || 0).toFixed(2)}`; }
  }
  function localDateString(date = new Date()) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function formatDate(value, options = {}) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', ...options }).format(date);
  }

  function statusName(status) {
    return ({ PENDING_REVIEW: 'Pending review', APPROVED: 'Approved', REJECTED: 'Rejected' })[status] || 'Pending review';
  }

  function statusTag(status) {
    const style = ({ PENDING_REVIEW: 'pending', APPROVED: 'approved', REJECTED: 'rejected' })[status] || 'pending';
    return `<span class="status-tag ${style}"><i></i>${statusName(status)}</span>`;
  }

  function avatarColor(name = '') {
    const colors = ['lavender', 'peach', 'blue', 'mint', 'rose'];
    const value = [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0);
    return colors[value % colors.length];
  }

  function studentCell(application) {
    return `<span class="person-cell"><span class="person-avatar ${avatarColor(application.fullName)}">${escapeHtml(initials(application.fullName))}</span><span><strong>${escapeHtml(application.fullName)}</strong><small>${escapeHtml(application.guardianEmail || application.guardianPhone || 'No contact added')}</small></span></span>`;
  }

  function applicationRows(applications, showActions = true) {
    if (!applications.length) return `<tr><td colspan="6"><div class="table-empty"><span class="empty-icon">${icon('inbox', 22)}</span><strong>No applications to show</strong><small>Add an enrollment to start your review queue.</small></div></td></tr>`;
    return applications.map(application => `<tr>
      <td>${studentCell(application)}</td>
      <td><span class="record-id">${escapeHtml(application.applicationNumber)}</span></td>
      <td>${escapeHtml(application.grade)}</td>
      <td>${formatDate(application.submittedAt)}</td>
      <td>${statusTag(application.status)}</td>
      <td class="row-actions">
        <button class="icon-action" type="button" data-action="view-application" data-id="${escapeHtml(application.id)}" title="View details" aria-label="View ${escapeHtml(application.fullName)}">${icon('eye', 17)}</button>
        ${showActions && canManageApplications() ? `<button class="text-action" type="button" data-action="view-application" data-id="${escapeHtml(application.id)}">Details</button>` : ''}
      </td>
    </tr>`).join('');
  }

  function pageHeading(eyebrow, title, description, actions = '') {
    return `<div class="page-heading"><div><div class="eyebrow">${escapeHtml(eyebrow)}</div><h1>${title}</h1><p>${description}</p></div><div class="heading-actions">${actions}</div></div>`;
  }

  function button(label, action, style = 'secondary', symbol = '') {
    return `<button type="button" class="button ${style}" data-action="${action}">${symbol ? icon(symbol, 16) : ''}<span>${label}</span></button>`;
  }

  function renderOverview() {
    const applications = sortedApplications();
    const pending = countStatus('PENDING_REVIEW');
    const approved = countStatus('APPROVED');
    const recent = applications.slice(0, 5);
    const thisWeek = state.applications.filter(application => {
      const age = Date.now() - new Date(application.submittedAt).getTime();
      return age >= 0 && age < 7 * 24 * 60 * 60 * 1000;
    }).length;
    return `${pageHeading('SCHOOL WORKSPACE', `Welcome back, ${escapeHtml(state.profile.name.split(' ')[0] || 'staff')}`, 'Here’s the current enrollment activity in this browser.', `${button('Export data', 'export-csv', 'secondary', 'download')}${button('New application', 'add-application', 'primary', 'plus')}`)}
      <div class="preview-banner"><span class="banner-icon">${icon('shield', 17)}</span><span><strong>Preview workspace</strong><small>Records are saved in this browser. Cloud accounts and cross-computer sync are not connected yet.</small></span><button type="button" data-route="settings">Workspace setup ${icon('arrow', 15)}</button></div>
      <section class="metric-grid" aria-label="School summary">
        ${metric('Total applications', state.applications.length, 'All enrollment records', 'inbox', 'violet')}
        ${metric('Needs review', pending, `${thisWeek} received this week`, 'clock', 'amber')}
        ${metric('Enrolled students', approved, 'Approved in this workspace', 'users', 'green')}
        ${isAdministrator() ? metric('Fees outstanding', money(feeTotals().due), 'Across recorded fee charges', 'fees', 'blue') : metric('Classes & sections', state.classes.length, 'Configured in this workspace', 'classroom', 'blue')}
      </section>
      <div class="dashboard-grid">
        <section class="panel activity-panel"><div class="panel-heading"><div><h2>Enrollment activity</h2><p>Applications and approvals over the last six months</p></div><span class="panel-tag">${state.applications.length} total</span></div>${renderActivityChart()}</section>
        <section class="panel breakdown-panel"><div class="panel-heading"><div><h2>Students by grade</h2><p>Distribution of approved student records</p></div></div>${renderGradeDonut()}</section>
      </div>
      ${isAdministrator() ? `<section class="panel fee-overview-panel"><div class="panel-heading"><div><h2>School fee overview</h2><p>Totals based on fee charges and payments entered here</p></div><button class="text-action" type="button" data-route="fees">Open fee ledger ${icon('arrow', 15)}</button></div>${renderFeeOverview()}</section>` : ''}
      <section class="panel table-panel"><div class="panel-heading"><div><h2>Recent applications</h2><p>Latest student enrollments added to the workspace</p></div><button class="text-action" type="button" data-route="applications">View all ${icon('arrow', 15)}</button></div>
        <div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>APPLICATION ID</th><th>GRADE</th><th>SUBMITTED</th><th>STATUS</th><th></th></tr></thead><tbody>${applicationRows(recent, false)}</tbody></table></div>
      </section>`;
  }

  function familyFeeSummary(studentId) {
    const charges = state.feeCharges.filter(item => item.studentId === studentId);
    const payments = state.feePayments.filter(item => item.studentId === studentId);
    const charged = charges.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const paid = payments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return { charges, payments, charged, paid, due: Math.max(0, charged - paid) };
  }

  function renderFamilyPortal() {
    if (!isFamilyRole()) return restrictedPage('Switch the preview account to Parent / student to see the family portal preview.');
    const email = String(state.profile.email || '').trim().toLowerCase();
    const linkedRecords = familyApplications().sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const children = linkedRecords.filter(item => item.status === 'APPROVED');
    const totalDue = linkedRecords.reduce((sum, item) => sum + familyFeeSummary(item.id).due, 0);
    const payments = linkedRecords.flatMap(item => familyFeeSummary(item.id).payments.map(payment => ({ ...payment, studentName: item.fullName }))).sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
    const cards = linkedRecords.length ? linkedRecords.map(item => {
      const fees = familyFeeSummary(item.id);
      const reviewCopy = item.status === 'PENDING_REVIEW' ? 'The school is reviewing this application.' : item.status === 'APPROVED' ? 'This enrollment is approved.' : 'Contact the school if you have questions about this application.';
      const documentChecklist = ['Birth certificate', 'Previous school record', 'Proof of address'].map((name, index) => `<div class="family-document-row"><span class="family-document-icon">${icon('file', 15)}</span><span><strong>${name}</strong><small>Secure document upload will be available after school cloud setup</small></span><em>Not submitted</em></div>`).join('');
      const feeRows = fees.charges.length ? fees.charges.map(charge => {
        const paidAmount = chargePaid(charge.id);
        return `<tr><td>${escapeHtml(charge.category)}<small class="cell-subline">${escapeHtml(charge.term || '')}</small></td><td>${formatDate(charge.dueDate, { timeZone: 'UTC' })}</td><td>${money(charge.amount)}</td><td>${money(paidAmount)}</td><td><strong class="${chargeBalance(charge) > 0 ? 'balance-due' : 'balance-paid'}">${money(chargeBalance(charge))}</strong></td></tr>`;
      }).join('') : `<tr><td colspan="5"><div class="family-empty-row">No fee charges have been added for this student.</div></td></tr>`;
      return `<article class="panel family-student-card"><div class="family-student-heading"><span class="family-avatar">${escapeHtml(initials(item.fullName))}</span><div class="family-student-title"><h2>${escapeHtml(item.fullName)}</h2><p>${escapeHtml(item.grade)} · ${escapeHtml(item.applicationNumber)}</p></div>${statusTag(item.status)}</div><p class="family-review-copy">${reviewCopy}</p><div class="family-detail-grid"><div><small>DATE OF BIRTH</small><strong>${formatDate(item.dateOfBirth, { timeZone: 'UTC' })}</strong></div><div><small>PREVIOUS SCHOOL</small><strong>${escapeHtml(item.previousSchool || 'Not provided')}</strong></div><div><small>GUARDIAN</small><strong>${escapeHtml(item.guardianName)}</strong></div><div><small>CONTACT</small><strong>${escapeHtml(item.guardianPhone)}</strong></div></div><div class="family-section-heading"><div><h3>Fee statement</h3><p>Charges and payments recorded by the school</p></div><div class="family-due-total"><small>Outstanding</small><strong>${money(fees.due)}</strong></div></div><div class="table-scroll family-fee-scroll"><table><thead><tr><th>FEE ITEM</th><th>DUE</th><th>CHARGED</th><th>PAID</th><th>REMAINING</th></tr></thead><tbody>${feeRows}</tbody></table></div><div class="family-section-heading documents-heading"><div><h3>Required documents</h3><p>Upload securely once the school enables its cloud portal</p></div></div><div class="family-document-list">${documentChecklist}</div>${item.status === 'PENDING_REVIEW' ? `<div class="family-card-actions"><button class="button secondary" type="button" data-action="edit-application" data-id="${escapeHtml(item.id)}">Edit pending application ${icon('edit', 14)}</button></div>` : ''}</article>`;
    }).join('') : `<section class="panel family-empty-state"><span class="empty-icon">${icon('users', 24)}</span><h2>${email ? 'No student record is linked to this email yet' : 'Add an account email to preview the family portal'}</h2><p>${email ? 'Use the email linked to the school record, or start an application for a student in your family.' : 'Open Account & settings, select Parent / student, and enter the email linked to the family account.'}</p>${email ? `<button class="button primary" type="button" data-action="add-application">Start an enrollment application ${icon('arrow', 15)}</button>` : `<button class="button primary" type="button" data-route="settings">Set up this preview account ${icon('arrow', 15)}</button>`}</section>`;
    const receiptRows = payments.length ? payments.map(payment => `<tr><td><span class="record-id">${escapeHtml(payment.receiptNumber)}</span></td><td>${escapeHtml(payment.studentName)}</td><td>${escapeHtml(payment.method)}</td><td>${formatDate(payment.paidAt)}</td><td><strong class="balance-paid">${money(payment.amount)}</strong></td></tr>`).join('') : `<tr><td colspan="5"><div class="family-empty-row">School payment receipts will appear here.</div></td></tr>`;
    const familyActions = `${button('Download my records', 'export-family-records', 'secondary', 'download')}${button('Print family statement', 'print-report', 'primary', 'file')}${button('New enrollment', 'add-application', 'secondary', 'plus')}`;
    return `${pageHeading('FAMILY ACCOUNT', `Welcome, ${escapeHtml(state.profile.name.split(' ')[0] || 'family')}`, 'See enrollment progress, school fee balances, recorded payments, and document requirements.', familyActions)}
      <div class="preview-banner family-preview-banner"><span class="banner-icon">${icon('shield', 17)}</span><span><strong>Family portal preview</strong><small>This page filters records using the email entered in preview settings. It is not a real sign-in or secure access boundary; do not enter real student data.</small></span></div>
      <section class="metric-grid family-metrics">${metric('Linked applications', linkedRecords.length, 'Applications matched to this preview email', 'inbox', 'violet')}${metric('Enrolled students', children.length, 'Approved student records', 'users', 'green')}${metric('Awaiting review', linkedRecords.filter(item => item.status === 'PENDING_REVIEW').length, 'Submitted to the school', 'clock', 'amber')}${metric('Fees outstanding', money(totalDue), 'Across linked student records', 'fees', 'blue')}</section>
      <div class="family-records-grid">${cards}</div>
      <section class="panel table-panel family-receipts-panel"><div class="panel-heading"><div><h2>Payment history</h2><p>Payments entered and receipted by the school</p></div><span class="panel-tag">${payments.length} receipts</span></div><div class="table-scroll"><table><thead><tr><th>RECEIPT</th><th>STUDENT</th><th>METHOD</th><th>PAID ON</th><th>AMOUNT</th></tr></thead><tbody>${receiptRows}</tbody></table></div></section>`;
  }

  function metric(label, value, note, glyph, tone) {
    const displayValue = typeof value === 'number' ? value.toLocaleString() : String(value);
    return `<article class="metric-card"><div class="metric-card-top"><span class="metric-symbol ${tone}">${icon(glyph, 18)}</span><span class="metric-spark">${icon('spark', 15)}</span></div><div class="metric-label">${label}</div><div class="metric-value">${escapeHtml(displayValue)}</div><div class="metric-note">${escapeHtml(note)}</div></article>`;
  }

  function renderActivityChart() {
    const now = new Date();
    const months = [];
    for (let offset = 5; offset >= 0; offset--) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      months.push({ date, label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date), applications: 0, approved: 0 });
    }
    for (const application of state.applications) {
      const submitted = new Date(application.submittedAt);
      const month = months.find(item => item.date.getMonth() === submitted.getMonth() && item.date.getFullYear() === submitted.getFullYear());
      if (month) month.applications++;
      if (application.status === 'APPROVED' && application.reviewedAt) {
        const reviewed = new Date(application.reviewedAt);
        const approvedMonth = months.find(item => item.date.getMonth() === reviewed.getMonth() && item.date.getFullYear() === reviewed.getFullYear());
        if (approvedMonth) approvedMonth.approved++;
      }
    }
    const max = Math.max(1, ...months.flatMap(month => [month.applications, month.approved]));
    return `<div class="chart-legend"><span><i class="legend-dot violet"></i>Applications</span><span><i class="legend-dot green"></i>Approved</span></div><div class="activity-chart paired-chart" role="img" aria-label="Applications and approvals by month, based on records saved in this browser">${months.map(month => {
      const applicationHeight = month.applications ? Math.max(9, Math.round((month.applications / max) * 100)) : 3;
      const approvedHeight = month.approved ? Math.max(9, Math.round((month.approved / max) * 100)) : 3;
      return `<div class="chart-column"><div class="paired-bars"><span class="bar-fill applications-bar" style="height:${applicationHeight}%" title="${month.applications} applications"></span><span class="bar-fill approved-bar" style="height:${approvedHeight}%" title="${month.approved} approvals"></span></div><small>${month.label}</small></div>`;
    }).join('')}</div>${state.applications.length ? '' : `<div class="chart-caption">Your monthly activity will appear here when you add applications.</div>`}`;
  }

  function renderStatusBreakdown(pending, approved, rejected) {
    const total = state.applications.length || 1;
    const values = [
      ['Pending review', pending, 'violet', 'PENDING_REVIEW'],
      ['Approved', approved, 'green', 'APPROVED'],
      ['Rejected', rejected, 'rose', 'REJECTED']
    ];
    return `<div class="status-breakdown">${values.map(([label, value, color, status]) => `<button class="breakdown-row" type="button" data-route="applications" data-filter-route="${status}"><span class="breakdown-label"><i class="legend-dot ${color}"></i>${label}</span><span class="breakdown-track"><i class="breakdown-fill ${color}" style="width:${Math.round(value / total * 100)}%"></i></span><strong>${value}</strong></button>`).join('')}</div><div class="breakdown-total"><span>Total applications</span><strong>${state.applications.length}</strong></div>`;
  }

  function renderGradeDonut() {
    const students = approvedStudents();
    const counts = [...new Set(students.map(item => item.grade || 'Unassigned'))]
      .map(grade => ({ grade, count: students.filter(item => (item.grade || 'Unassigned') === grade).length }))
      .sort((a, b) => b.count - a.count).slice(0, 5);
    const colors = ['#6f64e4', '#9b91f4', '#61c7ad', '#f2be68', '#78a9ee'];
    let cursor = 0;
    const stops = counts.map((item, index) => {
      const start = cursor;
      cursor += students.length ? item.count / students.length * 100 : 0;
      return `${colors[index]} ${start}% ${cursor}%`;
    }).join(', ');
    const legend = counts.length
      ? counts.map((item, index) => `<div><span><i style="--legend-color:${colors[index]}"></i>${escapeHtml(item.grade)}</span><strong>${item.count}</strong></div>`).join('')
      : `<p class="chart-caption">Approved students will appear by grade here.</p>`;
    return `<div class="grade-donut-wrap"><div class="grade-donut" style="--donut-stops:${stops || '#eceef4 0% 100%'}"><div><strong>${students.length.toLocaleString()}</strong><small>students</small></div></div><div class="grade-legend">${legend}</div></div>`;
  }

  function renderFeeOverview() {
    const totals = feeTotals();
    const percent = totals.billed ? Math.min(100, Math.round(totals.collected / totals.billed * 100)) : 0;
    const recent = [...state.feePayments].sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt)).slice(0, 4);
    const rows = recent.map(payment => {
      const student = state.applications.find(item => item.id === payment.studentId);
      return `<div class="recent-payment-row"><span class="payment-avatar">${icon('check', 15)}</span><span><strong>${escapeHtml(student?.fullName || 'Student record')}</strong><small>${escapeHtml(payment.method)} · ${formatDate(payment.paidAt)}</small></span><b>${money(payment.amount)}</b></div>`;
    }).join('');
    return `<div class="fee-overview-content"><div class="fee-progress-card"><div class="fee-progress-ring" style="--progress:${percent}%"><span><strong>${percent}%</strong><small>collected</small></span></div><div class="fee-progress-copy"><strong>${money(totals.collected)} <small>collected</small></strong><span>${money(totals.due)} outstanding from ${money(totals.billed)} billed</span><button type="button" class="text-action" data-route="fees">Manage fees ${icon('arrow', 14)}</button></div></div><div class="recent-payments"><div class="recent-payments-title">Recent payments</div>${rows || `<div class="fee-empty-small">Payments will appear here when recorded.</div>`}</div></div>`;
  }

  function filteredApplications(statusFilter = applicationFilter, source = state.applications) {
    const query = searchText.trim().toLowerCase();
    return [...source].filter(application => {
      const matchesStatus = statusFilter === 'ALL' || application.status === statusFilter;
      const text = [application.fullName, application.applicationNumber, application.grade, application.studentEmail, application.guardianName, application.guardianPhone, application.guardianEmail].join(' ').toLowerCase();
      return matchesStatus && (!query || text.includes(query));
    }).sort((left, right) => new Date(right.submittedAt) - new Date(left.submittedAt));
  }

  function renderApplications() {
    if (!canManageApplications()) return restrictedPage('Application review is limited to administrators and admissions staff.');
    const records = filteredApplications();
    const filters = [['ALL', 'All applications'], ['PENDING_REVIEW', 'Pending'], ['APPROVED', 'Approved'], ['REJECTED', 'Rejected']];
    const actions = `${button('Export CSV', 'export-csv', 'secondary', 'download')}${button('New application', 'add-application', 'primary', 'plus')}`;
    return `${pageHeading('ADMISSIONS', 'Applications', 'Review enrollment requests and keep each decision up to date.', actions)}
      <div class="preview-banner compact-banner"><span class="banner-icon">${icon('clock', 17)}</span><span><strong>Local review queue</strong><small>Approvals and rejections are saved in this browser only.</small></span></div>
      <section class="panel table-panel"><div class="application-toolbar"><div class="filter-tabs" role="group" aria-label="Filter applications">${filters.map(([value, label]) => `<button type="button" class="filter-tab ${applicationFilter === value ? 'selected' : ''}" data-action="set-filter" data-filter="${value}">${label}${value === 'PENDING_REVIEW' ? `<span>${countStatus(value)}</span>` : ''}</button>`).join('')}</div><label class="table-search">${icon('search', 16)}<input type="search" id="applicationsSearch" value="${escapeHtml(searchText)}" placeholder="Search applicants"></label></div>
        <div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>APPLICATION ID</th><th>GRADE</th><th>SUBMITTED</th><th>STATUS</th><th></th></tr></thead><tbody>${applicationRows(records)}</tbody></table></div>
        <div class="table-foot"><span>Showing ${records.length} of ${state.applications.length} applications</span><span>Sorted by newest first</span></div></section>`;
  }

  function renderStudents() {
    if (activeRole() === 'TEACHER') return renderClasses(true);
    const students = filteredApplications('APPROVED');
    return `${pageHeading('STUDENT RECORDS', 'Students', 'Approved enrollments become searchable student records.', `${button('Export CSV', 'export-students', 'secondary', 'download')}${button('New application', 'add-application', 'primary', 'plus')}`)}
      <section class="panel table-panel"><div class="application-toolbar"><div><strong class="toolbar-title">${students.length} enrolled ${students.length === 1 ? 'student' : 'students'}</strong><small class="toolbar-subtitle">Showing approved applications</small></div><label class="table-search">${icon('search', 16)}<input type="search" id="studentsSearch" value="${escapeHtml(searchText)}" placeholder="Search students"></label></div>
        <div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>RECORD ID</th><th>GRADE</th><th>GUARDIAN</th><th>PHONE</th><th></th></tr></thead><tbody>${students.length ? students.map(application => `<tr><td>${studentCell(application)}</td><td><span class="record-id">${escapeHtml(application.applicationNumber)}</span></td><td>${escapeHtml(application.grade)}</td><td>${escapeHtml(application.guardianName)}</td><td>${escapeHtml(application.guardianPhone)}</td><td><button class="icon-action" type="button" data-action="view-application" data-id="${escapeHtml(application.id)}" aria-label="Open ${escapeHtml(application.fullName)}">${icon('eye', 17)}</button></td></tr>`).join('') : `<tr><td colspan="6"><div class="table-empty"><span class="empty-icon">${icon('users', 22)}</span><strong>No approved student records yet</strong><small>Approve an application to add its student here.</small><button class="text-action" data-route="applications" type="button">Open applications ${icon('arrow', 14)}</button></div></td></tr>`}</tbody></table></div>
      </section>`;
  }

  function renderFees() {
    if (!canManageFees()) return restrictedPage('School fee records are available to the administrator in this preview.');
    const totals = feeTotals();
    const charges = [...state.feeCharges].sort((a, b) => String(a.dueDate || '').localeCompare(String(b.dueDate || '')));
    const payments = [...state.feePayments].sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
    const chargeRows = charges.length ? charges.map(charge => {
      const student = state.applications.find(item => item.id === charge.studentId);
      const paid = chargePaid(charge.id);
      const balance = chargeBalance(charge);
      const overdue = balance > 0 && charge.dueDate && charge.dueDate < localDateString();
      return `<tr><td><span class="person-cell"><span class="person-avatar lavender">${escapeHtml(initials(student?.fullName || 'S'))}</span><span><strong>${escapeHtml(student?.fullName || 'Student record')}</strong><small>${escapeHtml(student?.applicationNumber || '')}</small></span></span></td><td><strong>${escapeHtml(charge.category)}</strong><small class="cell-subline">${escapeHtml(charge.term || '')}</small></td><td>${escapeHtml(student?.grade || '—')}</td><td>${formatDate(charge.dueDate, { timeZone: 'UTC' })}</td><td>${money(charge.amount)}</td><td>${money(paid)}</td><td><strong class="${balance > 0 ? 'balance-due' : 'balance-paid'}">${money(balance)}</strong></td><td>${overdue ? '<span class="fee-status overdue">Overdue</span>' : balance > 0 ? '<span class="fee-status due">Due</span>' : '<span class="fee-status paid">Paid</span>'}</td><td>${balance > 0 ? `<button class="text-action" type="button" data-action="record-payment" data-charge-id="${escapeHtml(charge.id)}">Record payment</button>` : '<span class="muted-cell">Complete</span>'}</td></tr>`;
    }).join('') : `<tr><td colspan="9"><div class="table-empty"><span class="empty-icon">${icon('fees', 22)}</span><strong>No fee charges yet</strong><small>Create a charge against an approved student to begin the ledger.</small></div></td></tr>`;
    const paymentRows = payments.length ? payments.map(payment => {
      const student = state.applications.find(item => item.id === payment.studentId);
      const charge = state.feeCharges.find(item => item.id === payment.chargeId);
      return `<tr><td><span class="record-id">${escapeHtml(payment.receiptNumber)}</span></td><td>${escapeHtml(student?.fullName || 'Student record')}</td><td>${escapeHtml(charge?.category || 'Fee payment')}</td><td>${escapeHtml(payment.method)}</td><td>${formatDate(payment.paidAt)}</td><td><strong class="balance-paid">${money(payment.amount)}</strong></td></tr>`;
    }).join('') : `<tr><td colspan="6"><div class="table-empty"><span class="empty-icon">${icon('check', 22)}</span><strong>No payments recorded</strong><small>Payments you enter will appear in this receipt ledger.</small></div></td></tr>`;
    const actions = `${button('Export fee ledger', 'export-fees', 'secondary', 'download')}${button('Add fee charge', 'add-fee-charge', 'primary', 'plus')}${button('Record payment', 'add-fee-payment', 'secondary', 'fees')}`;
    return `${pageHeading('SCHOOL FINANCE', 'School fees', 'Track fee charges, due dates, partial payments, and receipts.', actions)}
      <div class="preview-banner compact-banner"><span class="banner-icon">${icon('shield', 17)}</span><span><strong>Local fee ledger preview</strong><small>Financial entries stay in this browser until the school’s shared database is connected. Record only sample amounts here.</small></span></div>
      <section class="metric-grid fee-metrics">${metric('Total billed', money(totals.billed), `${state.feeCharges.length} fee charges`, 'fees', 'violet')}${metric('Collected', money(totals.collected), `${state.feePayments.length} payment receipts`, 'check', 'green')}${metric('Outstanding', money(totals.due), 'Remaining student balances', 'clock', 'amber')}${metric('Overdue', money(totals.overdue), 'Past due date with balance', 'calendar', 'rose')}</section>
      <section class="panel table-panel fee-ledger-panel"><div class="panel-heading"><div><h2>Student fee ledger</h2><p>Each charge and its paid and remaining amounts</p></div><span class="panel-tag">${charges.length} charges</span></div><div class="table-scroll"><table><thead><tr><th>STUDENT</th><th>FEE ITEM / TERM</th><th>GRADE</th><th>DUE DATE</th><th>CHARGED</th><th>PAID</th><th>REMAINING</th><th>STATUS</th><th></th></tr></thead><tbody>${chargeRows}</tbody></table></div></section>
      <section class="panel table-panel payment-ledger-panel"><div class="panel-heading"><div><h2>Payment receipts</h2><p>Payment method, date, and receipt reference</p></div><button class="text-action" type="button" data-action="add-fee-payment">Record payment ${icon('arrow', 14)}</button></div><div class="table-scroll"><table><thead><tr><th>RECEIPT</th><th>STUDENT</th><th>FEE ITEM</th><th>METHOD</th><th>PAID ON</th><th>AMOUNT</th></tr></thead><tbody>${paymentRows}</tbody></table></div></section>`;
  }

  function openFeeChargeForm() {
    if (!canManageFees()) return;
    const students = approvedStudents();
    if (!students.length) { showToast('No approved students yet', 'Approve an enrollment before creating its fee record.', 'error'); return; }
    const studentOptions = students.map(student => `<option value="${escapeHtml(student.id)}">${escapeHtml(student.fullName)} · ${escapeHtml(student.grade)} · ${escapeHtml(student.applicationNumber)}</option>`).join('');
    const categories = ['Tuition fee', 'Admission fee', 'Transport fee', 'Examination fee', 'Books and materials', 'Uniform', 'Other'];
    const body = `<form id="feeChargeForm"><div class="form-grid"><label class="field wide-field">Student <b>*</b><select name="studentId" required><option value="">Select an approved student</option>${studentOptions}</select></label><label class="field">Fee item <b>*</b><select name="category" required>${categories.map(item => `<option>${item}</option>`).join('')}</select></label><label class="field">Term or academic period<input name="term" maxlength="40" value="${escapeHtml(state.school.year)}" placeholder="e.g. Term 1"></label><label class="field">Amount (${escapeHtml(state.school.currency)}) <b>*</b><input name="amount" type="number" required min="0.01" max="100000000" step="0.01" inputmode="decimal" placeholder="0.00"></label><label class="field">Due date <b>*</b><input name="dueDate" type="date" required value="${localDateString()}"></label><label class="field wide-field">Note<input name="note" maxlength="160" placeholder="Optional billing note"></label></div></form>`;
    const footer = `<button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" form="feeChargeForm" class="button primary">Save fee charge ${icon('check', 15)}</button>`;
    openModal(modalFrame('Add a fee charge', 'Create an itemized fee record for an approved student.', body, footer));
  }

  function openFeePaymentForm(chargeId = '') {
    if (!canManageFees()) return;
    const charges = state.feeCharges.filter(charge => chargeBalance(charge) > 0);
    if (!charges.length) { showToast('Nothing is due', 'Add an approved student fee charge before recording payment.'); return; }
    const options = charges.map(charge => {
      const student = state.applications.find(item => item.id === charge.studentId);
      return `<option value="${escapeHtml(charge.id)}" ${charge.id === chargeId ? 'selected' : ''}>${escapeHtml(student?.fullName || 'Student')} · ${escapeHtml(charge.category)} · ${money(chargeBalance(charge))} due</option>`;
    }).join('');
    const methods = ['Cash', 'UPI', 'Bank transfer', 'Card', 'Cheque', 'Other'];
    const body = `<form id="feePaymentForm"><div class="form-grid"><label class="field wide-field">Outstanding charge <b>*</b><select name="chargeId" required><option value="">Select fee charge</option>${options}</select></label><label class="field">Amount received (${escapeHtml(state.school.currency)}) <b>*</b><input name="amount" type="number" required min="0.01" max="100000000" step="0.01" inputmode="decimal" placeholder="0.00"></label><label class="field">Payment method <b>*</b><select name="method" required>${methods.map(item => `<option>${item}</option>`).join('')}</select></label><label class="field">Payment date <b>*</b><input name="paidDate" type="date" required max="${localDateString()}" value="${localDateString()}"></label><label class="field">External reference<input name="reference" maxlength="80" placeholder="Optional transaction ID"></label></div><p class="dialog-hint">The amount cannot exceed the remaining balance. A receipt reference will be created for this browser record.</p></form>`;
    const footer = `<button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" form="feePaymentForm" class="button primary">Save payment and receipt ${icon('check', 15)}</button>`;
    openModal(modalFrame('Record a payment', 'Add a payment against an existing school fee charge.', body, footer));
  }

  function handleFeeChargeForm(form) {
    if (!canManageFees() || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const student = approvedStudents().find(item => item.id === values.studentId);
    const amount = Math.round(Number(values.amount) * 100) / 100;
    if (!student || !Number.isFinite(amount) || amount <= 0) { showToast('Check the fee details', 'Choose an approved student and enter an amount above zero.', 'error'); return; }
    state.feeCharges.push({ id: makeId(), studentId: student.id, category: values.category, term: values.term.trim(), amount, dueDate: values.dueDate, note: values.note.trim(), createdAt: new Date().toISOString(), createdBy: state.profile.name });
    closeModal();
    if (saveState()) showToast('Fee charge saved', `${values.category} was added for ${student.fullName}.`);
  }

  function handleFeePaymentForm(form) {
    if (!canManageFees() || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const charge = state.feeCharges.find(item => item.id === values.chargeId);
    const amount = Math.round(Number(values.amount) * 100) / 100;
    const balance = charge ? chargeBalance(charge) : 0;
    if (!charge || !Number.isFinite(amount) || amount <= 0 || amount > balance + 0.001) {
      showToast('Payment exceeds the balance', `The payment must be greater than zero and no more than ${money(balance)}.`, 'error');
      return;
    }
    const year = new Date().getFullYear();
    state.feePayments.push({ id: makeId(), receiptNumber: `FEE-${year}-${String(state.feeSequence++).padStart(5, '0')}`, chargeId: charge.id, studentId: charge.studentId, amount, method: values.method, reference: values.reference.trim(), paidAt: new Date(`${values.paidDate}T12:00:00`).toISOString(), recordedAt: new Date().toISOString(), recordedBy: state.profile.name });
    closeModal();
    if (saveState()) showToast('Payment recorded', `Receipt ${state.feePayments[state.feePayments.length - 1].receiptNumber} was saved in this browser.`);
  }

  function renderClasses(teacherView = false) {
    const classes = state.classes;
    const totalSeats = classes.reduce((sum, item) => sum + Number(item.capacity || 0), 0);
    const assignedStudents = state.applications.filter(item => item.status === 'APPROVED' && item.classId).length;
    const actions = isAdministrator() ? button('Add class or section', 'add-class', 'primary', 'plus') : '';
    return `${pageHeading('SCHOOL STRUCTURE', teacherView ? 'My class lists' : 'Classes & sections', teacherView ? 'Class access depends on the school’s staff permissions.' : 'Set up grade sections and keep an eye on planned capacity.', actions)}
      ${teacherView ? `<div class="preview-banner"><span class="banner-icon">${icon('shield', 17)}</span><span><strong>Teacher view</strong><small>Only classes assigned by the school will be available in a connected workspace.</small></span></div>` : `<section class="metric-grid class-metrics">${metric('Sections', classes.length, 'Created in this browser', 'classroom', 'violet')}${metric('Seat capacity', totalSeats, 'Across configured sections', 'users', 'blue')}${metric('Students placed', assignedStudents, 'Approved and assigned', 'check', 'green')}${metric('Unassigned approvals', Math.max(0, countStatus('APPROVED') - assignedStudents), 'Ready for class placement', 'clock', 'amber')}</section>`}
      <section class="panel class-panel"><div class="panel-heading"><div><h2>${teacherView ? 'Assigned sections' : 'Class directory'}</h2><p>${teacherView ? 'Your assigned classes will appear here after school setup.' : 'Capacity and assignment details for each class'}</p></div></div>${classes.length ? `<div class="class-grid">${classes.map(item => `<article class="class-card"><div class="class-card-top"><span class="class-icon">${icon('classroom', 20)}</span>${isAdministrator() ? `<button class="icon-action" type="button" data-action="edit-class" data-id="${escapeHtml(item.id)}" aria-label="Edit ${escapeHtml(item.name)}">${icon('edit', 16)}</button>` : ''}</div><h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.grade)}</p><div class="class-capacity"><span>Capacity</span><strong>${Number(item.capacity) || 0}</strong></div><div class="capacity-bar"><i style="width:${Math.min(100, Math.round((Number(item.enrolled || 0) / Math.max(1, Number(item.capacity))) * 100))}%"></i></div><small>${Number(item.enrolled || 0)} students · ${escapeHtml(item.teacher || 'Teacher not assigned')}</small></article>`).join('')}</div>` : `<div class="empty-state"><span class="empty-icon">${icon('classroom', 23)}</span><h3>No classes set up yet</h3><p>Add grades and sections to organize student placements.</p>${isAdministrator() ? button('Create first class', 'add-class', 'primary', 'plus') : ''}</div>`}</section>`;
  }

  function renderDocuments() {
    return `${pageHeading('STUDENT FILES', 'Documents', 'Keep admission records organized and check which files are still needed.')}
      <div class="preview-banner"><span class="banner-icon">${icon('shield', 17)}</span><span><strong>Secure file storage is not connected</strong><small>This web preview does not upload or store document contents. Connect a school server before handling real student files.</small></span></div>
      <section class="panel document-panel"><div class="document-placeholder"><span class="document-art">${icon('folder', 26)}</span><h2>Document workspace</h2><p>Once secure school storage is configured, staff can attach birth certificates, transfer records, and other enrollment files to student applications.</p><button class="button secondary" type="button" data-route="applications">Review applications ${icon('arrow', 15)}</button></div></section>`;
  }

  function renderReports() {
    const approved = state.applications.filter(item => item.status === 'APPROVED');
    const byGrade = Array.from({ length: 12 }, (_, index) => ({ grade: `Grade ${index + 1}`, count: approved.filter(item => item.grade === `Grade ${index + 1}`).length }));
    const maximum = Math.max(1, ...byGrade.map(item => item.count));
    return `${pageHeading('SCHOOL REPORTING', 'Reports', 'Enrollment summaries calculated from records in this browser.', `${button('Download CSV', 'export-csv', 'primary', 'download')}${button('Print report', 'print-report', 'secondary', 'file')}`)}
      <div class="preview-banner"><span class="banner-icon">${icon('chart', 17)}</span><span><strong>Preview report</strong><small>Totals use only this browser’s saved records. They are not school-wide until a shared database is connected.</small></span></div>
      <section class="metric-grid report-metrics">${metric('Applications', state.applications.length, 'All statuses', 'inbox', 'violet')}${metric('Pending review', countStatus('PENDING_REVIEW'), 'Awaiting decision', 'clock', 'amber')}${metric('Approved', countStatus('APPROVED'), 'Enrolled students', 'check', 'green')}${metric('Rejected', countStatus('REJECTED'), 'Not approved', 'close', 'rose')}</section>
      <section class="panel report-panel"><div class="panel-heading"><div><h2>Approved students by grade</h2><p>Class distribution for current local records</p></div></div><div class="grade-bars">${byGrade.map(item => `<div class="grade-bar-row"><span>${item.grade}</span><div class="grade-bar-track"><i style="width:${Math.round(item.count / maximum * 100)}%"></i></div><strong>${item.count}</strong></div>`).join('')}</div></section>`;
  }

  function renderStaffDirectory() {
    const members = [...state.staffMembers].sort((a, b) => a.name.localeCompare(b.name));
    const activeCount = members.filter(member => member.active !== false).length;
    const rows = members.length ? members.map(member => {
      const isCurrent = member.id === state.profile.staffMemberId;
      return `<tr><td><span class="person-cell"><span class="person-avatar ${avatarColor(member.name)}">${escapeHtml(initials(member.name))}</span><span><strong>${escapeHtml(member.name)}</strong><small>${escapeHtml(member.title || 'School staff')}</small></span></span></td><td>${escapeHtml(member.email || 'Email not added')}</td><td>${escapeHtml(member.phone || '—')}</td><td><span class="staff-role-pill">${escapeHtml(roleNames[member.role] || 'Staff')}</span></td><td><span class="staff-status-pill ${member.active === false ? 'inactive' : 'active'}"><i></i>${member.active === false ? 'Suspended' : 'Active'}</span></td><td>${formatDate(member.createdAt)}</td><td class="staff-row-actions"><button class="icon-action" type="button" data-action="edit-staff" data-id="${escapeHtml(member.id)}" aria-label="Edit ${escapeHtml(member.name)}">${icon('edit', 16)}</button><button class="text-action staff-toggle-action" type="button" data-action="toggle-staff" data-id="${escapeHtml(member.id)}" ${isCurrent ? 'disabled title="You cannot suspend your own administrator account"' : ''}>${member.active === false ? 'Restore' : 'Suspend'}</button></td></tr>`;
    }).join('') : `<tr><td colspan="7"><div class="table-empty"><span class="empty-icon">${icon('users', 22)}</span><strong>No staff profiles yet</strong><small>Add a staff profile to preview the school access directory.</small></div></td></tr>`;
    return `<section class="panel staff-directory-panel"><div class="panel-heading"><div><h2>Staff members</h2><p>${activeCount} active · ${members.length} total profiles</p></div>${button('Add staff member', 'add-staff', 'primary', 'plus')}</div><div class="preview-banner staff-preview-note"><span class="banner-icon">${icon('shield', 16)}</span><span><strong>Staff directory preview</strong><small>These profiles are saved only in this browser. Adding a member here does not create a login, send an invitation, or enforce permissions.</small></span></div><div class="table-scroll"><table><thead><tr><th>STAFF MEMBER</th><th>EMAIL</th><th>PHONE</th><th>ROLE</th><th>ACCESS</th><th>ADDED</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
  }

  function renderSettings() {
    const canAdmin = isAdministrator();
    return `${pageHeading('WORKSPACE PREFERENCES', 'Account & settings', 'Update your local workspace profile and school details.')}
      <div class="settings-grid">
        <section class="panel settings-panel"><div class="panel-heading"><div><h2>Workspace profile</h2><p>Local preview profile for this browser</p></div><span class="profile-avatar large-avatar">${escapeHtml(initials(state.profile.name))}</span></div>
          <form id="workspaceForm" class="settings-form"><div class="form-grid"><label class="field">School name<input name="schoolName" required maxlength="100" value="${escapeHtml(state.school.name)}"></label><label class="field">Academic year<input name="academicYear" required maxlength="20" value="${escapeHtml(state.school.year)}"></label><label class="field">Fee currency<select name="currency">${[['INR','Indian rupee (INR)'],['USD','US dollar (USD)'],['GBP','Pound sterling (GBP)'],['EUR','Euro (EUR)'],['AED','UAE dirham (AED)']].map(([code,label]) => `<option value="${code}" ${(state.school.currency || 'INR') === code ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label class="field">Your display name<input name="profileName" required maxlength="80" value="${escapeHtml(state.profile.name)}"></label><label class="field">Account email<input name="accountEmail" type="email" maxlength="254" value="${escapeHtml(state.profile.email || '')}" placeholder="Used to match family preview records"></label><label class="field">Family account type<select name="familyType"><option value="GUARDIAN" ${(state.profile.familyType || 'GUARDIAN') === 'GUARDIAN' ? 'selected' : ''}>Parent / guardian</option><option value="STUDENT" ${state.profile.familyType === 'STUDENT' ? 'selected' : ''}>Student</option></select></label><label class="field">Preview as role<select name="role"><option value="ADMIN" ${activeRole() === 'ADMIN' ? 'selected' : ''}>Administrator</option><option value="ADMISSIONS" ${activeRole() === 'ADMISSIONS' ? 'selected' : ''}>Admissions staff</option><option value="TEACHER" ${activeRole() === 'TEACHER' ? 'selected' : ''}>Teacher</option><option value="FAMILY" ${activeRole() === 'FAMILY' ? 'selected' : ''}>Parent / student family account</option></select></label></div><div class="local-warning">${icon('shield', 16)} <span>Role and email are preview selectors only. They do not sign you in or securely restrict access. Real accounts need school authentication and server-enforced permissions.</span></div><button class="button primary" type="submit">Save workspace settings</button></form>
        </section>
        <section class="panel preferences-panel"><div class="panel-heading"><div><h2>Preferences</h2><p>Choose how this browser behaves</p></div></div><label class="toggle-row"><span><strong>Application reminders</strong><small>Show local notices when you update an application.</small></span><input type="checkbox" id="notificationsToggle" ${state.notifications ? 'checked' : ''}><i></i></label><div class="storage-note"><span class="storage-icon">${icon('folder', 18)}</span><span><strong>Browser-only storage</strong><small>These records do not sync to other computers.</small></span></div><button class="button secondary full-button" type="button" data-action="backup-json">Download data backup ${icon('download', 15)}</button><button class="button secondary full-button" type="button" data-action="restore-json">Restore a backup ${icon('upload', 15)}</button><input id="backupFileInput" type="file" accept="application/json,.json" hidden></section>
      </div>
      <section class="panel roles-panel"><div class="panel-heading"><div><h2>Account access roles</h2><p>Preview of the permissions planned for school and family accounts</p></div><span class="role-preview-pill">${icon('shield', 14)} Preview roles</span></div><div class="role-table-wrap"><table class="role-table"><thead><tr><th>ROLE</th><th>APPLICATIONS</th><th>STUDENT RECORDS</th><th>FEE LEDGER</th><th>STAFF ACCESS</th><th>CLASSES</th></tr></thead><tbody><tr><td><strong>Administrator</strong><small>Full school control</small></td><td>Review &amp; manage</td><td>All records</td><td>Manage</td><td>Manage staff and roles</td><td>Manage</td></tr><tr><td><strong>Admissions staff</strong><small>Enrollment workflow</small></td><td>Create &amp; review</td><td>Admissions records</td><td>No</td><td>No</td><td>Read</td></tr><tr><td><strong>Teacher</strong><small>Teaching staff</small></td><td>No access</td><td>Assigned class only</td><td>No</td><td>No</td><td>Assigned classes</td></tr><tr><td><strong>Parent / guardian</strong><small>Family portal</small></td><td>Submit and track linked children</td><td>Verified linked students</td><td>View linked bills and receipts</td><td>No</td><td>View linked children</td></tr><tr><td><strong>Student</strong><small>Student portal</small></td><td>Submit own and track status</td><td>Own record only</td><td>View own bills and receipts</td><td>No</td><td>View own class details</td></tr></tbody></table></div></section>
      ${canAdmin ? renderStaffDirectory() : ''}
      ${canAdmin ? `<section class="panel danger-panel"><div><h2>Local workspace data</h2><p>Clear applications and settings stored by this browser. Export a backup first if you want to keep a copy.</p></div><button class="button danger-button" type="button" data-action="clear-data">Clear local data</button></section>` : ''}`;
  }

  function restrictedPage(message) {
    return `<section class="panel empty-state restricted"><span class="empty-icon">${icon('shield', 25)}</span><h2>Administrator access required</h2><p>${escapeHtml(message)}</p><button class="button secondary" type="button" data-route="overview">Return to overview</button></section>`;
  }

  function render() {
    updateShell();
    if (isFamilyRole() && !['family', 'settings'].includes(route)) route = 'family';
    if (!isFamilyRole() && route === 'family') route = 'overview';
    const renderers = { overview: renderOverview, applications: renderApplications, students: renderStudents, family: renderFamilyPortal, classes: () => renderClasses(activeRole() === 'TEACHER'), fees: renderFees, documents: renderDocuments, reports: renderReports, settings: renderSettings };
    if (!renderers[route]) route = 'overview';
    pageContent.innerHTML = renderers[route]();
    $('#breadcrumbCurrent').textContent = routeNames[route];
    $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.route === route));
    globalSearch.value = searchText;
  }

  function hydrateStaticIcons() {
    $$('[data-icon]').forEach(element => {
      element.innerHTML = icon(element.dataset.icon, 18);
    });
  }

  function updateShell() {
    $('#schoolName').textContent = state.school.name || 'My School';
    $('#schoolYear').textContent = `Academic year ${state.school.year || '—'}`;
    $('#schoolAvatar').textContent = initials(state.school.name);
    $('#profileName').textContent = state.profile.name;
    $('#profileRole').textContent = activeRole() === 'FAMILY' ? (state.profile.familyType === 'STUDENT' ? 'Student account' : 'Parent / guardian') : roleNames[activeRole()] || roleNames.ADMIN;
    $('#profileAvatar').textContent = initials(state.profile.name);
    $('#topAvatar').textContent = initials(state.profile.name);
    $('#pendingBadge').textContent = String(countStatus('PENDING_REVIEW'));
    const teacher = activeRole() === 'TEACHER';
    const family = isFamilyRole();
    $('.global-search').hidden = family;
    $$('.nav-item').forEach(item => {
      const itemRoute = item.dataset.route;
      item.hidden = family ? !['family', 'settings'].includes(itemRoute) : itemRoute === 'family' || (teacher && ['applications', 'students', 'fees', 'documents', 'reports'].includes(itemRoute)) || (itemRoute === 'fees' && !canManageFees());
    });
  }

  function navigate(nextRoute) {
    if (!routeNames[nextRoute]) return;
    if (isFamilyRole() && !['family', 'settings'].includes(nextRoute)) { showToast('Family portal access', 'Family accounts can view their portal and account settings only.'); return; }
    if (!isFamilyRole() && nextRoute === 'family') { showToast('Open family preview', 'Select Parent / student in preview roles to view the family portal.'); return; }
    if (activeRole() === 'TEACHER' && nextRoute === 'students') nextRoute = 'classes';
    if (activeRole() === 'TEACHER' && ['applications', 'documents', 'reports'].includes(nextRoute)) {
      showToast('Restricted in this role', 'The school administrator manages access for this section.', 'error');
      return;
    }
    if (nextRoute === 'fees' && !canManageFees()) { showToast('Administrator access required', 'Only the administrator can manage the fee ledger.'); return; }
    route = nextRoute;
    $('#sidebar').classList.remove('open');
    $('#sidebarScrim').classList.remove('visible');
    render();
    pageContent.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showToast(title, message, tone = 'success') {
    const element = document.createElement('div');
    element.className = `toast ${tone === 'error' ? 'toast-error' : ''}`;
    element.innerHTML = `<span class="toast-icon">${icon(tone === 'error' ? 'close' : 'check', 16)}</span><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(message)}</small></span><button type="button" aria-label="Dismiss">${icon('close', 15)}</button>`;
    element.querySelector('button').addEventListener('click', () => element.remove());
    toastRegion.append(element);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.remove(), 4200);
  }

  function openModal(content) {
    modalHost.innerHTML = content;
    document.body.classList.add('modal-open');
    const firstInput = $('input,select,textarea,button', modalHost);
    if (firstInput) setTimeout(() => firstInput.focus(), 50);
  }

  function modalFrame(title, description, body, footer = '') {
    return `<div class="modal-backdrop" data-action="backdrop-close"><section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialogTitle"><header class="dialog-heading"><div><div class="eyebrow">ENROLLIA WORKSPACE</div><h2 id="dialogTitle">${title}</h2><p>${description}</p></div><button class="icon-action dialog-close" type="button" data-action="close-modal" aria-label="Close">${icon('close', 18)}</button></header>${body}${footer ? `<footer class="dialog-footer">${footer}</footer>` : ''}</section></div>`;
  }

  function closeModal() {
    modalHost.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  function openApplicationForm(id = '') {
    if (!canManageApplications() && !isFamilyRole()) return;
    if (isFamilyRole() && !String(state.profile.email || '').trim()) {
      showToast('Add an account email first', 'Open Account & settings and enter the email linked to this family preview.', 'error');
      return;
    }
    const item = id ? getApplication(id) : null;
    if (isFamilyRole() && item && (!familyApplications().some(entry => entry.id === item.id) || item.status !== 'PENDING_REVIEW')) {
      showToast('This application cannot be changed', 'Families can edit only their own pending application.');
      return;
    }
    const grades = Array.from({ length: 12 }, (_, index) => `Grade ${index + 1}`);
    const gradeOptions = `<option value="">Select grade</option>${grades.map(grade => `<option ${item?.grade === grade ? 'selected' : ''}>${grade}</option>`).join('')}`;
    const today = localDateString();
    const familyStudent = isFamilyRole() && state.profile.familyType === 'STUDENT';
    const formBody = `<form id="applicationForm" data-id="${escapeHtml(item?.id || '')}"><div class="form-section-label">STUDENT INFORMATION</div><div class="form-grid"><label class="field wide-field">Student full name <b>*</b><input name="fullName" required maxlength="100" autocomplete="off" value="${escapeHtml(item?.fullName || '')}" placeholder="Student's name"></label><label class="field">Date of birth <b>*</b><input type="date" name="dateOfBirth" required max="${today}" value="${escapeHtml(item?.dateOfBirth || '')}"></label><label class="field">Grade applying for <b>*</b><select name="grade" required>${gradeOptions}</select></label><label class="field">Student email<input name="studentEmail" type="email" maxlength="254" value="${escapeHtml(item?.studentEmail || (familyStudent ? state.profile.email : ''))}" placeholder="Optional student account email"></label><label class="field">Previous school<input name="previousSchool" maxlength="100" value="${escapeHtml(item?.previousSchool || '')}" placeholder="Optional"></label><label class="field">Gender<select name="gender"><option value="">Prefer not to say</option>${['Female', 'Male'].map(value => `<option ${item?.gender === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label></div><div class="form-section-label form-section-spaced">PARENT OR GUARDIAN</div><div class="form-grid"><label class="field">Guardian name <b>*</b><input name="guardianName" required maxlength="100" value="${escapeHtml(item?.guardianName || (isFamilyRole() && !familyStudent ? state.profile.name : ''))}" placeholder="Parent or guardian"></label><label class="field">Phone number <b>*</b><input name="guardianPhone" type="tel" required maxlength="24" value="${escapeHtml(item?.guardianPhone || '')}" placeholder="Contact number"></label><label class="field wide-field">Guardian email<input name="guardianEmail" type="email" maxlength="254" value="${escapeHtml(item?.guardianEmail || (isFamilyRole() && !familyStudent ? state.profile.email : ''))}" placeholder="name@example.com"></label></div></form>`;
    const footer = `<span class="required-note"><b>*</b> Required fields</span><button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" form="applicationForm" class="button primary">${item ? 'Save changes' : 'Create application'} ${icon('arrow', 15)}</button>`;
    openModal(modalFrame(item ? 'Edit application' : 'New student application', isFamilyRole() ? 'Submit enrollment details for review by the school.' : 'Enter the student and guardian details below.', formBody, footer));
  }

  function openApplicationDetails(id) {
    const item = getApplication(id);
    if (!item) return;
    const reviewActions = item.status === 'PENDING_REVIEW' && canManageApplications()
      ? `<button type="button" class="button danger-outline" data-action="decision" data-id="${escapeHtml(item.id)}" data-decision="REJECTED">Reject</button><button type="button" class="button success-button" data-action="decision" data-id="${escapeHtml(item.id)}" data-decision="APPROVED">Approve application ${icon('check', 15)}</button>` : '';
    const body = `<div class="detail-status-row">${statusTag(item.status)}<span class="record-id">${escapeHtml(item.applicationNumber)}</span></div><div class="detail-grid"><div class="detail-block"><small>STUDENT</small><strong>${escapeHtml(item.fullName)}</strong></div><div class="detail-block"><small>DATE OF BIRTH</small><strong>${formatDate(item.dateOfBirth, { timeZone: 'UTC' })}</strong></div><div class="detail-block"><small>GRADE APPLYING FOR</small><strong>${escapeHtml(item.grade)}</strong></div><div class="detail-block"><small>GENDER</small><strong>${escapeHtml(item.gender || 'Not provided')}</strong></div><div class="detail-block"><small>STUDENT EMAIL</small><strong>${escapeHtml(item.studentEmail || 'Not provided')}</strong></div><div class="detail-block"><small>PARENT OR GUARDIAN</small><strong>${escapeHtml(item.guardianName)}</strong></div><div class="detail-block"><small>PHONE</small><strong>${escapeHtml(item.guardianPhone)}</strong></div><div class="detail-block"><small>GUARDIAN EMAIL</small><strong>${escapeHtml(item.guardianEmail || 'Not provided')}</strong></div><div class="detail-block"><small>PREVIOUS SCHOOL</small><strong>${escapeHtml(item.previousSchool || 'Not provided')}</strong></div><div class="detail-block"><small>SUBMITTED</small><strong>${formatDate(item.submittedAt)}</strong></div>${item.reviewedAt ? `<div class="detail-block"><small>REVIEWED</small><strong>${formatDate(item.reviewedAt)} by ${escapeHtml(item.reviewedBy || 'Staff')}</strong></div>` : ''}</div><div class="local-warning">${icon('shield', 16)} <span>Preview record. Student details are stored only in this browser.</span></div>`;
    const footer = `${item.status === 'PENDING_REVIEW' && canManageApplications() ? `<button type="button" class="button secondary" data-action="edit-application" data-id="${escapeHtml(item.id)}">${icon('edit', 15)} Edit</button>` : ''}<button type="button" class="button secondary" data-action="close-modal">Close</button>${reviewActions}`;
    openModal(modalFrame('Application details', 'Review the enrollment record before making a decision.', body, footer));
  }

  function openDecisionConfirmation(id, decision) {
    const item = getApplication(id);
    if (!item || item.status !== 'PENDING_REVIEW') return;
    const approving = decision === 'APPROVED';
    const body = `<div class="confirm-card"><span class="confirm-icon ${approving ? 'approved-icon' : 'rejected-icon'}">${icon(approving ? 'check' : 'close', 20)}</span><div><strong>${approving ? 'Approve this application?' : 'Reject this application?'}</strong><p>${escapeHtml(item.fullName)} · ${escapeHtml(item.grade)}</p></div></div><p class="dialog-hint">${approving ? 'This will mark the application as approved in this browser.' : 'This will mark the application as rejected in this browser.'}</p>`;
    const footer = `<button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="button" class="button ${approving ? 'success-button' : 'danger-button'}" data-action="apply-decision" data-id="${escapeHtml(id)}" data-decision="${decision}">${approving ? 'Approve' : 'Reject'} application</button>`;
    openModal(modalFrame('Confirm decision', 'Please confirm this review decision.', body, footer));
  }

  function applyDecision(id, decision) {
    const item = getApplication(id);
    if (!item || item.status !== 'PENDING_REVIEW' || !canManageApplications()) return;
    item.status = decision;
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = state.profile.name;
    closeModal();
    if (saveState()) showToast('Decision saved', `${item.fullName} was ${decision === 'APPROVED' ? 'approved' : 'rejected'} in this browser.`);
  }

  function openStaffForm(id = '') {
    if (!isAdministrator()) return;
    const item = state.staffMembers.find(member => member.id === id);
    const editingSelf = item && item.id === state.profile.staffMemberId;
    const roleField = editingSelf
      ? `<input type="hidden" name="role" value="${escapeHtml(item.role)}"><div class="staff-form-note">Your administrator role is protected in this preview.</div>`
      : `<label class="field">Access role <b>*</b><select name="role" required>${[['ADMIN','Administrator'],['ADMISSIONS','Admissions staff'],['TEACHER','Teacher']].map(([role,label]) => `<option value="${role}" ${(item?.role || 'ADMISSIONS') === role ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`;
    const body = `<form id="staffForm" data-id="${escapeHtml(item?.id || '')}"><div class="form-grid"><label class="field">Full name <b>*</b><input name="name" required maxlength="100" value="${escapeHtml(item?.name || '')}" placeholder="Staff member name"></label><label class="field">Work email <b>*</b><input name="email" type="email" required maxlength="254" value="${escapeHtml(item?.email || '')}" placeholder="name@school.edu"></label><label class="field">Phone number<input name="phone" type="tel" maxlength="24" value="${escapeHtml(item?.phone || '')}" placeholder="Optional contact number"></label><label class="field">Job title<input name="title" maxlength="80" value="${escapeHtml(item?.title || '')}" placeholder="e.g. Admissions coordinator"></label>${roleField}</div><div class="local-warning">${icon('shield', 16)} <span>This creates or edits a local staff profile only. It does not create login credentials or send an invitation.</span></div></form>`;
    const footer = `<button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" form="staffForm" class="button primary">${item ? 'Save staff details' : 'Add staff profile'} ${icon('check', 15)}</button>`;
    openModal(modalFrame(item ? 'Edit staff member' : 'Add a staff member', 'Update their contact details and school access role.', body, footer));
  }

  function handleStaffForm(form) {
    if (!isAdministrator() || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const id = form.dataset.id;
    const email = values.email.trim().toLowerCase();
    const duplicate = state.staffMembers.some(member => member.id !== id && member.email.toLowerCase() === email);
    if (duplicate) {
      $('[name="email"]', form).setCustomValidity('A staff profile already uses this email.');
      form.reportValidity();
      $('[name="email"]', form).setCustomValidity('');
      return;
    }
    const existing = state.staffMembers.find(member => member.id === id);
    const record = { id: existing?.id || makeId(), name: values.name.trim().replace(/\s+/g, ' '), email, phone: values.phone.trim(), title: values.title.trim(), role: values.role || existing?.role || 'ADMISSIONS', active: existing?.active !== false, createdAt: existing?.createdAt || new Date().toISOString() };
    if (existing) Object.assign(existing, record);
    else state.staffMembers.push(record);
    if (record.id === state.profile.staffMemberId) {
      state.profile.name = record.name;
      state.profile.email = record.email;
    }
    closeModal();
    if (saveState()) showToast(existing ? 'Staff details updated' : 'Staff profile added', `${record.name}'s local profile was saved.`);
  }

  function toggleStaffStatus(id) {
    if (!isAdministrator()) return;
    const member = state.staffMembers.find(item => item.id === id);
    if (!member || member.id === state.profile.staffMemberId) return;
    const suspend = member.active !== false;
    const action = suspend ? 'suspend' : 'restore';
    if (!window.confirm(`Are you sure you want to ${action} ${member.name}'s local staff profile?`)) return;
    member.active = !suspend;
    if (saveState()) showToast(suspend ? 'Staff profile suspended' : 'Staff profile restored', `${member.name}'s preview access status was updated.`);
  }

  function openClassForm(id = '') {
    if (!isAdministrator()) return;
    const item = state.classes.find(entry => entry.id === id);
    const body = `<form id="classForm" data-id="${escapeHtml(item?.id || '')}"><div class="form-grid"><label class="field">Class name <b>*</b><input name="name" required maxlength="60" value="${escapeHtml(item?.name || '')}" placeholder="e.g. Grade 5 - A"></label><label class="field">Grade <b>*</b><select name="grade" required><option value="">Select grade</option>${Array.from({ length: 12 }, (_, index) => `Grade ${index + 1}`).map(grade => `<option ${item?.grade === grade ? 'selected' : ''}>${grade}</option>`).join('')}</select></label><label class="field">Teacher name<input name="teacher" maxlength="100" value="${escapeHtml(item?.teacher || '')}" placeholder="Optional"></label><label class="field">Seat capacity <b>*</b><input name="capacity" type="number" required min="1" max="200" value="${Number(item?.capacity || 40)}"></label></div></form>`;
    const footer = `<button type="button" class="button secondary" data-action="close-modal">Cancel</button><button type="submit" form="classForm" class="button primary">${item ? 'Save class' : 'Create class'}</button>`;
    openModal(modalFrame(item ? 'Edit class' : 'Add class or section', 'Set the class details and planned seat capacity.', body, footer));
  }

  function createApplicationNumber() {
    const year = new Date().getFullYear();
    const number = String(state.sequence++).padStart(4, '0');
    return `ENR-${year}-${number}`;
  }

  function handleApplicationForm(form) {
    if (!canManageApplications() && !isFamilyRole()) return;
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const name = values.fullName.trim().replace(/\s+/g, ' ');
    const dob = values.dateOfBirth;
    const digits = values.guardianPhone.replace(/\D/g, '');
    const currentId = form.dataset.id;
    const existing = currentId ? getApplication(currentId) : null;
    if (isFamilyRole() && (!String(state.profile.email || '').trim() || (existing && (!familyApplications().some(entry => entry.id === existing.id) || existing.status !== 'PENDING_REVIEW')))) {
      showToast('Family account cannot edit this record', 'Use the account linked to a pending application.', 'error');
      return;
    }
    const duplicate = state.applications.some(application => application.id !== currentId && application.fullName.toLowerCase() === name.toLowerCase() && application.dateOfBirth === dob);
    if (duplicate) { $('[name="fullName"]', form).setCustomValidity('An application for this name and birth date already exists.'); form.reportValidity(); $('[name="fullName"]', form).setCustomValidity(''); return; }
    if (new Date(`${dob}T00:00:00`) >= new Date(new Date().toDateString())) { $('[name="dateOfBirth"]', form).setCustomValidity('Enter a date of birth in the past.'); form.reportValidity(); $('[name="dateOfBirth"]', form).setCustomValidity(''); return; }
    if (digits.length < 7) { $('[name="guardianPhone"]', form).setCustomValidity('Enter a valid phone number.'); form.reportValidity(); $('[name="guardianPhone"]', form).setCustomValidity(''); return; }
    const record = {
      id: existing?.id || makeId(),
      applicationNumber: existing?.applicationNumber || createApplicationNumber(),
      fullName: name,
      dateOfBirth: dob,
      gender: values.gender,
      grade: values.grade,
      studentEmail: values.studentEmail.trim().toLowerCase(),
      previousSchool: values.previousSchool.trim(),
      guardianName: values.guardianName.trim().replace(/\s+/g, ' '),
      guardianPhone: values.guardianPhone.trim(),
      guardianEmail: values.guardianEmail.trim().toLowerCase(),
      portalAccountEmail: isFamilyRole() ? String(state.profile.email || '').trim().toLowerCase() : (existing?.portalAccountEmail || ''),
      portalAccountType: isFamilyRole() ? (state.profile.familyType || 'GUARDIAN') : (existing?.portalAccountType || ''),
      status: existing?.status || 'PENDING_REVIEW',
      submittedAt: existing?.submittedAt || new Date().toISOString(),
      reviewedAt: existing?.reviewedAt || '',
      reviewedBy: existing?.reviewedBy || '',
      classId: existing?.classId || ''
    };
    if (existing) Object.assign(existing, record);
    else state.applications.push(record);
    closeModal();
    if (saveState()) showToast(existing ? 'Application updated' : 'Application created', `${name} is now in the ${existing ? 'application records' : 'pending review queue'}.`);
  }

  function handleClassForm(form) {
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const name = values.name.trim();
    const id = form.dataset.id;
    const duplicate = state.classes.some(item => item.id !== id && item.name.toLowerCase() === name.toLowerCase());
    if (duplicate) { $('[name="name"]', form).setCustomValidity('A class with this name already exists.'); form.reportValidity(); $('[name="name"]', form).setCustomValidity(''); return; }
    const existing = state.classes.find(item => item.id === id);
    const record = { id: existing?.id || makeId(), name, grade: values.grade, teacher: values.teacher.trim(), capacity: Number(values.capacity), enrolled: existing?.enrolled || 0 };
    if (existing) Object.assign(existing, record); else state.classes.push(record);
    closeModal();
    if (saveState()) showToast(existing ? 'Class updated' : 'Class created', `${name} is ready in the class directory.`);
  }

  function toCsv(records) {
    const columns = [['Student', 'fullName'], ['Application ID', 'applicationNumber'], ['Date of birth', 'dateOfBirth'], ['Grade', 'grade'], ['Student email', 'studentEmail'], ['Guardian', 'guardianName'], ['Guardian phone', 'guardianPhone'], ['Guardian email', 'guardianEmail'], ['Status', 'status'], ['Submitted', 'submittedAt']];
    const quote = value => `"${String(value ?? '').replaceAll('"', '""').replaceAll('\n', ' ')}"`;
    return [columns.map(([label]) => quote(label)).join(','), ...records.map(record => columns.map(([, key]) => quote(key === 'status' ? statusName(record[key]) : record[key])).join(','))].join('\r\n');
  }

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv(records = sortedApplications(), name = 'enrollia-applications.csv') {
    download(name, toCsv(records), 'text/csv;charset=utf-8');
    showToast('CSV downloaded', `${records.length} application records were exported.`);
  }

  function exportFeeLedger() {
    const quote = value => `"${String(value ?? '').replaceAll('"', '""').replaceAll('\n', ' ')}"`;
    const rows = [['Type', 'Receipt or charge ID', 'Student', 'Fee item', 'Date', 'Amount', 'Currency', 'Payment method', 'External reference']];
    for (const charge of state.feeCharges) {
      const student = state.applications.find(item => item.id === charge.studentId);
      rows.push(['Charge', charge.id, student?.fullName || '', charge.category, charge.dueDate, charge.amount, state.school.currency, '', '']);
    }
    for (const payment of state.feePayments) {
      const student = state.applications.find(item => item.id === payment.studentId);
      const charge = state.feeCharges.find(item => item.id === payment.chargeId);
      rows.push(['Payment', payment.receiptNumber, student?.fullName || '', charge?.category || '', localDateString(new Date(payment.paidAt)), payment.amount, state.school.currency, payment.method, payment.reference]);
    }
    download('enrollia-fee-ledger.csv', rows.map(row => row.map(quote).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    showToast('Fee ledger downloaded', `${state.feeCharges.length} charges and ${state.feePayments.length} payments were exported.`);
  }

  function exportFamilyRecords() {
    if (!isFamilyRole()) return;
    const quote = value => `"${String(value ?? '').replaceAll('"', '""').replaceAll('\n', ' ')}"`;
    const rows = [['Record type', 'Student', 'Application ID', 'Grade', 'Status', 'Date', 'Fee item', 'Amount', 'Remaining', 'Receipt', 'Method']];
    for (const student of familyApplications()) {
      rows.push(['Student record', student.fullName, student.applicationNumber, student.grade, statusName(student.status), student.dateOfBirth, '', '', '', '', '']);
      for (const charge of state.feeCharges.filter(item => item.studentId === student.id)) {
        rows.push(['Fee charge', student.fullName, student.applicationNumber, student.grade, '', charge.dueDate, charge.category, money(charge.amount), money(chargeBalance(charge)), '', '']);
      }
      for (const payment of state.feePayments.filter(item => item.studentId === student.id)) {
        const charge = state.feeCharges.find(item => item.id === payment.chargeId);
        rows.push(['Payment', student.fullName, student.applicationNumber, student.grade, '', localDateString(new Date(payment.paidAt)), charge?.category || '', money(payment.amount), '', payment.receiptNumber, payment.method]);
      }
    }
    download('enrollia-my-student-and-fee-records.csv', rows.map(row => row.map(quote).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    showToast('Your records downloaded', `${familyApplications().length} linked student records were included.`);
  }

  function handleAction(action, target, clickEvent) {
    const id = target.dataset.id;
    if (action === 'close-modal' || action === 'backdrop-close') { if (action === 'close-modal' || target === clickEvent.target) closeModal(); return; }
    if (action === 'add-application') return openApplicationForm();
    if (action === 'view-application') return openApplicationDetails(id);
    if (action === 'edit-application') return openApplicationForm(id);
    if (action === 'decision') return openDecisionConfirmation(id, target.dataset.decision);
    if (action === 'apply-decision') return applyDecision(id, target.dataset.decision);
    if (action === 'set-filter') { applicationFilter = target.dataset.filter || 'ALL'; render(); return; }
    if (action === 'add-class') return openClassForm();
    if (action === 'edit-class') return openClassForm(id);
    if (action === 'add-staff') return openStaffForm();
    if (action === 'edit-staff') return openStaffForm(id);
    if (action === 'toggle-staff') return toggleStaffStatus(id);
    if (action === 'add-fee-charge') return openFeeChargeForm();
    if (action === 'add-fee-payment') return openFeePaymentForm();
    if (action === 'record-payment') return openFeePaymentForm(target.dataset.chargeId || '');
    if (action === 'export-fees') return canManageFees() && exportFeeLedger();
    if (action === 'export-family-records') return exportFamilyRecords();
    if (action === 'export-csv') return exportCsv();
    if (action === 'export-students') return exportCsv(state.applications.filter(item => item.status === 'APPROVED'), 'enrollia-students.csv');
    if (action === 'print-report') { window.print(); return; }
    if (action === 'backup-json') { download('enrollia-local-backup.json', JSON.stringify(state, null, 2), 'application/json'); showToast('Backup downloaded', 'Keep this file somewhere private and safe.'); return; }
    if (action === 'restore-json') { $('#backupFileInput')?.click(); return; }
    if (action === 'clear-data') {
      if (!isAdministrator()) return;
      if (window.confirm('Clear all Enrollia records and settings saved in this browser? Export a backup first if you need a copy.')) {
        state = makeInitialState(); route = 'overview'; saveState(); showToast('Local data cleared', 'This browser workspace has been reset.');
      }
      return;
    }
    if (action === 'copy-preview-warning') showToast('Preview data only', 'Connect a school database before entering real student records.');
  }

  document.addEventListener('click', event => {
    const routeTarget = event.target.closest('[data-route], [data-route-link]');
    if (routeTarget) {
      event.preventDefault();
      const nextRoute = routeTarget.dataset.route || routeTarget.dataset.routeLink;
      if (routeTarget.dataset.filterRoute) applicationFilter = routeTarget.dataset.filterRoute;
      navigate(nextRoute);
      return;
    }
    const actionTarget = event.target.closest('[data-action]');
    if (actionTarget) handleAction(actionTarget.dataset.action, actionTarget, event);
  });

  document.addEventListener('pointerdown', event => {
    const control = event.target.closest('.button, .nav-item, .icon-action');
    if (!control || control.disabled) return;
    const bounds = control.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'interaction-orb';
    ripple.style.left = `${event.clientX - bounds.left}px`;
    ripple.style.top = `${event.clientY - bounds.top}px`;
    control.append(ripple);
    setTimeout(() => ripple.remove(), 650);
  });

  document.addEventListener('submit', event => {
    if (event.target.id === 'applicationForm') { event.preventDefault(); handleApplicationForm(event.target); }
    if (event.target.id === 'classForm') { event.preventDefault(); handleClassForm(event.target); }
    if (event.target.id === 'staffForm') { event.preventDefault(); handleStaffForm(event.target); }
    if (event.target.id === 'feeChargeForm') { event.preventDefault(); handleFeeChargeForm(event.target); }
    if (event.target.id === 'feePaymentForm') { event.preventDefault(); handleFeePaymentForm(event.target); }
    if (event.target.id === 'workspaceForm') {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.target).entries());
      const accountEmailInput = $('[name="accountEmail"]', event.target);
      if (values.role === 'FAMILY' && !values.accountEmail.trim()) {
        accountEmailInput.setCustomValidity('Enter the email linked to this family preview.');
        accountEmailInput.reportValidity();
        accountEmailInput.setCustomValidity('');
        return;
      }
      state.school = { name: values.schoolName.trim(), year: values.academicYear.trim() };
      state.school.currency = values.currency || 'INR';
      state.profile.name = values.profileName.trim();
      state.profile.email = values.accountEmail.trim().toLowerCase();
      state.profile.familyType = values.familyType || 'GUARDIAN';
      if (activeRole() === 'ADMIN' && values.role === 'ADMIN') {
        const currentStaff = state.staffMembers.find(member => member.id === state.profile.staffMemberId);
        if (currentStaff) { currentStaff.name = state.profile.name; currentStaff.email = state.profile.email; }
      }
      state.profile.role = values.role;
      route = values.role === 'FAMILY' ? 'family' : 'overview';
      if (saveState()) showToast('Settings saved', 'Your browser workspace profile was updated.');
    }
  });

  document.addEventListener('input', event => {
    if (event.target.id === 'applicationsSearch' || event.target.id === 'studentsSearch') {
      searchText = event.target.value;
      const cursor = event.target.selectionStart;
      render();
      const replacement = event.target.id === 'applicationsSearch' ? $('#applicationsSearch') : $('#studentsSearch');
      replacement?.focus();
      replacement?.setSelectionRange(cursor, cursor);
    }
    if (event.target === globalSearch) {
      searchText = event.target.value;
      if (searchText && !['applications', 'students'].includes(route)) route = 'applications';
      render();
      globalSearch.focus();
      globalSearch.setSelectionRange(searchText.length, searchText.length);
    }
  });

  document.addEventListener('change', event => {
    if (event.target.id === 'notificationsToggle') {
      state.notifications = event.target.checked;
      saveState(false);
      showToast('Preference saved', 'This setting is stored in this browser.');
    }
    if (event.target.id === 'backupFileInput' && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const restored = JSON.parse(String(reader.result));
          if (!Array.isArray(restored.applications) || !restored.school || !restored.profile) throw new Error('This file is not an Enrollia backup.');
          if (!window.confirm(`Restore ${restored.applications.length} application records and replace this browser's current workspace?`)) return;
          state = { ...makeInitialState(), ...restored };
          saveState();
          showToast('Backup restored', 'The workspace data was loaded in this browser.');
        } catch (error) { showToast('Backup could not be opened', error.message, 'error'); }
        event.target.value = '';
      };
      reader.readAsText(event.target.files[0]);
    }
  });

  $('#menuButton').addEventListener('click', () => {
    $('#sidebar').classList.add('open');
    $('#sidebarScrim').classList.add('visible');
  });
  $('#sidebarScrim').addEventListener('click', () => {
    $('#sidebar').classList.remove('open');
    $('#sidebarScrim').classList.remove('visible');
  });
  $('#schoolSwitch').addEventListener('click', () => navigate('settings'));
  globalSearch.addEventListener('keydown', event => { if (event.key === 'Escape') { searchText = ''; globalSearch.value = ''; render(); } });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modalHost.firstElementChild) closeModal();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); globalSearch.focus(); }
  });

  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY && event.newValue) {
      state = loadState();
      render();
      showToast('Workspace updated', 'Another browser tab changed the local records.');
    }
  });
  if (crossTabChannel) crossTabChannel.addEventListener('message', () => {
    state = loadState();
    render();
  });

  hydrateStaticIcons();
  render();
})();

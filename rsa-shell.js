/*
 * RSA Discovery — shared shell constants.
 * Single source of truth for cross-page concerns so labels, colors and
 * taxonomy can't drift per-page:
 *   - IA section names + which section each destination belongs to  (#1, #4, #6)
 *   - Environment indicator                                          (#1)
 *   - Unified severity scale (critical / attention / clean)          (#2)
 *   - MCP trust badges                                               (#5)
 *   - Canonical 4-category identity taxonomy + its subtypes          (#3b)
 * Loaded via <script src="rsa-shell.js"> in each DC's <helmet>; sets window.RSAShell.
 */
(function () {
  // ── IA sections (sidebar grouping) ──────────────────────────────────────
  const SECTIONS = { inventory: 'Inventory', monitor: 'Monitor', policy: 'Policy' };

  // Which section each destination lives under — drives breadcrumb AND eyebrow.
  const PAGE_SECTION = {
    shadow: 'inventory', agents: 'inventory', graph: 'inventory', mcp: 'inventory', agentMgmt: 'inventory',
    posture: 'inventory', auditReports: 'monitor', auditLog: 'monitor', sessions: 'monitor', hitl: 'monitor',
    roles: 'policy', policyRules: 'policy', policyLocked: 'policy',
    // settings destinations sit under Inventory's data-sources area
    connectors: 'inventory', tenant: 'inventory', instances: 'inventory',
  };
  function sectionKeyFor(id) { return PAGE_SECTION[id] || null; }
  function sectionLabelFor(id) { const k = PAGE_SECTION[id]; return k ? SECTIONS[k] : null; }

  // ── Environment indicator (moved out of the breadcrumb) ─────────────────
  const ENV = { name: 'Production', options: ['Production', 'Staging', 'Development'] };

  // ── Unified severity scale ──────────────────────────────────────────────
  // One meaning → one color → one treatment everywhere.
  const SEVERITY = {
    critical:  { key: 'critical',  label: 'Critical',  color: 'var(--danger)',  bg: 'var(--status-danger-bg)',  border: 'var(--status-danger-border)',  text: 'var(--status-danger-text)' },
    attention: { key: 'attention', label: 'Attention', color: 'var(--warning)', bg: 'var(--status-warning-bg)', border: 'var(--status-warning-border)', text: 'var(--warning-800)' },
    clean:     { key: 'clean',     label: 'Clean',     color: 'var(--success)', bg: 'var(--status-success-bg)', border: 'var(--status-success-border)', text: 'var(--status-success-text)' },
  };
  const SEV_ORDER = { critical: 3, attention: 2, clean: 1 };
  function worstSeverity(levels) {
    return (levels || []).reduce((w, l) => (SEV_ORDER[l] > SEV_ORDER[w] ? l : w), 'clean');
  }

  // The single shared severity treatment: a pill = colored dot + severity word.
  // Used on Posture KPI cards, Overview type cards, and MCP KPI cards alike.
  function severityBadge(level, opts) {
    const R = window.React; const s = SEVERITY[level]; if (!R || !s) return null;
    opts = opts || {};
    return R.createElement('span', {
      style: {
        display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 600,
        lineHeight: 1, padding: '3px 9px', borderRadius: '999px', background: s.bg,
        border: '1px solid ' + s.border, color: s.text, whiteSpace: 'nowrap',
      },
    },
      R.createElement('span', { style: { width: '7px', height: '7px', borderRadius: '50%', background: s.color, flexShrink: 0 } }),
      opts.label || s.label);
  }

  // ── MCP trust badges (shared by MCP servers page + Agents registry) ─────
  const TRUST = {
    'gateway-registered': { label: 'Gateway-registered', severity: 'clean',     bg: 'var(--status-success-bg)', border: 'var(--status-success-border)', text: 'var(--status-success-text)', dot: 'var(--success)' },
    'in-the-wild':        { label: 'In the wild',         severity: 'critical',  bg: 'var(--status-danger-bg)',  border: 'var(--status-danger-border)',  text: 'var(--status-danger-text)',  dot: 'var(--danger)' },
    'unknown':            { label: 'Unknown',             severity: 'attention', bg: 'var(--status-warning-bg)', border: 'var(--status-warning-border)', text: 'var(--warning-800)',         dot: 'var(--warning)' },
  };
  function trustBadge(key, opts) {
    const R = window.React; const c = TRUST[key] || TRUST['unknown']; if (!R) return null;
    opts = opts || {};
    const compact = opts.compact;
    return R.createElement('span', {
      title: opts.title || null,
      style: {
        display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: compact ? '11px' : '11.5px',
        fontWeight: 600, lineHeight: 1, padding: compact ? '2px 8px' : '4px 10px', borderRadius: '999px',
        background: c.bg, border: '1px solid ' + c.border, color: c.text, whiteSpace: 'nowrap',
      },
    },
      R.createElement('span', { style: { width: '7px', height: '7px', borderRadius: '50%', background: c.dot, flexShrink: 0 } }),
      c.label);
  }

  // ── Canonical identity taxonomy — 4 primary categories, subtypes on demand ─
  // Same structure used by Overview and Posture so both share one taxonomy.
  const TAXONOMY = [
    { key: 'agents',    label: 'AI agents',                    subtypes: [
      { key: 'ai_agents', label: 'AI agents' },
    ] },
    { key: 'mcp',       label: 'MCP server / tool',            subtypes: [
      { key: 'mcp_servers', label: 'MCP servers' },
    ] },
    { key: 'workloads', label: 'Workloads & service accounts', subtypes: [
      { key: 'service_accounts', label: 'Service accounts' },
      { key: 'workloads',        label: 'Workloads' },
      { key: 'cicd',             label: 'CI/CD' },
    ] },
    { key: 'oauth',     label: 'OAuth / API / bots',           subtypes: [
      { key: 'oauth_grants', label: 'OAuth grants' },
      { key: 'api_clients',  label: 'API clients' },
      { key: 'bots',         label: 'Bots' },
    ] },
  ];

  // ── Canonical estate KPIs — one source of truth so counts can't drift ────
  // Consumed by Overview, Posture and Identity graph. Subsets are nested and
  // must be shown with their qualifier (e.g. shadow.total 47 is the headline;
  // 12 awaiting triage, of which 1 critical; 8 unassigned in the triage queue).
  const KPIS = {
    totalIdentities: 132,
    sinceLastSync: 19,
    inProduction: 118,
    ownershipGap: 11,
    criticalRisk: 9,
    shadow: { total: 47, awaitingTriage: 12, critical: 1, inQueue: 8 },
    connectors: { healthy: 5, total: 6 },
    byType: { agents: 34, mcp: 16, oauth: 19, service: 28, workloads: 14, apiClients: 9, cicd: 7, bots: 5 },
  };

  window.RSAShell = {
    SECTIONS, PAGE_SECTION, sectionKeyFor, sectionLabelFor,
    ENV, SEVERITY, SEV_ORDER, worstSeverity, severityBadge,
    TRUST, trustBadge, TAXONOMY, KPIS,
  };
})();

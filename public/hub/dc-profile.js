// Shared Whale Hub Discord identity & forced Discord avatar helper across all games.
(function (global) {
  const CFG_KEY = 'whale_cloud_cfg_v1';
  const PROFILE_KEY = 'whale_dc_profile_v1';
  const DEFAULT_API = 'https://whale-cloud.2441736283bb.workers.dev';

  function allowedAvatarUrl(raw) {
    if (typeof raw !== 'string' || !raw) return '';
    try {
      const u = new URL(raw);
      if (u.origin !== 'https://cdn.discordapp.com' || u.username || u.password || u.hash) return '';
      if (/^\/avatars\/\d{17,20}\/(?:a_)?[a-f0-9]{32}\.png$/.test(u.pathname) && (u.search === '' || u.search === '?size=64' || u.search === '?size=128')) {
        return u.href;
      }
      if (/^\/embed\/avatars\/[0-5]\.png$/.test(u.pathname) && u.search === '') {
        return u.href;
      }
      return '';
    } catch {
      return '';
    }
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (!raw) return { loggedIn: false, username: '', token: '', apiUrl: DEFAULT_API };
      const p = JSON.parse(raw);
      const username = String(p?.username || '');
      const token = String(p?.token || '');
      const apiUrl = String(p?.apiUrl || DEFAULT_API).replace(/\/+$/, '') || DEFAULT_API;
      return { loggedIn: !!(username && token), username, token, apiUrl };
    } catch {
      return { loggedIn: false, username: '', token: '', apiUrl: DEFAULT_API };
    }
  }

  function normalizeProfile(raw, fallbackUsername) {
    if (!raw || typeof raw !== 'object') return null;
    const username = String(raw.username || fallbackUsername || '');
    if (!username) return null;
    const discordGlobalName = String(raw.discordGlobalName || raw.globalName || '').trim();
    const discordUsername = String(raw.discordUsername || raw.dcUsername || '').trim();
    const discordName = String(raw.discordName || raw.name || discordGlobalName || discordUsername || '').trim();
    const discordAvatarUrl = allowedAvatarUrl(raw.discordAvatarUrl || raw.avatarUrl || '');
    const discordId = /^\d{17,20}$/.test(String(raw.discordId || raw.id || '')) ? String(raw.discordId || raw.id) : '';
    return {
      username,
      discordId,
      discordUsername,
      discordGlobalName,
      discordName,
      discordAvatarUrl,
      forced: true,
      updatedAt: Number(raw.updatedAt) || Date.now(),
    };
  }

  function getCached() {
    const s = getSession();
    if (!s.loggedIn) return null;
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return { username: s.username, discordId: '', discordUsername: '', discordGlobalName: '', discordName: '', discordAvatarUrl: '', forced: true, updatedAt: 0 };
      const parsed = normalizeProfile(JSON.parse(raw), s.username);
      if (!parsed || parsed.username !== s.username) {
        return { username: s.username, discordId: '', discordUsername: '', discordGlobalName: '', discordName: '', discordAvatarUrl: '', forced: true, updatedAt: 0 };
      }
      return parsed;
    } catch {
      return { username: s.username, discordId: '', discordUsername: '', discordGlobalName: '', discordName: '', discordAvatarUrl: '', forced: true, updatedAt: 0 };
    }
  }

  function save(raw) {
    const s = getSession();
    const profile = normalizeProfile(raw, s.username);
    if (!profile) return null;
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch {}
    try { global.dispatchEvent(new CustomEvent('whale:dc-profile', { detail: profile })); } catch {}
    return profile;
  }

  function clear() {
    try { localStorage.removeItem(PROFILE_KEY); } catch {}
    try { global.dispatchEvent(new CustomEvent('whale:dc-profile', { detail: null })); } catch {}
  }

  const sameSession = (a,b) => a.username===b.username && a.token===b.token && a.apiUrl===b.apiUrl;
  let inflight = null;
  async function refresh() {
    const s = getSession();
    if (!s.loggedIn) {
      clear();
      return null;
    }
    if (s.apiUrl!==DEFAULT_API) return getCached();
    if (inflight && sameSession(s,inflight.session)) return inflight.request;
    const pending = inflight = { session:s };
    pending.request = (async () => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetch(s.apiUrl + '/api/discord/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + s.token,
          },
          body: '{}',
          signal: ctrl.signal,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || data?.ok!==true || data.linked!==true || data.username!==s.username ||
            !sameSession(s,getSession())) return getCached();
        return save({ ...data, updatedAt: Date.now() });
      } catch {
        return getCached();
      } finally {
        clearTimeout(timer);
        if (inflight===pending) inflight = null;
      }
    })();
    return pending.request;
  }

  function displayName(profile) {
    const p = profile || getCached();
    if (!p) return '';
    return p.discordName || p.discordGlobalName || p.discordUsername || p.username || '';
  }

  function paintAvatarNode(node, url, fallbackText) {
    if (!node) return;
    const safeUrl = allowedAvatarUrl(url);
    const fb = String(fallbackText || 'DC').slice(0, 2);
    if (safeUrl) {
      const cur = node.firstElementChild;
      if (cur && cur.tagName === 'IMG' && cur.getAttribute('src') === safeUrl) return;
      const img = document.createElement('img');
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        if (img.parentElement === node) node.textContent = fb;
      }, { once: true });
      img.src = safeUrl;
      node.replaceChildren(img);
    } else {
      node.textContent = fb;
    }
  }

  function applyBadge(el, profile) {
    if (!el) return;
    const av = el.querySelector('[data-dc-avatar]');
    const nm = el.querySelector('[data-dc-name]');
    if (profile && profile.username) {
      const label = displayName(profile);
      el.dataset.loggedIn = 'true';
      el.title = 'Discord：' + label + (profile.discordUsername ? ' (@' + profile.discordUsername + ')' : '');
      if (av) paintAvatarNode(av, profile.discordAvatarUrl, label.slice(0, 2) || 'DC');
      if (nm) nm.textContent = label;
    } else {
      el.dataset.loggedIn = 'false';
      el.title = '前往鲸渊大厅用 Discord 登录';
      if (av) paintAvatarNode(av, '', 'DC');
      if (nm) nm.textContent = 'Discord 登录';
    }
  }

  function autoBindBadges() {
    // The portal checks the session via its same-origin bridge (connect-src 'none').
    if (document.getElementById('legacy-auth')) return;
    const syncAll = (profile) => {
      const p = profile === undefined ? getCached() : profile;
      document.querySelectorAll('[data-whale-dc-badge]').forEach(el => applyBadge(el, p));
      const fighterInput = document.getElementById('playerNameInput');
      if (fighterInput && p && p.username) {
        const label = displayName(p).slice(0, 12);
        const cur = (fighterInput.value || '').trim();
        if (label && (!cur || cur === '格斗家')) fighterInput.value = label;
      }
    };
    syncAll();
    let session = getSession();
    if (session.loggedIn) refresh().catch(() => {});
    global.addEventListener('whale:dc-profile', (e) => syncAll(e.detail));
    global.addEventListener('storage', (e) => {
      if (e.key!==null && e.key!==CFG_KEY && e.key!==PROFILE_KEY) return;
      syncAll();
      // Another tab just refreshed the avatar. Never echo that write back to it.
      if (e.key===PROFILE_KEY) return;
      const next=getSession(), changed=!sameSession(session,next);
      session=next;
      if (changed && session.loggedIn) refresh().catch(() => {});
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoBindBadges, { once: true });
    } else {
      autoBindBadges();
    }
  }

  global.WhaleDC = Object.freeze({
    PROFILE_KEY,
    CFG_KEY,
    allowedAvatarUrl,
    getSession,
    getCached,
    save,
    clear,
    refresh,
    displayName,
    paintAvatarNode,
    applyBadge,
  });
})(window);

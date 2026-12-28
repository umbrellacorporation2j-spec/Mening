/* =====================================================================
 * MENING — Unified Core Application (Clean, Leak-Free, Stable Identity)
 * ===================================================================== */
(function () {
  'use strict';

  /* ---------- Exact Existing Firebase & WebRTC Config (Preserved) ---------- */
  const firebaseConfig = {
    apiKey: 'AIzaSyByCx5_D_s99o4HeM3ik-D5lC_FArA_Vu4',
    authDomain: 'mening-app-b889a.firebaseapp.com',
    projectId: 'mening-app-b889a',
    storageBucket: 'mening-app-b889a.firebasestorage.app',
    messagingSenderId: '37484838389',
    appId: '1:37484838389:web:bd079ab900f0d83b67b4bc',
    measurementId: 'G-KK30CT3YXZ'
  };

  const RTC_CFG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'turn:0.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' }
    ]
  };

  const APP_VERSION = 'V1.0.2';
  const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const LEGACY_DEMO_CODE = 'A7K9M2X4';

  /* ---------- DOM & Format Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function normCode(c) {
    return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  }

  function genCode(len = 8) {
    const bytes = new Uint8Array(len);
    if (window.crypto && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    let out = '';
    for (let i = 0; i < len; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    return out;
  }

  function genId(prefix = 'id') {
    if (window.crypto && typeof crypto.randomUUID === 'function') {
      return prefix + '_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    }
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  function vib(ms = 10) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (_) {}
  }

  function fmtDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const yest = new Date(now.getTime() - 86400000).toDateString() === d.toDateString();
    const time = d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });
    if (sameDay) return 'اليوم ' + time;
    if (yest) return 'أمس ' + time;
    return d.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' }) + ' ' + time;
  }

  function fmtDuration(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    if (!s) return '';
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  /* ---------- Crisp Material-Style SVG Icons (No Emojis) ---------- */
  const IC = {
    phone: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.34 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>',
    video: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>',
    edit: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
    copy: '<svg class="ic ic-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
    star: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    starFill: '<svg class="ic ic-xs ic-fill" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    check: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>',
    checkCircle: '<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>',
    dots: '<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="19" r="1.5" fill="currentColor"/></svg>',
    plus: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/></svg>',
    arrowOut: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M7 17L17 7M7 7h10v10"/></svg>',
    arrowIn: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M17 7L7 17M17 17H7V7"/></svg>',
    missed: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M17 7L7 17M7 7l10 10"/></svg>',
    clock: '<svg class="ic ic-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    alert: '<svg class="ic ic-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>',
    users: '<svg class="ic" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>',
    lock: '<svg class="ic ic-xs" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>',
    refresh: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>',
    pin: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M12 17v5M9 10.76a2 2 0 01-1.11 1.79l-1.78.9A2 2 0 005 15.24V16a1 1 0 001 1h12a1 1 0 001-1v-.76a2 2 0 00-1.11-1.79l-1.78-.9A2 2 0 0115 10.76V7a1 1 0 011-1 2 2 0 000-4H8a2 2 0 000 4 1 1 0 011 1z"/></svg>',
    reply: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M9 17l-5-5 5-5"/><path d="M20 18v-2a4 4 0 00-4-4H4"/></svg>',
    shield: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    ban: '<svg class="ic ic-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/></svg>',
    micOff: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M1 1l22 22M9 9v3a3 3 0 005.12 2.12M15 9.34V4a3 3 0 00-5.94-.6"/><path d="M17 16.95A7 7 0 015 12v-2m14 0v2a7 7 0 01-.11 1.23M12 19v4M8 23h8"/></svg>',
    camera: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    checkDouble: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M18 6L7 17l-5-5M22 10l-7.5 7.5L13 16"/></svg>',
    chevronLeft: '<svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>'
  };

  /* ---------- Application State ---------- */
  const state = {
    user: {
      uid: '',
      code: '',
      previousCodes: [],
      codeRotationMode: 'locked', // 'locked' (DEFAULT) | 'manual' | 'auto'
      autoRotateHours: 168,
      lastCodeRotatedAt: 0,
      name: 'مستخدم',
      email: '',
      provider: 'guest', // 'google' | 'email' | 'guest'
      photo: null
    },
    contacts: [],
    communities: [],
    history: [],
    blockedUsers: [],
    wakeLock: null,
    prefs: {
      theme: 'light',
      quality: '720p',
      video: true,
      notif: true
    },
    privacy: {
      whoCanCall: 'everyone', // 'everyone' | 'contacts' | 'nobody'
      whoCanAdd: 'everyone',  // 'everyone' | 'nobody'
      revokeOldCode: true
    },

    currentScreen: 'home',
    contactFilter: 'all',
    contactQuery: '',
    historyFilter: 'all',
    selectMode: false,
    selectedContactIds: new Set(),

    currentRoom: null,
    roomMessages: new Map(),
    hiddenMsgIds: new Set(), // msgId -> msg object (deduped)
    roomMsgUnsub: null,
    roomDocUnsub: null,
    offlineMsgQueue: [],
    replyTo: null,
    ctxMsgId: null,
    activeAdminTab: 'info',
    adminMemberQuery: '',
    lastMsgSentAt: {},

    // Auth & Cloud Sync
    fbAuth: null,
    fbDb: null,
    authUnsub: null,
    authLoading: false,
    syncing: false,
    cloudTimer: null,
    signingCancelled: false,
    emailMode: 'login',
    online: navigator.onLine !== false,

    // Ephemeral Session ID (SEPARATE from permanent uid and user.code!)
    sessionId: (() => {
      try {
        let s = sessionStorage.getItem('mening_sid');
        if (!s) {
          s = genId('sid');
          sessionStorage.setItem('mening_sid', s);
        }
        return s;
      } catch (_) {
        return genId('sid');
      }
    })(),

    // Presence & Calling
    presenceHeartbeat: null,
    incomingUnsub: null,
    seenCalls: new Set(),
    activeCall: null,
    pendingCall: null,
    localStream: null,
    callTimer: null,
    callStartedAt: 0,
    callMeta: null,
    ringTimer: null,
    peer: null,
    peerOpen: false,

    // Community Call
    comActive: false,
    comStream: null,
    comPeers: {},
    comMembers: {},
    comUnsubs: [],
    comHeartbeat: null,
    comMuted: false,
    comCamOff: false,

    // Temp UI state
    editingContactId: null,
    pendingPhoto: { ac: null, ec: null, prof: null, com: null },
    photoTarget: null,
    confirmCb: null,
    prevScreenBeforeCall: 'home'
  };

  /* ---------- Toast & Confirm ---------- */
  let toastTimer = null;
  function toast(msg, ms = 2600) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  function openModal(id) {
    const el = $('#' + id);
    if (el) el.classList.add('show');
  }
  function closeModal(id) {
    const el = $('#' + id);
    if (el) el.classList.remove('show');
  }

  function askConfirm(title, text, cb, dangerLabel = 'تأكيد') {
    $('#confirmTitle').textContent = title;
    $('#confirmText').textContent = text;
    const okBtn = $('#confirmOkBtn');
    if (okBtn) okBtn.textContent = dangerLabel;
    state.confirmCb = cb;
    openModal('confirmModal');
  }

  function copyText(text, okMsg = 'تم النسخ') {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(text)).then(() => toast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }
  function fallbackCopy(text, okMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = String(text);
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(okMsg);
    } catch (_) {
      toast('تعذر النسخ');
    }
  }

  function avatarMarkup(item, cls = '') {
    const letter = esc((item && (item.letter || (item.name || 'م')[0])) || 'م');
    if (item && item.photo) {
      return '<div class="avatar ' + cls + '"><img src="' + esc(item.photo) + '" alt=""></div>';
    }
    return '<div class="avatar ' + cls + '">' + letter + '</div>';
  }

  /* ---------- Persistent Local Storage (Scoped by UID + Legacy Migration) ---------- */
  function storageKey(uid) {
    return 'mening_v2_' + (uid || 'guest');
  }

  function getOrCreateGuestUid() {
    try {
      let g = localStorage.getItem('mening_guest_uid');
      if (!g) {
        g = genId('guest');
        localStorage.setItem('mening_guest_uid', g);
      }
      return g;
    } catch (_) {
      return genId('guest');
    }
  }

  function readLegacyLocal() {
    try {
      const u = JSON.parse(localStorage.getItem('mening_user') || 'null');
      const ct = JSON.parse(localStorage.getItem('mening_contacts') || '[]');
      const cm = JSON.parse(localStorage.getItem('mening_communities') || '[]');
      const h = JSON.parse(localStorage.getItem('mening_history') || '[]');
      const p = JSON.parse(localStorage.getItem('mening_prefs') || 'null');
      return { u, ct, cm, h, p };
    } catch (_) {
      return { u: null, ct: [], cm: [], h: [], p: null };
    }
  }

  function loadLocalFor(uid) {
    try {
      const raw = localStorage.getItem(storageKey(uid));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
      // One-time migration from legacy unscoped keys (STRICTLY locked to a single UID!)
      const migratedTo = localStorage.getItem('mening_legacy_migrated_to');
      if (migratedTo && migratedTo !== uid) return null;
      const legacy = readLegacyLocal();
      if (!migratedTo && legacy.u && (legacy.u.code || (legacy.ct && legacy.ct.length))) {
        localStorage.setItem('mening_legacy_migrated_to', uid);
        const cleanCode = normCode(legacy.u.code);
        return {
          user: {
            uid,
            code: cleanCode && cleanCode !== LEGACY_DEMO_CODE ? cleanCode : '',
            previousCodes: [],
            codeRotationMode: 'locked',
            autoRotateHours: 168,
            lastCodeRotatedAt: 0,
            name: legacy.u.name || 'مستخدم',
            email: legacy.u.email || '',
            provider: legacy.u.provider || 'guest',
            photo: legacy.u.photo || null
          },
          contacts: Array.isArray(legacy.ct) ? dedupeContacts(legacy.ct) : [],
          communities: Array.isArray(legacy.cm) ? legacy.cm : [],
          history: Array.isArray(legacy.h) ? normalizeHistory(legacy.h) : [],
          prefs: legacy.p ? { theme: 'light', quality: '720p', video: true, notif: true, ...legacy.p } : { ...state.prefs }
        };
      }
    } catch (_) {}
    return null;
  }

  function saveLocal() {
    try {
      const uid = state.user.uid || getOrCreateGuestUid();
      const payload = {
        user: state.user,
        contacts: state.contacts,
        communities: state.communities,
        history: state.history,
        blockedUsers: state.blockedUsers,
        hiddenMsgIds: Array.from(state.hiddenMsgIds || []).slice(-500),
        privacy: state.privacy,
        prefs: state.prefs,
        offlineMsgQueue: state.offlineMsgQueue,
        savedAt: Date.now()
      };
      localStorage.setItem(storageKey(uid), JSON.stringify(payload));
      localStorage.setItem('mening_last_uid', uid);
      if (state.prefs) localStorage.setItem('mening_prefs_ui', JSON.stringify(state.prefs));
    } catch (_) {}
  }

  function normalizeHistory(list) {
    if (!Array.isArray(list)) return [];
    return list.map((h) => ({
      id: h.id || genId('h'),
      code: normCode(h.code || ''),
      targetUid: h.targetUid || '',
      name: h.name || h.code || 'مكالمة',
      letter: h.letter || (h.name || 'م')[0],
      photo: h.photo || null,
      video: !!h.video,
      direction: h.direction || 'outgoing',
      durationSec: Number(h.durationSec) || 0,
      at: Number(h.at) || Date.now()
    })).sort((a, b) => (b.at || 0) - (a.at || 0));
  }

  /* ---------- Permanent Identity & Contact Deduplication ---------- */
  function findContact(code, targetUid) {
    const nc = normCode(code);
    return state.contacts.find((c) => {
      if (targetUid && c.targetUid && c.targetUid === targetUid) return true;
      if (nc && normCode(c.code) === nc) return true;
      if (nc && Array.isArray(c.knownCodes) && c.knownCodes.some((k) => normCode(k) === nc)) return true;
      return false;
    }) || null;
  }

  function isContactSaved(code, targetUid) {
    return !!findContact(code, targetUid);
  }

  function dedupeContacts(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const raw of list) {
      if (!raw) continue;
      const nc = normCode(raw.code);
      if (!nc && !raw.targetUid) continue;
      const existing = out.find((x) => (
        (raw.targetUid && x.targetUid && x.targetUid === raw.targetUid) ||
        (nc && normCode(x.code) === nc) ||
        (nc && Array.isArray(x.knownCodes) && x.knownCodes.includes(nc))
      ));
      if (existing) {
        if (!existing.targetUid && raw.targetUid) existing.targetUid = raw.targetUid;
        if (!existing.photo && raw.photo) existing.photo = raw.photo;
        if (raw.fav) existing.fav = true;
        existing.calls = Math.max(existing.calls || 0, raw.calls || 0);
        existing.lastCall = Math.max(existing.lastCall || 0, raw.lastCall || 0) || null;
        if (nc && !existing.knownCodes.includes(nc)) existing.knownCodes.push(nc);
      } else {
        out.push({
          id: raw.id || Date.now() + Math.floor(Math.random() * 10000),
          targetUid: raw.targetUid || '',
          name: String(raw.name || nc || 'جهة اتصال').trim(),
          code: nc,
          knownCodes: Array.isArray(raw.knownCodes)
            ? Array.from(new Set(raw.knownCodes.map(normCode).filter(Boolean).concat(nc ? [nc] : [])))
            : (nc ? [nc] : []),
          letter: (raw.name || nc || 'أ').trim()[0],
          photo: raw.photo || null,
          fav: !!raw.fav,
          calls: Number(raw.calls) || 0,
          lastCall: raw.lastCall || null,
          created: Number(raw.created) || Date.now()
        });
      }
    }
    return out;
  }

  /* ---------- Firebase Initialization ---------- */
  function fbInit() {
    if (typeof firebase === 'undefined') return null;
    try {
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      if (!state.fbAuth && firebase.auth) {
        state.fbAuth = firebase.auth();
        state.fbDb = firebase.firestore ? firebase.firestore() : null;

        // Handle redirect sign-in result (fallback for mobile browsers blocking popups)
        state.fbAuth.getRedirectResult().then((res) => {
          if (res && res.user && !state.signingCancelled) {
            handleAuthenticatedUser(res.user, true);
          }
        }).catch(() => {});

        if (!state.authUnsub) {
          state.authUnsub = state.fbAuth.onAuthStateChanged((fu) => {
            if (fu) {
              if (!state.signingCancelled && !state.authLoading) {
                handleAuthenticatedUser(fu, false);
              }
            }
          });
        }
      }
      if (!state.fbDb && firebase.firestore) state.fbDb = firebase.firestore();
      return state.fbAuth;
    } catch (e) {
      console.warn('MENING Firebase init error:', e);
      return null;
    }
  }

  function cloudPayload() {
    return {
      uid: state.user.uid,
      code: normCode(state.user.code),
      previousCodes: Array.isArray(state.user.previousCodes) ? state.user.previousCodes.slice(-20) : [],
      codeRotationMode: state.user.codeRotationMode || 'locked',
      autoRotateHours: Number(state.user.autoRotateHours) || 168,
      lastCodeRotatedAt: Number(state.user.lastCodeRotatedAt) || 0,
      name: state.user.name || 'مستخدم',
      email: state.user.email || '',
      provider: state.user.provider || 'email',
      photo: state.user.photo || null,
      contacts: state.contacts.slice(0, 500),
      communities: state.communities.slice(0, 200).map((c) => ({
        code: normCode(c.code),
        name: c.name || ('مجتمع ' + c.code),
        type: c.type || 'both',
        approve: !!c.approve,
        ownerUid: c.ownerUid || '',
        ownerCode: normCode(c.ownerCode || ''),
        memberCount: (c.memberUids && c.memberUids.length) || c.memberCount || 1,
        joinedAt: c.joinedAt || Date.now()
      })),
      history: state.history.slice(0, 300),
      blockedUsers: Array.isArray(state.blockedUsers) ? state.blockedUsers.slice(0, 300) : [],
      hiddenMsgIds: Array.from(state.hiddenMsgIds || []).slice(-500),
      privacy: state.privacy,
      prefs: state.prefs,
      updatedAt: Date.now()
    };
  }

  function isSignedInCloud() {
    return !!(state.fbAuth && state.fbAuth.currentUser && state.fbDb && state.user.uid === state.fbAuth.currentUser.uid);
  }

  function scheduleCloudSave(immediate = false) {
    saveLocal();
    if (state.syncing || !isSignedInCloud()) return;
    clearTimeout(state.cloudTimer);
    const exec = () => {
      if (!isSignedInCloud()) return;
      state.fbDb.collection('users').doc(state.user.uid)
        .set(cloudPayload(), { merge: true })
        .catch((e) => {
          console.warn('Cloud save failed:', e);
        });
    };
    if (immediate) exec();
    else state.cloudTimer = setTimeout(exec, 400);
  }

  async function publishCodeDirectory(activeCode, oldCodeToAlias = null) {
    if (!isSignedInCloud()) return;
    const db = state.fbDb;
    const now = Date.now();
    const ac = normCode(activeCode);
    if (!ac) return;
    try {
      await db.collection('codeDirectory').doc(ac).set({
        code: ac,
        uid: state.user.uid,
        name: state.user.name || 'مستخدم',
        photo: state.user.photo || null,
        active: true,
        isAlias: false,
        redirectCode: '',
        updatedAt: now
      }, { merge: true });

      if (oldCodeToAlias) {
        const oc = normCode(oldCodeToAlias);
        if (oc && oc !== ac) {
          await db.collection('codeDirectory').doc(oc).set({
            code: oc,
            uid: state.user.uid,
            name: state.user.name || 'مستخدم',
            photo: state.user.photo || null,
            active: false,
            isAlias: true,
            redirectCode: ac,
            updatedAt: now
          }, { merge: true });
        }
      }
    } catch (e) {
      console.warn('Code directory update failed:', e);
    }
  }

  async function resolveCodeDirectory(code) {
    const nc = normCode(code);
    if (!nc || !state.fbDb || !isSignedInCloud()) return null;
    try {
      const snap = await state.fbDb.collection('codeDirectory').doc(nc).get();
      if (!snap.exists) return null;
      const d = snap.data() || {};
      if (d.isAlias && d.redirectCode && d.redirectCode !== nc) {
        const activeSnap = await state.fbDb.collection('codeDirectory').doc(normCode(d.redirectCode)).get();
        if (activeSnap.exists) return activeSnap.data();
      }
      return d;
    } catch (_) {
      return null;
    }
  }

  function resetAccountState() {
    clearTimeout(state.cloudTimer);
    state.cloudTimer = null;
    if (state.roomMsgUnsub) { try { state.roomMsgUnsub(); } catch (_) {} state.roomMsgUnsub = null; }
    if (state.roomDocUnsub) { try { state.roomDocUnsub(); } catch (_) {} state.roomDocUnsub = null; }
    if (state.incomingUnsub) { try { state.incomingUnsub(); } catch (_) {} state.incomingUnsub = null; }
    state.user = {
      uid: '',
      code: '',
      previousCodes: [],
      codeRotationMode: 'locked',
      autoRotateHours: 168,
      lastCodeRotatedAt: 0,
      name: 'مستخدم',
      email: '',
      provider: 'guest',
      photo: null
    };
    state.contacts = [];
    state.communities = [];
    state.history = [];
    state.blockedUsers = [];
    state.privacy = { whoCanCall: 'everyone', whoCanAdd: 'everyone', revokeOldCode: true };
    state.offlineMsgQueue = [];
    state.roomMessages.clear();
    state.hiddenMsgIds.clear();
    state.seenCalls.clear();
    state.authLoading = false;
    state.currentRoom = null;
    state.replyTo = null;
    state.selectedContactIds.clear();
    state.selectMode = false;
  }

  /* ---------- Google / Email Auth Loading (NEVER leaks or overwrites!) ---------- */
  async function handleAuthenticatedUser(fu, showWelcome) {
    if (!fu || !fu.uid) return;
    if (state.authLoading && state.user.uid === fu.uid) return;
    state.authLoading = true;
    state.syncing = true;
    // CRITICAL: Always wipe previous account data from memory BEFORE loading the new UID
    resetAccountState();

    try {
      const uid = fu.uid;
      const provider = (fu.providerData || []).some((p) => (p.providerId || '').includes('google')) ? 'google' : 'email';

      // Start from local cache for this specific UID first
      const cached = loadLocalFor(uid);
      if (cached) {
        state.user = { ...state.user, ...cached.user, uid, provider };
        state.contacts = dedupeContacts(cached.contacts);
        state.communities = Array.isArray(cached.communities) ? cached.communities : [];
        state.history = normalizeHistory(cached.history);
        state.blockedUsers = Array.isArray(cached.blockedUsers) ? cached.blockedUsers : [];
        state.hiddenMsgIds = new Set(Array.isArray(cached.hiddenMsgIds) ? cached.hiddenMsgIds : []);
        if (cached.privacy) state.privacy = { ...state.privacy, ...cached.privacy };
        state.prefs = { ...state.prefs, ...(cached.prefs || {}) };
      } else {
        state.user = {
          uid,
          code: '',
          previousCodes: [],
          codeRotationMode: 'locked',
          autoRotateHours: 168,
          lastCodeRotatedAt: 0,
          name: fu.displayName || 'مستخدم',
          email: fu.email || '',
          provider,
          photo: fu.photoURL || null
        };
      }

      // Fetch authoritative account document from Firestore
      let remoteExists = false;
      let fetchSucceeded = false;
      if (state.fbDb) {
        try {
          const snap = await state.fbDb.collection('users').doc(uid).get();
          fetchSucceeded = true;
          if (snap.exists) {
            remoteExists = true;
            const d = snap.data() || {};
            // ALWAYS restore existing permanent data — NEVER overwrite with defaults!
            if (d.code) state.user.code = normCode(d.code);
            state.user.previousCodes = Array.isArray(d.previousCodes) ? d.previousCodes.map(normCode).filter(Boolean) : [];
            state.user.codeRotationMode = ['locked', 'manual', 'auto'].includes(d.codeRotationMode) ? d.codeRotationMode : 'locked';
            state.user.autoRotateHours = Number(d.autoRotateHours) || 168;
            state.user.lastCodeRotatedAt = Number(d.lastCodeRotatedAt) || 0;
            state.user.name = d.name || fu.displayName || state.user.name || 'مستخدم';
            state.user.email = d.email || fu.email || '';
            state.user.provider = provider;
            state.user.photo = d.photo || fu.photoURL || null;
            if (Array.isArray(d.contacts)) state.contacts = dedupeContacts(d.contacts);
            if (Array.isArray(d.communities)) state.communities = d.communities;
            if (Array.isArray(d.history)) state.history = normalizeHistory(d.history);
            if (Array.isArray(d.blockedUsers)) state.blockedUsers = d.blockedUsers;
            if (Array.isArray(d.hiddenMsgIds)) state.hiddenMsgIds = new Set(d.hiddenMsgIds);
            if (d.privacy && typeof d.privacy === 'object') state.privacy = { ...state.privacy, ...d.privacy };
            if (d.prefs && typeof d.prefs === 'object') state.prefs = { ...state.prefs, ...d.prefs };
          }
        } catch (err) {
          console.warn('Firestore profile read failed (using cached data safely):', err);
        }
      }

      // ONLY generate a new code when we verified the cloud doc genuinely does not exist AND we have no cached code!
      if (!state.user.code) {
        if (fetchSucceeded && !remoteExists) {
          state.user.code = genCode(8);
          state.user.codeRotationMode = 'locked';
          state.user.lastCodeRotatedAt = Date.now();
          await state.fbDb.collection('users').doc(uid).set(cloudPayload(), { merge: true });
        } else if (!fetchSucceeded) {
          // Offline without existing cache: keep temporary code ONLY in memory/local, don't overwrite cloud
          state.user.code = (cached && cached.user && cached.user.code) || genCode(8);
        }
      }

      // Check automatic rotation ONLY if the user explicitly enabled 'auto' mode!
      if (state.user.codeRotationMode === 'auto' && state.user.lastCodeRotatedAt > 0) {
        const elapsedMs = Date.now() - state.user.lastCodeRotatedAt;
        const intervalMs = (Number(state.user.autoRotateHours) || 168) * 3600 * 1000;
        if (elapsedMs >= intervalMs) {
          await rotateUserCodeInternal(true);
        }
      }

      state.syncing = false;
      saveLocal();
      applyPrefs();
      applyUserUI();
      renderContacts();
      renderHistory();
      renderCommunities();
      enterApp();
      publishCodeDirectory(state.user.code);
      syncPresenceAndIncoming();
      syncJoinedCommunitiesList();
      if (showWelcome) toast('مرحبًا ' + state.user.name);
    } finally {
      state.syncing = false;
      state.authLoading = false;
    }
  }

  /* ---------- Code Rotation System (Default: LOCKED) ---------- */
  async function rotateUserCodeInternal(isAuto = false) {
    const oldCode = normCode(state.user.code);
    let newCode = genCode(8);
    while (newCode === oldCode) newCode = genCode(8);

    if (oldCode && !state.user.previousCodes.includes(oldCode)) {
      state.user.previousCodes.push(oldCode);
      if (state.user.previousCodes.length > 20) {
        state.user.previousCodes = state.user.previousCodes.slice(-20);
      }
    }
    state.user.code = newCode;
    state.user.lastCodeRotatedAt = Date.now();

    saveLocal();
    applyUserUI();
    scheduleCloudSave(true);

    // Either completely revoke old code (default) or keep alias based on user privacy choice
    if (state.privacy && state.privacy.revokeOldCode) {
      if (isSignedInCloud() && oldCode) {
        try { await state.fbDb.collection('codeDirectory').doc(oldCode).delete(); } catch (_) {}
        try { await state.fbDb.collection('presence').doc(oldCode).delete(); } catch (_) {}
      }
      state.user.previousCodes = [];
      await publishCodeDirectory(newCode, null);
    } else {
      await publishCodeDirectory(newCode, oldCode);
    }
    syncPresenceAndIncoming();
    toast(isAuto ? 'تم التدوير التلقائي لرمزك: ' + newCode : 'تم تغيير رمزك إلى: ' + newCode);
    return newCode;
  }

  function setCodeRotationMode(mode) {
    if (!['locked', 'manual', 'auto'].includes(mode)) return;
    state.user.codeRotationMode = mode;
    if (mode === 'auto' && !state.user.lastCodeRotatedAt) {
      state.user.lastCodeRotatedAt = Date.now();
    }
    scheduleCloudSave(true);
    applyUserUI();
    const labels = {
      locked: 'تم تثبيت رمزك — لن يتغير تلقائيًا أبدًا',
      manual: 'تم تفعيل التغيير اليدوي عند الطلب',
      auto: 'تم تفعيل التدوير التلقائي'
    };
    toast(labels[mode]);
  }

  function setAutoRotateHours(hours) {
    state.user.autoRotateHours = Number(hours) || 168;
    scheduleCloudSave(true);
    applyUserUI();
  }

  function requestManualCodeRotation() {
    askConfirm(
      'تغيير رمز المستخدم',
      'سيتم إنشاء رمز جديد لحسابك. ستظل جهات اتصالك القديمة قادرة على الوصول إليك تلقائيًا عبر هويتك الدائمة.',
      async () => {
        closeModal('confirmModal');
        await rotateUserCodeInternal(false);
      },
      'تغيير الرمز الآن'
    );
  }

  function saveCustomCode() {
    const inp = $('#editCodeInput');
    const v = normCode(inp ? inp.value : '');
    if (v.length < 4 || v.length > 16) {
      if (inp) inp.classList.add('err');
      toast('يجب أن يكون الرمز من 4 إلى 16 حرفًا/رقمًا');
      return;
    }
    if (v === normCode(state.user.code)) {
      closeModal('editCodeModal');
      return;
    }
    const oldCode = normCode(state.user.code);
    if (oldCode && !state.user.previousCodes.includes(oldCode)) {
      state.user.previousCodes.push(oldCode);
    }
    state.user.code = v;
    state.user.lastCodeRotatedAt = Date.now();
    closeModal('editCodeModal');
    scheduleCloudSave(true);
    applyUserUI();
    publishCodeDirectory(v, oldCode);
    syncPresenceAndIncoming();
    toast('تم تحديث رمزك مع إبقاء الرمز القديم مرتبطًا بحسابك');
  }

  /* ---------- Presence & Session Separation (NEVER mutates user.code!) ---------- */
  function setConnStatus(st, label) {
    const dot = $('#connDot');
    const txt = $('#connText');
    if (dot) dot.className = 'conn-dot ' + (st === 'on' ? 'on' : st === 'off' ? 'off' : '');
    if (txt) txt.textContent = label;
  }

  function syncPresenceAndIncoming() {
    // Optional PeerJS: ALWAYS use session-scoped ID so conflicts NEVER touch user.code
    initSessionPeer();

    if (!isSignedInCloud()) {
      setConnStatus(state.online ? '' : 'off', state.online ? 'وضع الزائر' : 'غير متصل');
      return;
    }

    const db = state.fbDb;
    const code = normCode(state.user.code);
    if (!code) return;

    const writePresence = () => {
      if (!isSignedInCloud()) return;
      db.collection('presence').doc(code).set({
        code,
        uid: state.user.uid,
        name: state.user.name || 'مستخدم',
        sessionId: state.sessionId,
        online: true,
        ts: Date.now()
      }, { merge: true }).then(() => setConnStatus('on', 'متصل'))
        .catch(() => setConnStatus('off', 'غير متصل'));
    };

    writePresence();
    clearInterval(state.presenceHeartbeat);
    state.presenceHeartbeat = setInterval(writePresence, 25000);

    // Unsubscribe previous incoming listener before attaching new one
    if (state.incomingUnsub) {
      try { state.incomingUnsub(); } catch (_) {}
      state.incomingUnsub = null;
    }

    state.incomingUnsub = db.collection('calls')
      .where('calleeUid', '==', state.user.uid)
      .onSnapshot((qs) => {
        qs.docChanges().forEach((change) => {
          if (change.type !== 'added' && change.type !== 'modified') return;
          const doc = change.doc;
          const d = doc.data() || {};
          if (d.status !== 'ringing') return;
          if (Date.now() - (d.ts || 0) > 65000) return;
          if (state.seenCalls.has(doc.id)) return;
          state.seenCalls.add(doc.id);

          if (state.activeCall || state.pendingCall) {
            doc.ref.update({ status: 'rejected', ts: Date.now() }).catch(() => {});
            return;
          }
          const call = createFsCallObj(doc.id, d.callerCode, d.callerUid, d.callerName, !!d.video, false, d.offer);
          showIncomingCall(call);
        });
      }, () => setConnStatus('off', 'تعذر المزامنة'));
  }

  function initSessionPeer() {
    if (typeof Peer === 'undefined') return;
    if (state.peer) {
      try { state.peer.destroy(); } catch (_) {}
      state.peer = null;
    }
    const shortSid = state.sessionId.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toLowerCase();
    const peerId = 'mening-' + normCode(state.user.code).toLowerCase() + '-' + shortSid;
    try {
      const p = new Peer(peerId, { debug: 0 });
      state.peer = p;
      p.on('open', () => { state.peerOpen = true; });
      p.on('error', (err) => {
        // CRITICAL: On PeerJS conflict, ONLY rotate ephemeral sessionId — NEVER touch user.code!
        if (err && err.type === 'unavailable-id') {
          state.sessionId = genId('sid');
          try { sessionStorage.setItem('mening_sid', state.sessionId); } catch (_) {}
          state.peerOpen = false;
          setTimeout(initSessionPeer, 500);
        }
      });
    } catch (_) {}
  }

  function cleanupPresence() {
    clearInterval(state.presenceHeartbeat);
    state.presenceHeartbeat = null;
    if (state.incomingUnsub) {
      try { state.incomingUnsub(); } catch (_) {}
      state.incomingUnsub = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (_) {}
      state.peer = null;
      state.peerOpen = false;
    }
    if (isSignedInCloud() && state.user.code) {
      state.fbDb.collection('presence').doc(normCode(state.user.code)).set({
        online: false,
        ts: Date.now()
      }, { merge: true }).catch(() => {});
    }
  }

  /* ---------- UI Auth Actions ---------- */
  async function signInGoogle() {
    state.signingCancelled = false;
    const auth = fbInit();
    if (!auth) { toast('تعذر تهيئة تسجيل الدخول'); return; }
    openModal('signingModal');
    const prov = new firebase.auth.GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    try {
      const res = await auth.signInWithPopup(prov);
      closeModal('signingModal');
      if (state.signingCancelled) { await auth.signOut(); return; }
      if (res && res.user) await handleAuthenticatedUser(res.user, true);
    } catch (e) {
      closeModal('signingModal');
      if (e && (e.code === 'auth/popup-blocked')) {
        try {
          await auth.signInWithRedirect(prov);
          return;
        } catch (e2) {
          toast(authErrorText(e2));
          return;
        }
      }
      if (!state.signingCancelled) toast(authErrorText(e));
    }
  }

  function openEmailAuth(mode = 'login') {
    state.signingCancelled = false;
    state.emailMode = mode;
    const isReg = mode === 'register';
    $('#emailTitle').textContent = isReg ? 'إنشاء حساب جديد' : 'تسجيل الدخول بالبريد';
    $('#emailNameWrap').style.display = isReg ? 'block' : 'none';
    $('#emailForgotBtn').style.display = isReg ? 'none' : 'inline-flex';
    $('#emailSubmitBtn').textContent = isReg ? 'إنشاء الحساب' : 'تسجيل الدخول';
    $('#emailToggleBtn').textContent = isReg ? 'لديك حساب؟ سجّل دخولك' : 'حساب جديد؟ أنشئ حسابًا';
    openModal('emailModal');
  }

  function toggleEmailMode() {
    openEmailAuth(state.emailMode === 'login' ? 'register' : 'login');
  }

  async function submitEmailAuth() {
    const auth = fbInit();
    if (!auth) { toast('تعذر تحميل خدمة الدخول'); return; }
    const email = ($('#emailAddr').value || '').trim().toLowerCase();
    const pass = $('#emailPass').value || '';
    const name = ($('#emailName').value || '').trim();

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('أدخل بريدًا إلكترونيًا صحيحًا'); return; }
    if (pass.length < 6) { toast('كلمة المرور 6 أحرف على الأقل'); return; }
    if (state.emailMode === 'register' && !name) { toast('أدخل الاسم'); return; }

    state.signingCancelled = false;
    openModal('signingModal');
    try {
      let res;
      if (state.emailMode === 'register') {
        res = await auth.createUserWithEmailAndPassword(email, pass);
        if (res.user) await res.user.updateProfile({ displayName: name });
      } else {
        res = await auth.signInWithEmailAndPassword(email, pass);
      }
      closeModal('signingModal');
      closeModal('emailModal');
      if (state.signingCancelled) { await auth.signOut(); return; }
      if (res && res.user) await handleAuthenticatedUser(res.user, true);
    } catch (e) {
      closeModal('signingModal');
      if (!state.signingCancelled) toast(authErrorText(e));
    }
  }

  async function resetEmailPassword() {
    const auth = fbInit();
    if (!auth) return;
    const email = ($('#emailAddr').value || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { toast('أدخل بريدك أولًا'); return; }
    try {
      await auth.sendPasswordResetEmail(email);
      toast('تم إرسال رابط إعادة تعيين كلمة المرور');
    } catch (e) {
      toast(authErrorText(e));
    }
  }

  function startGuest() {
    const guestUid = getOrCreateGuestUid();
    resetAccountState();
    const cached = loadLocalFor(guestUid);
    if (cached) {
      state.user = { ...state.user, ...cached.user, uid: guestUid, provider: 'guest' };
      state.contacts = dedupeContacts(cached.contacts);
      state.communities = Array.isArray(cached.communities) ? cached.communities : [];
      state.history = normalizeHistory(cached.history);
      state.prefs = { ...state.prefs, ...(cached.prefs || {}) };
    } else {
      state.user = {
        uid: guestUid,
        code: genCode(8),
        previousCodes: [],
        codeRotationMode: 'locked',
        autoRotateHours: 168,
        lastCodeRotatedAt: Date.now(),
        name: 'زائر',
        email: '',
        provider: 'guest',
        photo: null
      };
    }
    if (!state.user.code) state.user.code = genCode(8);
    saveLocal();
    applyPrefs();
    applyUserUI();
    updateBlockedUI();
    renderContacts();
    renderHistory();
    renderCommunities();
    enterApp();
  }

  function confirmLogout() {
    askConfirm(
      'تسجيل الخروج',
      'سيتم تسجيل خروجك من هذا الجهاز. رمزك وجهات اتصالك ومجتمعاتك ستبقى محفوظة ومرتبطة بحسابك.',
      () => {
        closeModal('confirmModal');
        logout();
      },
      'تسجيل الخروج'
    );
  }

  async function logout() {
    state.signingCancelled = true;
    if (state.activeCall) endCall(true, true);
    if (state.comActive) leaveCommunityCall();
    if (state.currentRoom) closeRoom();
    cleanupPresence();
    releaseWakeLock();
    resetAccountState();
    try { localStorage.removeItem('mening_last_uid'); } catch (_) {}
    applyUserUI();
    renderContacts();
    renderHistory();
    renderCommunities();
    try { sessionStorage.removeItem('mening_sid'); } catch (_) {}
    state.sessionId = genId('sid');
    if (state.fbAuth) {
      try { await state.fbAuth.signOut(); } catch (_) {}
    }
    $('#tabs').classList.add('hide');
    const lg = $('#login');
    lg.style.display = 'flex';
    requestAnimationFrame(() => lg.classList.remove('hide'));
    toast('تم تسجيل الخروج ومسح جلسة الحساب من الذاكرة');
  }

  function authErrorText(e) {
    const c = (e && e.code) || '';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'أُلغي تسجيل الدخول';
    if (c === 'auth/network-request-failed') return 'لا يوجد اتصال بالإنترنت';
    if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found') return 'البريد أو كلمة المرور غير صحيحة';
    if (c === 'auth/email-already-in-use') return 'هذا البريد مسجل مسبقًا، سجّل دخولك';
    if (c === 'auth/weak-password') return 'كلمة المرور ضعيفة';
    if (c === 'auth/unauthorized-domain') return 'نطاق الموقع غير مصرح به في Firebase';
    return 'تعذر تسجيل الدخول، حاول مجددًا';
  }

  /* ---------- Navigation & Theme ---------- */
  function enterApp() {
    const lg = $('#login');
    lg.classList.add('hide');
    setTimeout(() => { if (lg.classList.contains('hide')) lg.style.display = 'none'; }, 360);
    $('#tabs').classList.remove('hide');
    go('home');
  }

  function go(screenName) {
    const prev = state.currentScreen;
    state.currentScreen = screenName;
    const isFull = ['room', 'com-admin', 'call', 'incoming', 'sub-code', 'sub-privacy', 'sub-appearance', 'sub-manage'].includes(screenName);
    $$('.screen').forEach((s) => {
      if (s.id === 's-' + prev && prev !== screenName) {
        s.classList.remove('active');
        s.classList.add('leaving');
        setTimeout(() => s.classList.remove('leaving'), 360);
      } else if (s.id !== 's-' + screenName) {
        s.classList.remove('active', 'leaving');
      }
    });
    const target = $('#s-' + screenName);
    if (target) {
      target.classList.remove('leaving');
      target.classList.add('active');
    }
    $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.s === screenName));
    if ($('#tabs')) $('#tabs').classList.toggle('hide', isFull);
  }

  function applyPrefs() {
    const isDark = state.prefs.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    const darkTg = $('#tgDark');
    if (darkTg) darkTg.classList.toggle('on', isDark);
    const vidTg = $('#tgVideo');
    if (vidTg) vidTg.classList.toggle('on', state.prefs.video !== false);
    const notTg = $('#tgNotif');
    if (notTg) notTg.classList.toggle('on', state.prefs.notif !== false);
    $$('.qo').forEach((q) => q.classList.toggle('on', q.dataset.q === (state.prefs.quality || '720p')));
  }

  function applyUserUI() {
    const u = state.user;
    const codeText = u.code || '—';
    const letter = (u.name || 'م')[0];

    if ($('#homeCode')) $('#homeCode').textContent = codeText;
    if ($('#homeName')) $('#homeName').textContent = u.name || 'مستخدم';
    if ($('#homeProvider')) {
      $('#homeProvider').textContent = u.provider === 'google' ? 'حساب Google' : (u.provider === 'email' ? 'بريد إلكتروني' : 'وضع الزائر');
    }
    const homeAv = $('#homeAv');
    if (homeAv) homeAv.innerHTML = u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : esc(letter);

    const rotLabel = u.codeRotationMode === 'auto' ? 'تدوير تلقائي' : (u.codeRotationMode === 'manual' ? 'يدوي' : 'مثبّت');
    if ($('#homeLockText')) $('#homeLockText').textContent = rotLabel;

    if ($('#setName')) $('#setName').textContent = u.name || 'مستخدم';
    if ($('#setEmail')) $('#setEmail').textContent = u.email || '—';
    if ($('#setProvider')) $('#setProvider').textContent = u.provider === 'google' ? 'Google' : (u.provider === 'email' ? 'بريد إلكتروني' : 'زائر');
    if ($('#appVersionFooter')) $('#appVersionFooter').textContent = APP_VERSION;
    if ($('#setCode')) $('#setCode').textContent = codeText;
    if ($('#subCodeVal')) $('#subCodeVal').textContent = codeText;
    if ($('#tgRevokeOld')) $('#tgRevokeOld').classList.toggle('on', !!(state.privacy && state.privacy.revokeOldCode));
    if ($('#privWhoCall')) $('#privWhoCall').value = (state.privacy && state.privacy.whoCanCall) || 'everyone';
    if ($('#privWhoAdd')) $('#privWhoAdd').value = (state.privacy && state.privacy.whoCanAdd) || 'everyone';
    const setAv = $('#setAv');
    if (setAv) setAv.innerHTML = u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : esc(letter);

    // Code Rotation selector state
    $$('.rot-opt').forEach((el) => el.classList.toggle('on', el.dataset.rot === (u.codeRotationMode || 'locked')));
    const autoWrap = $('#autoRotWrap');
    if (autoWrap) autoWrap.style.display = u.codeRotationMode === 'auto' ? 'flex' : 'none';
    const autoSel = $('#autoRotHours');
    if (autoSel) autoSel.value = String(u.autoRotateHours || 168);
    const prevWrap = $('#prevCodesInfo');
    if (prevWrap) {
      prevWrap.textContent = u.previousCodes && u.previousCodes.length
        ? 'رموز سابقة محفوظة للتواصل: ' + u.previousCodes.slice(-3).join(' · ')
        : 'لا توجد رموز سابقة — رمزك الحالي هو الوحيد المرتبط بحسابك';
    }
  }

  /* ---------- Contacts CRUD + Deduplication + Long-Press ---------- */
  function openAddContact(prefillCode = '', prefillName = '') {
    state.editingContactId = null;
    state.pendingPhoto.ac = null;
    $('#acName').value = prefillName || '';
    $('#acCode').value = prefillCode ? normCode(prefillCode) : '';
    $('#acPhotoPrev').innerHTML = (prefillName || 'أ')[0];
    openModal('addContactModal');
  }

  async function saveContact() {
    const name = ($('#acName').value || '').trim();
    const rawCode = normCode($('#acCode').value || '');
    if (!name) { toast('أدخل اسم جهة الاتصال'); return; }
    if (rawCode.length < 4) { toast('أدخل رمزًا صحيحًا (4 أحرف على الأقل)'); return; }
    if (rawCode === normCode(state.user.code)) { toast('لا يمكنك إضافة رمزك الشخصي'); return; }

    // Resolve via Firestore codeDirectory (links to permanent UID & catches rotated codes!)
    let targetUid = '';
    let resolvedCode = rawCode;
    let resolvedPhoto = state.pendingPhoto.ac || null;
    const dir = await resolveCodeDirectory(rawCode);
    if (dir) {
      targetUid = dir.uid || '';
      if (dir.code) resolvedCode = normCode(dir.code);
      if (!resolvedPhoto && dir.photo) resolvedPhoto = dir.photo;
    }

    const existing = findContact(resolvedCode, targetUid) || findContact(rawCode, targetUid);
    if (existing) {
      // Update missing fields without creating a duplicate record
      if (!existing.targetUid && targetUid) existing.targetUid = targetUid;
      if (resolvedCode && !existing.knownCodes.includes(resolvedCode)) existing.knownCodes.push(resolvedCode);
      if (rawCode && !existing.knownCodes.includes(rawCode)) existing.knownCodes.push(rawCode);
      existing.code = resolvedCode;
      if (resolvedPhoto && !existing.photo) existing.photo = resolvedPhoto;
      scheduleCloudSave(true);
      closeModal('addContactModal');
      renderContacts();
      renderHistory();
      toast('جهة الاتصال موجودة مسبقًا وتم تحديث بياناتها');
      return;
    }

    const contact = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      targetUid,
      name,
      code: resolvedCode,
      knownCodes: Array.from(new Set([rawCode, resolvedCode].filter(Boolean))),
      letter: name[0],
      photo: resolvedPhoto,
      fav: false,
      calls: 0,
      lastCall: null,
      created: Date.now()
    };
    state.contacts.unshift(contact);
    scheduleCloudSave(true);
    closeModal('addContactModal');
    renderContacts();
    renderHistory();
    toast('تمت إضافة ' + name);
  }

  function openEditContact(id) {
    const c = state.contacts.find((x) => x.id === id);
    if (!c) return;
    state.editingContactId = id;
    state.pendingPhoto.ec = null;
    $('#ecName').value = c.name;
    $('#ecCode').value = c.code;
    $('#ecFav').classList.toggle('on', !!c.fav);
    $('#ecPhotoPrev').innerHTML = c.photo ? '<img src="' + esc(c.photo) + '" alt="">' : esc(c.letter || 'أ');
    openModal('editContactModal');
  }

  function updateContact() {
    const c = state.contacts.find((x) => x.id === state.editingContactId);
    if (!c) return;
    const name = ($('#ecName').value || '').trim();
    if (!name) { toast('أدخل الاسم'); return; }
    c.name = name;
    c.letter = name[0];
    c.fav = $('#ecFav').classList.contains('on');
    if (state.pendingPhoto.ec) c.photo = state.pendingPhoto.ec;
    scheduleCloudSave(true);
    closeModal('editContactModal');
    renderContacts();
    renderHistory();
    toast('تم تحديث ' + name);
  }

  function deleteContact(id) {
    const c = state.contacts.find((x) => x.id === id);
    if (!c) return;
    askConfirm('حذف جهة الاتصال', 'هل تريد حذف ' + c.name + ' من جهات اتصالك؟', () => {
      state.contacts = state.contacts.filter((x) => x.id !== id);
      state.selectedContactIds.delete(id);
      scheduleCloudSave(true);
      closeModal('confirmModal');
      renderContacts();
      renderHistory();
      toast('تم الحذف');
    }, 'حذف');
  }

  function toggleFav(id) {
    const c = state.contacts.find((x) => x.id === id);
    if (!c) return;
    c.fav = !c.fav;
    scheduleCloudSave(true);
    renderContacts();
    toast(c.fav ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة');
  }

  function toggleSelectMode(forceId = null) {
    if (forceId !== null) {
      state.selectMode = true;
      state.selectedContactIds.add(forceId);
    } else {
      state.selectMode = !state.selectMode;
      if (!state.selectMode) state.selectedContactIds.clear();
    }
    renderContacts();
  }

  function deleteSelectedContacts() {
    const count = state.selectedContactIds.size;
    if (!count) return;
    askConfirm('حذف جهات الاتصال المحددة', 'سيتم حذف ' + count + ' جهة اتصال.', () => {
      state.contacts = state.contacts.filter((c) => !state.selectedContactIds.has(c.id));
      state.selectedContactIds.clear();
      state.selectMode = false;
      scheduleCloudSave(true);
      closeModal('confirmModal');
      renderContacts();
      renderHistory();
      toast('تم حذف ' + count + ' جهة اتصال');
    }, 'حذف الكل');
  }

  function renderContacts() {
    const box = $('#contactsList');
    if (!box) return;
    const selBar = $('#selBar');
    if (selBar) {
      selBar.classList.toggle('show', state.selectMode);
      if ($('#selCount')) $('#selCount').textContent = 'محدد: ' + state.selectedContactIds.size;
    }
    box.classList.toggle('select-mode', state.selectMode);

    let list = state.contacts.slice();
    if (state.contactFilter === 'fav') list = list.filter((c) => c.fav);
    else if (state.contactFilter === 'recent') list = list.filter((c) => c.calls > 0);
    else if (state.contactFilter === 'new') list = list.filter((c) => Date.now() - (c.created || 0) < 3 * 86400000);

    const q = (state.contactQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter((c) =>
        (c.name || '').toLowerCase().includes(q) ||
        normCode(c.code).toLowerCase().includes(q)
      );
    }

    if (!list.length) {
      box.innerHTML = '<div class="empty"><div class="empty-ic">' + IC.users + '</div><h3>لا توجد جهات اتصال</h3><p>أضف جهة اتصال باستخدام رمزها للاتصال بها بسهولة</p></div>';
      return;
    }

    box.innerHTML = list.map((c) => {
      const sel = state.selectedContactIds.has(c.id);
      return '<div class="item-card ' + (sel ? 'selected' : '') + '" data-cid="' + c.id + '">' +
        '<div class="item-check">' + IC.check + '</div>' +
        avatarMarkup(c) +
        '<div class="item-body">' +
          '<div class="item-title">' + esc(c.name) + (c.fav ? ' <span class="fav-star">' + IC.starFill + '</span>' : '') + '</div>' +
          '<div class="item-code">' + esc(c.code) + '</div>' +
          '<div class="item-meta">' + (c.calls ? c.calls + ' مكالمة · ' + fmtDate(c.lastCall) : 'لم تتصل بعد') + '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button type="button" class="act-ic-btn call" data-act="audio" data-cid="' + c.id + '" title="مكالمة صوتية">' + IC.phone + '</button>' +
          '<button type="button" class="act-ic-btn" data-act="menu" data-cid="' + c.id + '" title="خيارات">' + IC.dots + '</button>' +
        '</div></div>';
    }).join('');

    bindContactCardEvents(box);
  }

  /* ---------- Long-Press Context Menu (Touch + Mouse, No Conflict!) ---------- */
  function bindContactCardEvents(container) {
    $$('.item-card[data-cid]', container).forEach((card) => {
      const cid = Number(card.dataset.cid);
      let timer = null;
      let startX = 0;
      let startY = 0;
      let longPressed = false;

      const clearHold = () => {
        if (timer) { clearTimeout(timer); timer = null; }
        card.classList.remove('pressing');
      };

      card.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        longPressed = false;
        startX = e.clientX;
        startY = e.clientY;
        card.classList.add('pressing');
        timer = setTimeout(() => {
          timer = null;
          longPressed = true;
          card.classList.remove('pressing');
          vib(18);
          openContactContextMenu(cid);
        }, 480);
      });

      card.addEventListener('pointermove', (e) => {
        if (!timer) return;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) clearHold();
      });
      card.addEventListener('pointerup', clearHold);
      card.addEventListener('pointercancel', clearHold);
      card.addEventListener('pointerleave', clearHold);

      card.addEventListener('contextmenu', (e) => {
        if (e.target.closest('button')) return;
        e.preventDefault();
        openContactContextMenu(cid);
      });

      card.addEventListener('click', (e) => {
        if (longPressed) { longPressed = false; return; }
        const btn = e.target.closest('button[data-act]');
        if (btn) {
          e.stopPropagation();
          const act = btn.dataset.act;
          if (act === 'audio') callContact(cid, false);
          else if (act === 'menu') openContactContextMenu(cid);
          return;
        }
        if (state.selectMode) {
          if (state.selectedContactIds.has(cid)) state.selectedContactIds.delete(cid);
          else state.selectedContactIds.add(cid);
          renderContacts();
        } else {
          callContact(cid, false);
        }
      });
    });
  }

  function openContactContextMenu(id) {
    const c = state.contacts.find((x) => x.id === id);
    if (!c) return;
    $('#ctxHeader').innerHTML = avatarMarkup(c, 'avatar-sm') +
      '<div><div class="nm">' + esc(c.name) + '</div><div class="cd">' + esc(c.code) + '</div></div>';
    $('#ctxItems').innerHTML = [
      { id: 'call', ic: IC.phone, label: 'بدء مكالمة صوتية', fn: () => { closeCtx(); callContact(id, false); } },
      { id: 'video', ic: IC.video, label: 'بدء مكالمة فيديو', fn: () => { closeCtx(); callContact(id, true); } },
      { id: 'edit', ic: IC.edit, label: 'تعديل بيانات جهة الاتصال', fn: () => { closeCtx(); openEditContact(id); } },
      { id: 'select', ic: IC.checkCircle, label: 'تحديد جهة الاتصال', fn: () => { closeCtx(); toggleSelectMode(id); } },
      { id: 'copy', ic: IC.copy, label: 'نسخ الرمز', fn: () => { closeCtx(); copyText(c.code, 'تم نسخ رمز ' + c.name); } },
      { id: 'fav', ic: IC.star, label: c.fav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة', fn: () => { closeCtx(); toggleFav(id); } },
      { id: 'block', ic: IC.ban, label: 'حظر المستخدم', danger: true, fn: () => { closeCtx(); blockUser({ uid: c.targetUid, code: c.code, name: c.name, photo: c.photo }); } },
      { id: 'del', ic: IC.trash, label: 'حذف جهة الاتصال', danger: true, fn: () => { closeCtx(); deleteContact(id); } }
    ].map((it) => '<button type="button" class="sheet-item ' + (it.danger ? 'danger' : '') + '" data-ctx="' + it.id + '"><span class="si-ic">' + it.ic + '</span>' + it.label + '</button>').join('');

    $('#ctxItems').onclick = (e) => {
      const b = e.target.closest('[data-ctx]');
      if (!b) return;
      const key = b.dataset.ctx;
      if (key === 'call') { closeCtx(); callContact(id, false); }
      else if (key === 'video') { closeCtx(); callContact(id, true); }
      else if (key === 'edit') { closeCtx(); openEditContact(id); }
      else if (key === 'select') { closeCtx(); toggleSelectMode(id); }
      else if (key === 'copy') { closeCtx(); copyText(c.code, 'تم نسخ الرمز'); }
      else if (key === 'fav') { closeCtx(); toggleFav(id); }
      else if (key === 'block') { closeCtx(); askConfirm('حظر المستخدم', 'لن يتمكن ' + c.name + ' من الاتصال بك بعد الحظر.', () => blockUser({ uid: c.targetUid, code: c.code, name: c.name, photo: c.photo }), 'حظر'); }
      else if (key === 'del') { closeCtx(); deleteContact(id); }
    };
    $('#ctxSheetBg').classList.add('show');
  }

  function closeCtx() {
    $('#ctxSheetBg').classList.remove('show');
  }


  /* ---------- User Blocking System (Per-Account) ---------- */
  function isBlocked(code, targetUid) {
    const nc = normCode(code);
    return (state.blockedUsers || []).some((b) =>
      (targetUid && b.uid && b.uid === targetUid) ||
      (nc && b.code && normCode(b.code) === nc)
    );
  }

  function blockUser({ uid = '', code = '', name = '', photo = null }) {
    const nc = normCode(code);
    if (!uid && !nc) return;
    if (isBlocked(nc, uid)) { toast('هذا المستخدم محظور بالفعل'); return; }
    state.blockedUsers.unshift({
      uid: uid || '',
      code: nc,
      name: name || nc || 'مستخدم',
      photo: photo || null,
      blockedAt: Date.now()
    });
    scheduleCloudSave(true);
    updateBlockedUI();
    toast('تم حظر ' + (name || nc));
  }

  function unblockUser(uidOrCode) {
    const nc = normCode(uidOrCode);
    state.blockedUsers = (state.blockedUsers || []).filter((b) =>
      !(b.uid && b.uid === uidOrCode) && !(nc && normCode(b.code) === nc)
    );
    scheduleCloudSave(true);
    updateBlockedUI();
    renderBlockedList();
    toast('تم إلغاء الحظر');
  }

  function updateBlockedUI() {
    const lbl = $('#blockedCountLbl');
    if (lbl) lbl.textContent = String((state.blockedUsers || []).length);
  }

  function renderBlockedList() {
    const box = $('#blockedList');
    if (!box) return;
    const list = state.blockedUsers || [];
    if (!list.length) {
      box.innerHTML = '<div class="empty" style="padding:18px"><p>لا يوجد مستخدمون محظورون حالياً</p></div>';
      return;
    }
    box.innerHTML = '<div class="tg-list">' + list.map((b) =>
      '<div class="tg-row">' + avatarMarkup(b, 'avatar-sm') +
        '<div class="item-body"><div class="item-title">' + esc(b.name || b.code) + '</div><div class="item-code">' + esc(b.code || '') + '</div></div>' +
        '<button type="button" class="btn-soft" data-unblock="' + esc(b.uid || b.code) + '">إلغاء الحظر</button>' +
      '</div>'
    ).join('') + '</div>';
    box.onclick = (e) => {
      const btn = e.target.closest('[data-unblock]');
      if (btn) unblockUser(btn.dataset.unblock);
    };
  }

  function openBlockedModal() {
    renderBlockedList();
    openModal('blockedModal');
  }

  /* ---------- Screen Wake Lock & Background Call Notifications ---------- */
  async function acquireWakeLock() {
    try {
      if ('wakeLock' in navigator && !state.wakeLock) {
        state.wakeLock = await navigator.wakeLock.request('screen');
        state.wakeLock.addEventListener('release', () => { state.wakeLock = null; });
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    try {
      if (state.wakeLock) { state.wakeLock.release(); state.wakeLock = null; }
    } catch (_) {}
  }

  async function requestNotifPermission() {
    try {
      if ('Notification' in window && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
    } catch (_) {}
  }

  async function showIncomingNotification(displayName, call) {
    try {
      if (state.prefs.notif === false) return;
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const title = call.video ? 'مكالمة فيديو واردة · MENING' : 'مكالمة صوتية واردة · MENING';
      const body = 'يتصل بك: ' + displayName;
      const opts = {
        body,
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        tag: 'mening-call-' + (call.id || call.remoteCode),
        requireInteraction: true,
        vibrate: [300, 150, 300, 150, 300]
      };
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
          return;
        }
      }
      new Notification(title, opts);
    } catch (_) {}
  }


  /* ---------- Privacy Controls & Full Data Deletion ---------- */
  function togglePrivacyKey(k) {
    if (!state.privacy) state.privacy = { whoCanCall: 'everyone', whoCanAdd: 'everyone', revokeOldCode: true };
    state.privacy[k] = !state.privacy[k];
    scheduleCloudSave(true);
    applyUserUI();
    toast(state.privacy[k] ? 'تم التفعيل' : 'تم الإيقاف');
  }

  function deleteSingleCommunity(code) {
    const nc = normCode(code);
    const c = state.communities.find((x) => normCode(x.code) === nc);
    if (!c) return;
    const isOwner = c.ownerUid === state.user.uid;
    askConfirm(
      isOwner ? 'حذف المجتمع' : 'مغادرة المجتمع',
      isOwner ? ('سيتم حذف مجتمع «' + c.name + '» نهائياً.') : ('هل تريد إزالة مجتمع «' + c.name + '» من قائمتك؟'),
      async () => {
        closeModal('confirmModal');
        state.communities = state.communities.filter((x) => normCode(x.code) !== nc);
        if (state.currentRoom && normCode(state.currentRoom.code) === nc) closeRoom();
        scheduleCloudSave(true);
        renderCommunities();
        if (isOwner && isSignedInCloud()) {
          try { await state.fbDb.collection('communities').doc(nc).delete(); } catch (_) {}
        }
        toast(isOwner ? 'تم حذف المجتمع' : 'تمت مغادرة المجتمع');
      },
      isOwner ? 'حذف نهائي' : 'مغادرة'
    );
  }

  function deleteAllHistory() {
    askConfirm('حذف سجل المكالمات', 'سيتم حذف جميع المكالمات المسجلة نهائياً.', () => {
      state.history = [];
      scheduleCloudSave(true);
      renderHistory();
      toast('تم حذف سجل المكالمات');
    }, 'حذف الكل');
  }

  function deleteAllContacts() {
    askConfirm('حذف جميع جهات الاتصال', 'سيتم مسح جميع جهات الاتصال المحفوظة نهائياً.', () => {
      state.contacts = [];
      scheduleCloudSave(true);
      renderContacts();
      toast('تم حذف جميع جهات الاتصال');
    }, 'حذف الكل');
  }

  function deleteAllCommunities() {
    askConfirm('حذف جميع المجتمعات', 'سيتم مسح قائمة المجتمعات من حسابك وحذف ما تملكه.', async () => {
      if (isSignedInCloud()) {
        for (const c of state.communities) {
          if (c.ownerUid === state.user.uid) {
            try { await state.fbDb.collection('communities').doc(normCode(c.code)).delete(); } catch (_) {}
          }
        }
      }
      state.communities = [];
      scheduleCloudSave(true);
      renderCommunities();
      toast('تم حذف ومغادرة جميع المجتمعات');
    }, 'حذف الكل');
  }

  function deleteAllAccountData() {
    askConfirm('مسح جميع بيانات الحساب', 'سيتم مسح جهات الاتصال وسجل المكالمات والمجتمعات والرمز القديم نهائياً.', async () => {
      const uid = state.user.uid;
      const oldCode = normCode(state.user.code);
      if (isSignedInCloud() && oldCode) {
        try { await state.fbDb.collection('codeDirectory').doc(oldCode).delete(); } catch (_) {}
        try { await state.fbDb.collection('presence').doc(oldCode).delete(); } catch (_) {}
      }
      state.contacts = [];
      state.communities = [];
      state.history = [];
      state.blockedUsers = [];
      state.user.previousCodes = [];
      scheduleCloudSave(true);
      if (uid) { try { localStorage.removeItem(storageKey(uid)); } catch (_) {} }
      renderContacts();
      renderHistory();
      renderCommunities();
      updateBlockedUI();
      toast('تم مسح جميع بيانات الحساب بنجاح');
    }, 'مسح نهائي');
  }

  /* ---------- Call History ---------- */
  function recordCallHistory(entry) {
    const item = {
      id: genId('h'),
      code: normCode(entry.code || ''),
      targetUid: entry.targetUid || '',
      name: entry.name || entry.code || 'مكالمة',
      letter: entry.letter || (entry.name || 'م')[0],
      photo: entry.photo || null,
      video: !!entry.video,
      direction: entry.direction || 'outgoing', // outgoing | incoming | missed | rejected
      durationSec: Number(entry.durationSec) || 0,
      at: Number(entry.at) || Date.now()
    };
    state.history.unshift(item);
    if (state.history.length > 300) state.history = state.history.slice(0, 300);

    const c = findContact(item.code, item.targetUid);
    if (c) {
      c.calls = (c.calls || 0) + 1;
      c.lastCall = item.at;
    }
    scheduleCloudSave(true);
    renderHistory();
    renderContacts();
    return item.id;
  }

  function updateCallHistoryDuration(id, sec, directionOverride) {
    if (!id) return;
    const h = state.history.find((x) => x.id === id);
    if (!h) return;
    if (sec > 0) h.durationSec = Math.floor(sec);
    if (directionOverride) h.direction = directionOverride;
    scheduleCloudSave();
    renderHistory();
  }

  function deleteCallHistoryItem(id) {
    state.history = state.history.filter((h) => h.id !== id);
    scheduleCloudSave(true);
    renderHistory();
    toast('تم حذف السجل');
  }

  function renderHistory() {
    const box = $('#recentCalls');
    if (!box) return;
    let list = state.history.slice();
    if (state.historyFilter !== 'all') {
      if (state.historyFilter === 'missed') {
        list = list.filter((h) => h.direction === 'missed' || h.direction === 'rejected');
      } else {
        list = list.filter((h) => h.direction === state.historyFilter);
      }
    }
    if (!list.length) {
      box.innerHTML = '<div class="empty"><div class="empty-ic">' + IC.phone + '</div><h3>سجل المكالمات فارغ</h3><p>ستظهر هنا مكالماتك الواردة والصادرة والفائتة</p></div>';
      return;
    }

    const dirMeta = {
      outgoing: { cls: 'out', ic: IC.arrowOut, txt: 'صادرة' },
      incoming: { cls: 'in', ic: IC.arrowIn, txt: 'واردة' },
      missed: { cls: 'miss', ic: IC.missed, txt: 'فائتة' },
      rejected: { cls: 'miss', ic: IC.missed, txt: 'مرفوضة' }
    };

    box.innerHTML = list.slice(0, 50).map((h) => {
      const c = findContact(h.code, h.targetUid);
      const dm = dirMeta[h.direction] || dirMeta.outgoing;
      const dur = h.durationSec ? ' · ' + fmtDuration(h.durationSec) : '';
      const display = c ? c.name : (h.name || h.code);
      const avItem = c || { name: display, letter: h.letter, photo: h.photo };
      return '<div class="item-card">' +
        avatarMarkup(avItem) +
        '<div class="item-body" data-redial="' + esc(h.id) + '">' +
          '<div class="item-title">' + esc(display) + '</div>' +
          '<div class="item-code">' + esc(h.code) + '</div>' +
          '<div class="item-meta">' +
            '<span class="dir-badge ' + dm.cls + '">' + dm.ic + ' ' + dm.txt + '</span>' +
            '<span>· ' + fmtDate(h.at) + dur + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          (!c ? '<button type="button" class="act-ic-btn" data-hadd="' + esc(h.id) + '" title="إضافة لجهات الاتصال">' + IC.plus + '</button>' : '') +
          '<button type="button" class="act-ic-btn call" data-hcall="' + esc(h.id) + '" title="إعادة الاتصال">' + (h.video ? IC.video : IC.phone) + '</button>' +
          '<button type="button" class="act-ic-btn del" data-hdel="' + esc(h.id) + '" title="حذف">' + IC.trash + '</button>' +
        '</div></div>';
    }).join('');

    box.onclick = (e) => {
      const delBtn = e.target.closest('[data-hdel]');
      if (delBtn) { deleteCallHistoryItem(delBtn.dataset.hdel); return; }
      const addBtn = e.target.closest('[data-hadd]');
      if (addBtn) {
        const h = state.history.find((x) => x.id === addBtn.dataset.hadd);
        if (h) openAddContact(h.code, h.name !== h.code ? h.name : '');
        return;
      }
      const callBtn = e.target.closest('[data-hcall], [data-redial]');
      if (callBtn) {
        const id = callBtn.dataset.hcall || callBtn.dataset.redial;
        const h = state.history.find((x) => x.id === id);
        if (h) startCall(h.name, h.code, h.video, h.targetUid, h.photo);
      }
    };
  }

  /* ---------- Communities & Telegram-Style Admin Hub ---------- */
  const COM_ICONS = {
    users: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>',
    shield: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    star: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
    bolt: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>',
    globe: '<svg class="ic ic-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z"/></svg>',
    code: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>',
    music: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    book: '<svg class="ic ic-sm" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>'
  };
  function comAvatarInner(c) {
    if (c && c.photo) return '<img src="' + esc(c.photo) + '" alt="">';
    if (c && c.icon && COM_ICONS[c.icon]) return COM_ICONS[c.icon];
    return esc(((c && c.name) || 'م')[0]);
  }

  const DEFAULT_PERMS = {
    canEditInfo: false,
    canSendMessages: true,
    canSendLinks: true,
    canStartCalls: true,
    canPinMessages: false,
    canInvite: true,
    micPolicy: 'all' // 'all' | 'mods' | 'none'
  };

  const SENDER_COLORS = ['#2AABEE', '#31B545', '#E55C3C', '#9B51E0', '#F2994A', '#00A884', '#D6336C'];
  function senderColor(uidOrCode) {
    const s = String(uidOrCode || 'x');
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return SENDER_COLORS[h % SENDER_COLORS.length];
  }

  function normCommunity(d, codeFallback) {
    const perms = { ...DEFAULT_PERMS, ...(d && d.permissions ? d.permissions : {}) };
    return {
      code: normCode((d && d.code) || codeFallback || ''),
      name: (d && d.name) || ('مجتمع ' + (codeFallback || '')),
      description: (d && d.description) || '',
      photo: (d && d.photo) || null,
      icon: (d && d.icon) || '',
      type: (d && d.type) || 'both',
      approve: !!(d && d.approve),
      ownerUid: (d && d.ownerUid) || '',
      ownerCode: (d && d.ownerCode) || '',
      modUids: Array.isArray(d && d.modUids) ? d.modUids : [],
      memberUids: Array.isArray(d && d.memberUids) ? d.memberUids : [],
      memberList: Array.isArray(d && d.memberList) ? d.memberList : [],
      pendingUids: Array.isArray(d && d.pendingUids) ? d.pendingUids : [],
      pendingList: Array.isArray(d && d.pendingList) ? d.pendingList : [],
      bannedUids: Array.isArray(d && d.bannedUids) ? d.bannedUids : [],
      bannedList: Array.isArray(d && d.bannedList) ? d.bannedList : [],
      mutedUids: Array.isArray(d && d.mutedUids) ? d.mutedUids : [],
      slowModeSec: Number((d && d.slowModeSec) || 0),
      pinnedMsg: (d && d.pinnedMsg) || null,
      permissions: perms,
      recentActions: Array.isArray(d && d.recentActions) ? d.recentActions : [],
      createdAt: (d && d.createdAt) || Date.now(),
      updatedAt: (d && d.updatedAt) || Date.now()
    };
  }

  function myRoleInRoom(r) {
    if (!r) return 'member';
    if (r.ownerUid === state.user.uid) return 'owner';
    if ((r.modUids || []).includes(state.user.uid)) return 'mod';
    return 'member';
  }

  function isRoomMod(r) {
    const role = myRoleInRoom(r);
    return role === 'owner' || role === 'mod';
  }

  function canUserSendInRoom(r) {
    if (!r) return { ok: false, reason: 'لا يوجد مجتمع مفتوح' };
    if (isRoomMod(r)) return { ok: true };
    if ((r.mutedUids || []).includes(state.user.uid)) return { ok: false, reason: 'أنت مكتوم في هذا المجتمع حالياً' };
    const perms = { ...DEFAULT_PERMS, ...(r.permissions || {}) };
    if (perms.canSendMessages === false) return { ok: false, reason: 'الكتابة مقتصرة على المشرفين حالياً' };
    return { ok: true };
  }

  function canUserPinInRoom(r) {
    if (!r) return false;
    if (isRoomMod(r)) return true;
    const perms = { ...DEFAULT_PERMS, ...(r.permissions || {}) };
    return perms.canPinMessages === true && !(r.mutedUids || []).includes(state.user.uid);
  }

  function appendAuditAction(r, text) {
    const entry = {
      id: genId('act'),
      text,
      actorUid: state.user.uid,
      actorName: state.user.name || state.user.code,
      ts: Date.now()
    };
    const arr = Array.isArray(r.recentActions) ? r.recentActions.slice(0, 39) : [];
    arr.unshift(entry);
    return arr;
  }

  async function updateCommunityDoc(roomCode, patch, auditText = '') {
    const nc = normCode(roomCode);
    const r = state.currentRoom && normCode(state.currentRoom.code) === nc ? state.currentRoom : null;
    const finalPatch = { ...patch, updatedAt: Date.now() };
    if (auditText && r) {
      finalPatch.recentActions = appendAuditAction(r, auditText);
    }
    if (r) {
      Object.assign(r, finalPatch);
      const localC = state.communities.find((c) => normCode(c.code) === nc);
      if (localC) {
        localC.name = r.name;
        localC.description = r.description;
        localC.photo = r.photo;
        localC.type = r.type;
        localC.approve = !!r.approve;
        localC.memberCount = (r.memberUids || []).length || 1;
      }
      saveLocal();
    }
    if (isSignedInCloud()) {
      try {
        await state.fbDb.collection('communities').doc(nc).update(finalPatch);
      } catch (e) {
        console.warn('Community update failed:', e);
        toast('تعذر حفظ التغيير على الخادم (تحقق من الصلاحية أو الاتصال)');
        return false;
      }
    }
    if (state.currentRoom && normCode(state.currentRoom.code) === nc) {
      syncRoomHeaderUI();
      if (state.currentScreen === 'com-admin') renderComAdmin();
    }
    renderCommunities();
    return true;
  }

  async function createCommunity() {
    const name = ($('#comName').value || '').trim();
    const desc = ($('#comDesc') ? $('#comDesc').value : '').trim();
    const type = $('#comType').value || 'both';
    const approve = $('#comApprove').classList.contains('on');
    if (!name) { toast('أدخل اسم المجتمع'); return; }

    const code = 'C' + genCode(6);
    const now = Date.now();
    const docData = normCommunity({
      code,
      name,
      description: desc,
      photo: null,
      type,
      approve,
      ownerUid: state.user.uid,
      ownerCode: normCode(state.user.code),
      modUids: [state.user.uid],
      memberUids: [state.user.uid],
      memberList: [{ uid: state.user.uid, code: normCode(state.user.code), name: state.user.name, photo: state.user.photo || null, role: 'owner' }],
      pendingUids: [],
      pendingList: [],
      bannedUids: [],
      bannedList: [],
      mutedUids: [],
      slowModeSec: 0,
      pinnedMsg: null,
      permissions: { ...DEFAULT_PERMS },
      recentActions: [{ id: genId('act'), text: 'أنشأ المجتمع', actorUid: state.user.uid, actorName: state.user.name || state.user.code, ts: now }],
      createdAt: now,
      updatedAt: now
    }, code);

    if (isSignedInCloud()) {
      try {
        await state.fbDb.collection('communities').doc(code).set(docData);
      } catch (e) {
        toast('تعذر إنشاء المجتمع على الخادم، تحقق من الاتصال');
        return;
      }
    }

    state.communities.unshift({
      code, name, description: desc, photo: null, type, approve,
      ownerUid: state.user.uid,
      ownerCode: normCode(state.user.code),
      memberCount: 1,
      joinedAt: now
    });
    scheduleCloudSave(true);
    closeModal('createModal');
    $('#comName').value = '';
    if ($('#comDesc')) $('#comDesc').value = '';
    renderCommunities();
    copyText(code, 'تم إنشاء المجتمع ونسخ رمزه: ' + code);
    openRoom(code);
  }

  async function joinCommunity() {
    const raw = ($('#joinCode').value || '').trim();
    if (!raw) { toast('أدخل رمز المجتمع'); return; }
    const m = raw.match(/([Cc][A-Za-z0-9]{4,})/);
    const code = normCode(m ? m[1] : raw);

    if (!isSignedInCloud()) {
      toast('سجّل دخولك أولًا للانضمام إلى المجتمعات المتزامنة');
      return;
    }

    try {
      const ref = state.fbDb.collection('communities').doc(code);
      const snap = await ref.get();
      if (!snap.exists) {
        toast('لم يتم العثور على مجتمع بهذا الرمز');
        return;
      }
      const d = normCommunity(snap.data() || {}, code);
      if (d.bannedUids.includes(state.user.uid)) {
        toast('تم حظرك من هذا المجتمع');
        return;
      }
      const isMember = d.ownerUid === state.user.uid || d.memberUids.includes(state.user.uid);
      if (!isMember) {
        if (d.approve) {
          const pendingUids = Array.from(new Set(d.pendingUids.concat(state.user.uid)));
          const pendingList = d.pendingList.filter((x) => x.uid !== state.user.uid)
            .concat({ uid: state.user.uid, code: normCode(state.user.code), name: state.user.name, photo: state.user.photo || null });
          await ref.update({ pendingUids, pendingList, updatedAt: Date.now() });
          toast('تم إرسال طلب الانضمام بانتظار موافقة المشرف');
          $('#joinCode').value = '';
          return;
        }
        const memberUids = Array.from(new Set(d.memberUids.concat(state.user.uid)));
        const memberList = d.memberList.filter((x) => x.uid !== state.user.uid)
          .concat({ uid: state.user.uid, code: normCode(state.user.code), name: state.user.name, photo: state.user.photo || null, role: 'member' });
        await ref.update({ memberUids, memberList, updatedAt: Date.now() });
      }

      const existsLocal = state.communities.find((c) => normCode(c.code) === code);
      if (!existsLocal) {
        state.communities.unshift({
          code,
          name: d.name,
          description: d.description,
          photo: d.photo,
          type: d.type,
          approve: d.approve,
          ownerUid: d.ownerUid,
          memberCount: d.memberUids.length || 1,
          joinedAt: Date.now()
        });
        scheduleCloudSave(true);
      }
      $('#joinCode').value = '';
      renderCommunities();
      openRoom(code);
    } catch (e) {
      toast('تعذر الانضمام إلى المجتمع');
    }
  }

  async function syncJoinedCommunitiesList() {
    if (!isSignedInCloud()) return;
    try {
      const qs = await state.fbDb.collection('communities')
        .where('memberUids', 'array-contains', state.user.uid)
        .get();
      if (qs.empty) return;
      qs.docs.forEach((doc) => {
        const d = normCommunity(doc.data() || {}, doc.id);
        const ex = state.communities.find((c) => normCode(c.code) === d.code);
        if (ex) {
          ex.name = d.name;
          ex.description = d.description;
          ex.photo = d.photo;
          ex.type = d.type;
          ex.approve = d.approve;
          ex.memberCount = d.memberUids.length || 1;
        } else {
          state.communities.unshift({
            code: d.code,
            name: d.name,
            description: d.description,
            photo: d.photo,
            type: d.type,
            approve: d.approve,
            ownerUid: d.ownerUid,
            memberCount: d.memberUids.length || 1,
            joinedAt: d.createdAt || Date.now()
          });
        }
      });
      saveLocal();
      renderCommunities();
    } catch (_) {}
  }

  function renderCommunities() {
    const box = $('#communitiesList');
    if (!box) return;
    if (!state.communities.length) {
      box.innerHTML = '<div class="empty"><div class="empty-ic">' + IC.users + '</div><h3>لا توجد مجتمعات بعد</h3><p>أنشئ مجتمعًا جديدًا أو انضم باستخدام رمز الدعوة</p></div>';
      return;
    }
    const tLabel = { text: 'نصي', video: 'فيديو', both: 'نصي + فيديو' };
    box.innerHTML = '<div class="tg-list">' + state.communities.map((c) => {
      const av = '<div class="avatar" style="background:' + (c.photo ? 'transparent' : senderColor(c.code)) + ';color:#fff">' + comAvatarInner(c) + '</div>';
      const sub = c.description ? esc(c.description) : ((c.memberCount || 1) + ' عضو · ' + (tLabel[c.type] || 'نصي + فيديو'));
      return '<div class="tg-row" data-openroom="' + esc(c.code) + '">' +
        av +
        '<div class="item-body">' +
          '<div class="item-title">' + esc(c.name) + (c.approve ? ' <span class="role-pill mod">' + IC.lock + '</span>' : '') + '</div>' +
          '<div class="item-preview">' + sub + '</div>' +
          '<div class="item-meta"><span>' + (c.memberCount || 1) + ' عضو</span><span>·</span><span class="item-code">' + esc(c.code) + '</span></div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button type="button" class="act-ic-btn" data-copyroom="' + esc(c.code) + '" title="نسخ الرمز">' + IC.copy + '</button>' +
          '<button type="button" class="act-ic-btn del" data-delroom="' + esc(c.code) + '" title="حذف أو مغادرة">' + IC.trash + '</button>' +
        '</div></div>';
    }).join('') + '</div>';

    box.onclick = (e) => {
      const cp = e.target.closest('[data-copyroom]');
      if (cp) { e.stopPropagation(); copyText(cp.dataset.copyroom, 'تم نسخ رمز المجتمع'); return; }
      const dl = e.target.closest('[data-delroom]');
      if (dl) { e.stopPropagation(); deleteSingleCommunity(dl.dataset.delroom); return; }
      const card = e.target.closest('[data-openroom]');
      if (card) openRoom(card.dataset.openroom);
    };
  }

  function syncRoomHeaderUI() {
    const r = state.currentRoom;
    if (!r) return;
    $('#roomName').textContent = r.name || r.code;
    const role = myRoleInRoom(r);
    const roleTxt = role === 'owner' ? 'المالك' : (role === 'mod' ? 'مشرف' : 'عضو');
    const slowTxt = r.slowModeSec ? (' · بطء ' + (r.slowModeSec >= 60 ? (r.slowModeSec / 60) + 'د' : r.slowModeSec + 'ث')) : '';
    $('#roomMeta').textContent = ((r.memberUids || []).length || 1) + ' عضو · ' + roleTxt + slowTxt;
    const av = $('#roomAvatar');
    if (av) {
      av.innerHTML = comAvatarInner(r);
      av.style.background = r.photo ? 'transparent' : senderColor(r.code);
      av.style.color = '#fff';
    }
    const pinBanner = $('#pinnedBanner');
    if (pinBanner) {
      if (r.pinnedMsg && r.pinnedMsg.text) {
        pinBanner.classList.add('show');
        $('#pinnedTxt').textContent = r.pinnedMsg.text;
      } else {
        pinBanner.classList.remove('show');
      }
    }
    if ($('#tabVideo')) {
      const perms = { ...DEFAULT_PERMS, ...(r.permissions || {}) };
      const allowVid = r.type !== 'text' && (isRoomMod(r) || perms.canStartCalls !== false);
      $('#tabVideo').style.display = allowVid ? 'flex' : 'none';
    }
    // Composer lock notice
    const sendCheck = canUserSendInRoom(r);
    const chatBar = $('#chatBar');
    const lockedNotice = $('#chatLockedNotice');
    const chatTabActive = !$('#roomVideo') || $('#roomVideo').style.display !== 'flex';
    if (chatTabActive) {
      if (sendCheck.ok) {
        if (chatBar) chatBar.style.display = 'flex';
        if (lockedNotice) lockedNotice.style.display = 'none';
      } else {
        if (chatBar) chatBar.style.display = 'none';
        if (lockedNotice) {
          lockedNotice.style.display = 'block';
          lockedNotice.textContent = sendCheck.reason;
        }
      }
    }
    // Pending badge on manage button
    const badge = $('#roomPendingBadge');
    if (badge) {
      const cnt = isRoomMod(r) ? (r.pendingList || []).length : 0;
      badge.textContent = String(cnt);
      badge.style.display = cnt > 0 ? 'inline-grid' : 'none';
    }
  }

  function openRoom(code) {
    const nc = normCode(code);
    const localMeta = state.communities.find((c) => normCode(c.code) === nc) || { code: nc, name: 'مجتمع ' + nc, type: 'both' };
    state.currentRoom = normCommunity(localMeta, nc);
    state.roomMessages.clear();
    state.replyTo = null;
    updateReplyBar();

    syncRoomHeaderUI();
    $('#roomChat').innerHTML = '<div style="margin:auto;text-align:center;color:var(--ink-3);font-size:13px">جاري تحميل الرسائل...</div>';
    switchRoomTab('chat');
    go('room');

    if (state.roomMsgUnsub) { try { state.roomMsgUnsub(); } catch (_) {} state.roomMsgUnsub = null; }
    if (state.roomDocUnsub) { try { state.roomDocUnsub(); } catch (_) {} state.roomDocUnsub = null; }

    if (!isSignedInCloud()) {
      $('#roomMeta').textContent = 'وضع محلي — سجّل دخولك لمزامنة الرسائل';
      renderRoomMessages();
      return;
    }

    const ref = state.fbDb.collection('communities').doc(nc);
    state.roomDocUnsub = ref.onSnapshot((snap) => {
      if (!snap.exists) {
        state.communities = state.communities.filter((x) => normCode(x.code) !== nc);
        scheduleCloudSave(true);
        closeRoom();
        renderCommunities();
        toast('تم حذف هذا المجتمع');
        return;
      }
      state.currentRoom = normCommunity(snap.data() || {}, nc);
      syncRoomHeaderUI();
      if (state.currentScreen === 'com-admin') renderComAdmin();
    }, () => {});

    state.roomMsgUnsub = ref.collection('messages')
      .orderBy('createdAt', 'asc')
      .limitToLast(200)
      .onSnapshot((qs) => {
        const aliveIds = new Set();
        qs.docs.forEach((doc) => {
          aliveIds.add(doc.id);
          const d = doc.data() || {};
          const existing = state.roomMessages.get(doc.id);
          if (existing && existing.deleted && !d.deleted) { return; }
          state.roomMessages.set(doc.id, { ...d, id: doc.id, status: 'sent' });
        });
        // Remove messages deleted by mods (keep local sending/failed)
        for (const [k, v] of state.roomMessages.entries()) {
          if (v.status === 'sent' && !aliveIds.has(k)) state.roomMessages.delete(k);
        }
        renderRoomMessages();
      }, (err) => {
        console.warn('Room messages listener error:', err);
        $('#roomChat').innerHTML = '<div class="empty" style="margin:auto"><p>تعذر تحميل رسائل المجتمع. تأكد من عضويتك واتصالك بالإنترنت.</p></div>';
      });
  }

  function closeRoom() {
    if (state.roomMsgUnsub) { try { state.roomMsgUnsub(); } catch (_) {} state.roomMsgUnsub = null; }
    if (state.roomDocUnsub) { try { state.roomDocUnsub(); } catch (_) {} state.roomDocUnsub = null; }
    if (state.comActive) leaveCommunityCall();
    state.currentRoom = null;
    state.roomMessages.clear();
    state.replyTo = null;
    updateReplyBar();
    go('groups');
  }

  function switchRoomTab(tab) {
    $$('.room-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
    const chat = tab === 'chat';
    $('#roomChat').style.display = chat ? 'flex' : 'none';
    $('#roomVideo').style.display = chat ? 'none' : 'flex';
    if (!chat) {
      if ($('#chatBar')) $('#chatBar').style.display = 'none';
      if ($('#chatLockedNotice')) $('#chatLockedNotice').style.display = 'none';
      if ($('#replyBar')) $('#replyBar').classList.remove('show');
    } else {
      syncRoomHeaderUI();
      updateReplyBar();
    }
  }

  function updateReplyBar() {
    const bar = $('#replyBar');
    if (!bar) return;
    if (state.replyTo && state.replyTo.text) {
      bar.classList.add('show');
      $('#replyBarName').textContent = state.replyTo.senderName || 'عضو';
      $('#replyBarText').textContent = state.replyTo.text;
    } else {
      bar.classList.remove('show');
    }
  }

  function cancelReply() {
    state.replyTo = null;
    updateReplyBar();
  }

  function scrollToPinned() {
    const r = state.currentRoom;
    if (!r || !r.pinnedMsg || !r.pinnedMsg.id) return;
    const el = $('#roomChat [data-msgid="' + r.pinnedMsg.id + '"]');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.style.outline = '2px solid var(--primary)';
      setTimeout(() => { el.style.outline = ''; }, 1400);
    } else {
      toast('الرسالة المثبتة: ' + r.pinnedMsg.text.slice(0, 60));
    }
  }

  function renderRoomMessages() {
    const box = $('#roomChat');
    if (!box) return;
    const msgs = Array.from(state.roomMessages.values())
      .filter((m) => !state.hiddenMsgIds.has(m.id))
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    if (!msgs.length) {
      box.innerHTML = '<div style="margin:auto;text-align:center;color:var(--ink-3);font-size:13px;background:var(--surface);padding:8px 16px;border-radius:999px">لا توجد رسائل بعد. ابدأ المحادثة!</div>';
      return;
    }
    const statusIcon = {
      sending: IC.clock,
      sent: IC.checkDouble,
      failed: IC.alert
    };
    const pinnedId = state.currentRoom && state.currentRoom.pinnedMsg ? state.currentRoom.pinnedMsg.id : null;
    const html = msgs.map((m) => {
      const isMe = m.senderUid === state.user.uid;
      const t = m.createdAt ? new Date(m.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '';
      const stTxt = m.status === 'sending' ? 'جاري الإرسال' : (m.status === 'failed' ? 'فشل — اضغط للإعادة' : t);
      const replyHtml = m.replyTo && m.replyTo.text
        ? '<div class="msg-reply"><div class="rn">' + esc(m.replyTo.senderName || 'رسالة') + '</div><div class="rt">' + esc(m.replyTo.text) + '</div></div>'
        : '';
      if (m.deleted) {
        const delText = m.deletedByMod ? 'تم حذف هذه الرسالة بواسطة المشرف' : 'تم حذف هذه الرسالة';
        return '<div class="msg-bubble deleted ' + (isMe ? 'me' : '') + '" data-msgid="' + esc(m.id) + '">' +
          '<div class="msg-text">' + IC.ban + ' <span>' + delText + '</span></div>' +
          '<div class="msg-foot"><span>' + t + '</span></div>' +
        '</div>';
      }
      const rxEntries = m.reactions && typeof m.reactions === 'object'
        ? Object.entries(m.reactions).filter(([, arr]) => Array.isArray(arr) && arr.length > 0)
        : [];
      const rxHtml = rxEntries.length
        ? '<div class="msg-reactions">' + rxEntries.map(([em, arr]) => {
            const mine = arr.includes(state.user.uid);
            return '<button type="button" class="react-pill ' + (mine ? 'mine' : '') + '" data-react="' + esc(em) + '" data-rmsg="' + esc(m.id) + '">' + esc(em) + ' ' + arr.length + '</button>';
          }).join('') + '</div>'
        : '';
      return '<div class="msg-bubble ' + (isMe ? 'me ' : '') + (m.status === 'failed' ? 'failed' : '') + '" data-msgid="' + esc(m.id) + '">' +
        (!isMe ? '<div class="msg-sender" style="color:' + senderColor(m.senderUid || m.senderCode) + '">' + esc(m.senderName || m.senderCode || 'عضو') + '</div>' : '') +
        replyHtml +
        '<div class="msg-text">' + esc(m.text) + '</div>' +
        rxHtml +
        '<div class="msg-foot">' + (pinnedId === m.id ? IC.pin + ' ' : '') + '<span>' + stTxt + '</span>' + (isMe ? (statusIcon[m.status] || '') : '') + '</div>' +
      '</div>';
    }).join('');
    const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
    box.innerHTML = html;
    if (nearBottom) box.scrollTop = box.scrollHeight;

    box.onclick = (e) => {
      const rx = e.target.closest('[data-react]');
      if (rx) { e.stopPropagation(); toggleMsgReaction(rx.dataset.rmsg, rx.dataset.react); return; }
      const fail = e.target.closest('.msg-bubble.failed');
      if (fail) { retryMessage(fail.dataset.msgid); return; }
      const bub = e.target.closest('.msg-bubble');
      if (bub && bub.dataset.msgid) openMsgContextMenu(bub.dataset.msgid);
    };
  }

  async function toggleMsgReaction(msgId, emoji) {
    const m = state.roomMessages.get(msgId);
    const r = state.currentRoom;
    if (!m || !r || m.deleted) return;
    const reactions = (m.reactions && typeof m.reactions === 'object') ? JSON.parse(JSON.stringify(m.reactions)) : {};
    const list = Array.isArray(reactions[emoji]) ? reactions[emoji] : [];
    if (list.includes(state.user.uid)) {
      reactions[emoji] = list.filter((u) => u !== state.user.uid);
    } else {
      reactions[emoji] = list.concat(state.user.uid);
    }
    m.reactions = reactions;
    renderRoomMessages();
    if (isSignedInCloud()) {
      try {
        await state.fbDb.collection('communities').doc(normCode(r.code)).collection('messages').doc(msgId).update({ reactions });
      } catch (_) {}
    }
  }

  function showVersionInfo() {
    toast('إصدار تطبيق MENING الحالي: ' + APP_VERSION + ' (تحديثات: V1.1 ثم V1.1.1 ثم V2.0)');
  }

  function openMsgContextMenu(msgId) {
    const m = state.roomMessages.get(msgId);
    const r = state.currentRoom;
    if (!m || !r) return;
    state.ctxMsgId = msgId;
    const isMe = m.senderUid === state.user.uid;
    const canPin = canUserPinInRoom(r);
    const canDel = isMe || isRoomMod(r);
    const isPinned = r.pinnedMsg && r.pinnedMsg.id === msgId;
    if (m.deleted) return;
    const emojis = ['❤️', '👍', '😂', '🔥', '👏', '😮'];
    const items = [
      '<div class="react-bar">' + emojis.map((em) => '<button type="button" data-mreact="' + em + '">' + em + '</button>').join('') + '</div>',
      '<button type="button" class="sheet-item" data-mact="reply">' + IC.reply + '<span>رد على الرسالة</span></button>',
      '<button type="button" class="sheet-item" data-mact="copy">' + IC.copy + '<span>نسخ النص</span></button>'
    ];
    if (canPin) {
      items.push('<button type="button" class="sheet-item" data-mact="pin">' + IC.pin + '<span>' + (isPinned ? 'إلغاء تثبيت الرسالة' : 'تثبيت في أعلى المجتمع') + '</span></button>');
    }
    if (canDel) {
      items.push('<button type="button" class="sheet-item danger" data-mact="delAll">' + IC.trash + '<span>حذف لدى الجميع</span></button>');
    }
    items.push('<button type="button" class="sheet-item" data-mact="delMe">' + IC.trash + '<span>حذف لدي فقط</span></button>');
    const list = $('#msgCtxItems');
    if (list) list.innerHTML = items.join('');
    const bg = $('#msgCtxSheetBg');
    if (bg) bg.classList.add('show');
    if (list) {
      list.onclick = (e) => {
        const rbtn = e.target.closest('[data-mreact]');
        if (rbtn) { closeMsgCtx(); toggleMsgReaction(m.id, rbtn.dataset.mreact); return; }
        const btn = e.target.closest('[data-mact]');
        if (!btn) return;
        const act = btn.dataset.mact;
        closeMsgCtx();
        if (act === 'reply') {
          state.replyTo = { id: m.id, senderName: m.senderName || m.senderCode || 'عضو', text: m.text.slice(0, 120) };
          updateReplyBar();
          if ($('#msgInput')) $('#msgInput').focus();
        } else if (act === 'copy') {
          copyText(m.text, 'تم نسخ الرسالة');
        } else if (act === 'pin') {
          if (isPinned) {
            updateCommunityDoc(r.code, { pinnedMsg: null }, 'ألغى تثبيت رسالة');
            toast('تم إلغاء التثبيت');
          } else {
            updateCommunityDoc(r.code, { pinnedMsg: { id: m.id, text: m.text.slice(0, 200), senderName: m.senderName || '', pinnedAt: Date.now() } }, 'ثبّت رسالة: ' + m.text.slice(0, 24));
            toast('تم تثبيت الرسالة');
          }
        } else if (act === 'delMe') {
          state.hiddenMsgIds.add(m.id);
          scheduleCloudSave(true);
          renderRoomMessages();
          toast('تم حذف الرسالة لديك فقط ولن تظهر مجدداً');
        } else if (act === 'delAll') {
          const byMod = !isMe && isRoomMod(r);
          askConfirm('حذف لدى الجميع', byMod ? 'سيظهر لجميع الأعضاء: تم حذف هذه الرسالة بواسطة المشرف.' : 'سيتم حذف الرسالة لدى جميع الأعضاء.', async () => {
            closeModal('confirmModal');
            m.deleted = true;
            m.deletedByMod = byMod;
            m.text = '';
            m.deletedAt = Date.now();
            renderRoomMessages();
            if (isSignedInCloud()) {
              try {
                await state.fbDb.collection('communities').doc(normCode(r.code)).collection('messages').doc(m.id).update({
                  deleted: true, deletedByMod: byMod, text: '', deletedAt: m.deletedAt
                });
              } catch (_) {
                try {
                  await state.fbDb.collection('communities').doc(normCode(r.code)).collection('messages').doc(m.id).delete();
                } catch (e2) {
                  state.hiddenMsgIds.add(m.id);
                  scheduleCloudSave(true);
                  toast('حُذفت محلياً — تأكد من نشر أحدث قواعد firestore.rules');
                }
              }
            }
            if (r.pinnedMsg && r.pinnedMsg.id === m.id) {
              updateCommunityDoc(r.code, { pinnedMsg: null }, 'حذف رسالة مثبتة');
            }
            toast('تم حذف الرسالة لدى الجميع');
          }, 'حذف للجميع');
        } else if (act === 'delete') {
          askConfirm('حذف الرسالة', 'هل تريد حذف هذه الرسالة نهائياً؟', async () => {
            state.roomMessages.delete(m.id);
            renderRoomMessages();
            if (isSignedInCloud()) {
              try {
                await state.fbDb.collection('communities').doc(normCode(r.code)).collection('messages').doc(m.id).delete();
              } catch (_) {
                toast('تعذر حذف الرسالة من الخادم');
              }
            }
            if (r.pinnedMsg && r.pinnedMsg.id === m.id) {
              updateCommunityDoc(r.code, { pinnedMsg: null }, 'حذف رسالة مثبتة');
            }
          }, 'حذف');
        }
      };
    }
  }

  function closeMsgCtx() {
    const bg = $('#msgCtxSheetBg');
    if (bg) bg.classList.remove('show');
    state.ctxMsgId = null;
  }

  async function sendMsg() {
    const r = state.currentRoom;
    if (!r) return;
    const sendCheck = canUserSendInRoom(r);
    if (!sendCheck.ok) { toast(sendCheck.reason); return; }

    const inp = $('#msgInput');
    const text = (inp.value || '').trim();
    if (!text) return;

    // Permission: links check
    const perms = { ...DEFAULT_PERMS, ...(r.permissions || {}) };
    if (!isRoomMod(r) && perms.canSendLinks === false && /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|sa|me))/i.test(text)) {
      toast('إرسال الروابط معطل للأعضاء في هذا المجتمع');
      return;
    }

    // Slow mode check
    const slow = Number(r.slowModeSec || 0);
    if (!isRoomMod(r) && slow > 0) {
      const last = state.lastMsgSentAt[normCode(r.code)] || 0;
      const elapsed = Math.floor((Date.now() - last) / 1000);
      if (elapsed < slow) {
        toast('الوضع البطيء مفعّل — انتظر ' + (slow - elapsed) + ' ثانية');
        return;
      }
    }

    const msgId = genId('msg');
    const replyPayload = state.replyTo ? { id: state.replyTo.id, senderName: state.replyTo.senderName, text: state.replyTo.text } : null;
    const msg = {
      id: msgId,
      text,
      senderUid: state.user.uid,
      senderCode: normCode(state.user.code),
      senderName: state.user.name || 'مستخدم',
      senderPhoto: state.user.photo || null,
      replyTo: replyPayload,
      createdAt: Date.now()
    };
    inp.value = '';
    state.replyTo = null;
    updateReplyBar();
    state.lastMsgSentAt[normCode(r.code)] = Date.now();

    // Optimistic UI with 'sending' status
    state.roomMessages.set(msgId, { ...msg, status: 'sending' });
    renderRoomMessages();
    const box = $('#roomChat');
    if (box) box.scrollTop = box.scrollHeight;

    if (!isSignedInCloud()) {
      state.roomMessages.set(msgId, { ...msg, status: 'failed' });
      renderRoomMessages();
      toast('سجّل دخولك لإرسال رسائل محفوظة في المجتمع');
      return;
    }

    try {
      await state.fbDb.collection('communities').doc(normCode(r.code))
        .collection('messages').doc(msgId).set(msg);
      state.roomMessages.set(msgId, { ...msg, status: 'sent' });
      renderRoomMessages();
    } catch (e) {
      console.warn('Message send failed:', e);
      state.roomMessages.set(msgId, { ...msg, status: 'failed' });
      state.offlineMsgQueue.push({ roomCode: normCode(r.code), msg });
      saveLocal();
      renderRoomMessages();
      toast('فشل إرسال الرسالة — ستُعاد المحاولة عند عودة الإنترنت');
    }
  }

  async function retryMessage(msgId) {
    const m = state.roomMessages.get(msgId);
    if (!m || !state.currentRoom || !isSignedInCloud()) return;
    m.status = 'sending';
    renderRoomMessages();
    try {
      const payload = {
        id: m.id, text: m.text, senderUid: m.senderUid,
        senderCode: m.senderCode, senderName: m.senderName,
        senderPhoto: m.senderPhoto || null, replyTo: m.replyTo || null, createdAt: m.createdAt
      };
      await state.fbDb.collection('communities').doc(normCode(state.currentRoom.code))
        .collection('messages').doc(m.id).set(payload);
      m.status = 'sent';
      state.offlineMsgQueue = state.offlineMsgQueue.filter((q) => q.msg.id !== m.id);
      saveLocal();
    } catch (_) {
      m.status = 'failed';
    }
    renderRoomMessages();
  }

  async function flushOfflineMessages() {
    if (!isSignedInCloud() || !state.offlineMsgQueue.length) return;
    const queue = state.offlineMsgQueue.slice();
    state.offlineMsgQueue = [];
    for (const item of queue) {
      try {
        await state.fbDb.collection('communities').doc(item.roomCode)
          .collection('messages').doc(item.msg.id).set(item.msg);
        if (state.currentRoom && normCode(state.currentRoom.code) === item.roomCode) {
          state.roomMessages.set(item.msg.id, { ...item.msg, status: 'sent' });
        }
      } catch (_) {
        state.offlineMsgQueue.push(item);
      }
    }
    saveLocal();
    if (state.currentRoom) renderRoomMessages();
  }

  /* ---------- Full Telegram-Style Community Management Hub ---------- */
  function openComAdmin(tab = 'info') {
    if (!state.currentRoom) return;
    state.activeAdminTab = tab;
    state.adminMemberQuery = '';
    go('com-admin');
    renderComAdmin();
  }

  function closeComAdmin() {
    go(state.currentRoom ? 'room' : 'groups');
  }

  function switchAdminTab(tab) {
    state.activeAdminTab = tab;
    renderComAdmin();
  }

  function renderComAdmin() {
    const r = state.currentRoom;
    if (!r) return;
    const isMod = isRoomMod(r);
    const isOwner = r.ownerUid === state.user.uid;
    const perms = { ...DEFAULT_PERMS, ...(r.permissions || {}) };

    // Hero
    const heroAv = $('#adminHeroAv');
    if (heroAv) {
      if (r.photo) {
        heroAv.innerHTML = '<img src="' + esc(r.photo) + '" alt="">';
        heroAv.style.background = 'transparent';
      } else {
        heroAv.textContent = (r.name || 'م')[0];
        heroAv.style.background = senderColor(r.code);
        heroAv.style.color = '#fff';
      }
    }
    if ($('#adminHeroCam')) $('#adminHeroCam').style.display = isMod ? 'grid' : 'none';
    if ($('#adminHeroName')) $('#adminHeroName').textContent = r.name || r.code;
    if ($('#adminHeroSub')) $('#adminHeroSub').textContent = ((r.memberUids || []).length || 1) + ' عضو · ' + (r.approve ? 'خاص بموافقة' : 'عام') + ' · ' + esc(r.code);
    if ($('#adminHeroDesc')) $('#adminHeroDesc').textContent = r.description || (isMod ? 'أضف وصفاً للمجتمع من تبويب المعلومات' : '');

    // Tabs visibility
    $$('.admin-tab').forEach((t) => {
      const id = t.dataset.atab;
      const modOnly = ['perms', 'requests', 'banned', 'log'].includes(id);
      t.style.display = (modOnly && !isMod) ? 'none' : 'inline-flex';
      t.classList.toggle('active', id === state.activeAdminTab);
    });
    const reqBadge = $('#adminReqBadge');
    if (reqBadge) {
      const cnt = (r.pendingList || []).length;
      reqBadge.textContent = String(cnt);
      reqBadge.style.display = cnt > 0 ? 'inline-grid' : 'none';
    }

    const panel = $('#adminPanelBody');
    if (!panel) return;
    panel.classList.add('active');
    panel.style.display = 'block';
    const tab = state.activeAdminTab;

    if (tab === 'info') {
      const slowOpts = [
        [0, 'بدون وضع بطيء'],
        [10, '10 ثوانٍ'],
        [30, '30 ثانية'],
        [60, 'دقيقة واحدة'],
        [300, '5 دقائق']
      ];
      panel.innerHTML =
        '<div class="set-card">' +
          '<div class="set-hdr">معلومات وأصول المجتمع</div>' +
          '<div class="field" style="padding:12px 14px 4px"><label>اسم المجتمع</label><input id="admName" class="inp" value="' + esc(r.name) + '"' + (isMod ? '' : ' disabled') + '></div>' +
          '<div class="field" style="padding:6px 14px 10px"><label>الوصف (البايو)</label><textarea id="admDesc" class="inp" rows="2" placeholder="اكتب وصفاً أو قوانين المجتمع..."' + (isMod ? '' : ' disabled') + '>' + esc(r.description) + '</textarea></div>' +
          (isMod ? '<div class="field" style="padding:0 14px 10px"><label>نوع المجتمع</label><select id="admType" class="inp">' +
            '<option value="both"' + (r.type === 'both' ? ' selected' : '') + '>نصي + فيديو</option>' +
            '<option value="text"' + (r.type === 'text' ? ' selected' : '') + '>نصي فقط</option>' +
            '<option value="video"' + (r.type === 'video' ? ' selected' : '') + '>فيديو فقط</option>' +
          '</select></div>' : '') +
          (isMod ? '<div class="set-row" style="cursor:pointer" id="admApproveRow"><div class="set-txt"><div class="t">موافقة المشرف قبل الانضمام</div><div class="d">يحوّل المجتمع إلى خاص بطلبات انضمام</div></div><button type="button" class="toggle ' + (r.approve ? 'on' : '') + '" id="admApproveTog"></button></div>' : '') +
          (isMod ? '<div class="field" style="padding:8px 14px 12px"><label>الوضع البطيء (Slow Mode)</label><select id="admSlow" class="inp">' +
            slowOpts.map(([v, lbl]) => '<option value="' + v + '"' + (Number(r.slowModeSec) === v ? ' selected' : '') + '>' + lbl + '</option>').join('') +
          '</select></div>' : '') +
          (isMod ? '<div class="set-hdr">أيقونة جاهزة للمجتمع</div><div class="icon-picker-grid" id="admIconGrid">' +
            Object.keys(COM_ICONS).map((k) => '<button type="button" class="icon-pick-btn ' + (r.icon === k ? 'sel' : '') + '" data-iconpick="' + k + '">' + COM_ICONS[k] + '</button>').join('') +
          '</div>' : '') +
          (isMod ? '<div style="padding:0 14px 14px"><button type="button" class="btn-primary btn-full" id="admSaveInfoBtn">حفظ التغييرات</button></div>' : '') +
        '</div>' +
        '<div class="set-card">' +
          '<div class="set-hdr">رمز الدعوة</div>' +
          '<div class="set-row"><div class="set-txt"><div class="t item-code" style="font-size:15px">' + esc(r.code) + '</div><div class="d">شارك الرمز ليتمكن الآخرون من الانضمام</div></div>' +
          '<button type="button" class="btn-soft" id="admCopyCodeBtn">' + IC.copy + ' نسخ</button></div>' +
          (r.pinnedMsg ? '<div class="set-row"><div class="set-txt"><div class="t">الرسالة المثبتة</div><div class="d">' + esc(r.pinnedMsg.text) + '</div></div>' +
            (isMod ? '<button type="button" class="btn-soft" id="admUnpinBtn">إلغاء</button>' : '') + '</div>' : '') +
        '</div>' +
        '<div class="set-card">' +
          '<div style="padding:12px 14px;display:flex;gap:8px;flex-wrap:wrap">' +
            (!isOwner ? '<button type="button" class="btn-danger btn-full" id="admLeaveBtn">مغادرة المجتمع</button>' :
              '<button type="button" class="btn-danger btn-full" id="admDeleteBtn">' + IC.trash + ' حذف المجتمع نهائياً</button>') +
          '</div>' +
        '</div>';

      if ($('#admApproveRow')) {
        $('#admApproveRow').onclick = () => $('#admApproveTog').classList.toggle('on');
      }
      if ($('#admSaveInfoBtn')) {
        $('#admSaveInfoBtn').onclick = async () => {
          const name = ($('#admName').value || '').trim() || r.name;
          const description = ($('#admDesc').value || '').trim().slice(0, 400);
          const type = $('#admType').value || 'both';
          const approve = $('#admApproveTog').classList.contains('on');
          const slowModeSec = Number($('#admSlow').value || 0);
          const ok = await updateCommunityDoc(r.code, { name, description, type, approve, slowModeSec }, 'حدّث معلومات وإعدادات المجتمع');
          if (ok) toast('تم حفظ معلومات المجتمع');
        };
      }
      if ($('#admIconGrid')) $('#admIconGrid').onclick = async (e) => { const b = e.target.closest('[data-iconpick]'); if (!b) return; const k = b.dataset.iconpick; await updateCommunityDoc(r.code, { icon: k, photo: null }, 'غيّر أيقونة المجتمع'); toast('تم تغيير أيقونة المجتمع'); };
      if ($('#admCopyCodeBtn')) $('#admCopyCodeBtn').onclick = () => copyText('انضم إلى مجتمع ' + r.name + ' على MENING عبر الرمز: ' + r.code, 'تم نسخ رابط ودعوة المجتمع');
      if ($('#admUnpinBtn')) $('#admUnpinBtn').onclick = () => { updateCommunityDoc(r.code, { pinnedMsg: null }, 'ألغى تثبيت رسالة'); toast('تم إلغاء التثبيت'); };
      if ($('#admLeaveBtn')) {
        $('#admLeaveBtn').onclick = () => askConfirm('مغادرة المجتمع', 'هل تريد مغادرة هذا المجتمع؟', () => {
          closeModal('confirmModal');
          state.communities = state.communities.filter((c) => normCode(c.code) !== normCode(r.code));
          scheduleCloudSave(true);
          closeRoom();
          renderCommunities();
          toast('تمت مغادرة المجتمع');
        }, 'مغادرة');
      }
      if ($('#admDeleteBtn')) {
        $('#admDeleteBtn').onclick = () => askConfirm('حذف المجتمع', 'سيتم حذف المجتمع نهائياً لدى جميع الأعضاء.', async () => {
          closeModal('confirmModal');
          const nc = normCode(r.code);
          state.communities = state.communities.filter((c) => normCode(c.code) !== nc);
          scheduleCloudSave(true);
          closeRoom();
          renderCommunities();
          if (isSignedInCloud()) {
            try { await state.fbDb.collection('communities').doc(nc).delete(); } catch (_) {}
          }
          toast('تم حذف المجتمع نهائياً');
        }, 'حذف نهائي');
      }
    } else if (tab === 'perms' && isMod) {
      const toggles = [
        ['canSendMessages', 'إرسال الرسائل', 'السماح للأعضاء بالكتابة داخل الدردشة'],
        ['canSendLinks', 'إرسال الروابط', 'السماح بمشاركة روابط الويب'],
        ['canStartCalls', 'المكالمات الجماعية', 'السماح للأعضاء ببدء أو دخول المكالمات'],
        ['canPinMessages', 'تثبيت الرسائل', 'منح الأعضاء صلاحية تثبيت الرسائل'],
        ['canInvite', 'دعوة أعضاء جدد', 'السماح بمشاركة رمز الدعوة'],
        ['canEditInfo', 'تعديل معلومات المجتمع', 'تعديل الاسم والوصف والصورة والأيقونة']
      ];
      panel.innerHTML =
        '<div class="set-card">' +
          '<div class="set-hdr">صلاحيات الأعضاء الافتراضية</div>' +
          toggles.map(([k, title, desc]) =>
            '<div class="set-row" style="cursor:pointer" data-permkey="' + k + '">' +
              '<div class="set-txt"><div class="t">' + title + '</div><div class="d">' + desc + '</div></div>' +
              '<button type="button" class="toggle ' + (perms[k] ? 'on' : '') + '"></button>' +
            '</div>'
          ).join('') +
          '<div class="field" style="padding:10px 14px 14px"><label>سياسة الميكروفون في المكالمات</label><select id="admMicPolicy" class="inp">' +
            '<option value="all"' + (perms.micPolicy === 'all' ? ' selected' : '') + '>الجميع يتحدث</option>' +
            '<option value="mods"' + (perms.micPolicy === 'mods' ? ' selected' : '') + '>المشرفون فقط</option>' +
            '<option value="none"' + (perms.micPolicy === 'none' ? ' selected' : '') + '>مكتوم للجميع (استماع)</option>' +
          '</select></div>' +
        '</div>';

      panel.onclick = async (e) => {
        const row = e.target.closest('[data-permkey]');
        if (!row) return;
        const k = row.dataset.permkey;
        const nextPerms = { ...perms, [k]: !perms[k] };
        const ok = await updateCommunityDoc(r.code, { permissions: nextPerms }, 'عدّل صلاحية: ' + k);
        if (ok) toast('تم تحديث الصلاحية');
      };
      const micSel = $('#admMicPolicy');
      if (micSel) {
        micSel.onchange = async () => {
          const nextPerms = { ...perms, micPolicy: micSel.value };
          await updateCommunityDoc(r.code, { permissions: nextPerms }, 'غيّر سياسة الميكروفون');
          toast('تم تحديث سياسة الميكروفون');
        };
      }
    } else if (tab === 'members') {
      const q = (state.adminMemberQuery || '').trim().toLowerCase();
      const members = (r.memberList || []).filter((m) => !q || (m.name || '').toLowerCase().includes(q) || (m.code || '').toLowerCase().includes(q));
      panel.innerHTML =
        (isMod ? '<div style="display:flex;gap:8px;margin:0 12px 10px"><input id="admAddMemCode" class="inp" placeholder="إضافة عضو بالرمز..." style="flex:1;min-height:40px"><button type="button" class="btn-primary" id="admAddMemBtn" style="min-height:40px;padding:0 14px">إضافة</button></div>' : '') +
        '<div class="search-box" style="margin-bottom:10px"><input id="admMemSearch" class="inp" placeholder="بحث في الأعضاء..." value="' + esc(state.adminMemberQuery) + '"></div>' +
        '<div class="tg-list">' + (members.map((m) => {
          const isM_Owner = m.uid === r.ownerUid || m.role === 'owner';
          const isM_Mod = (r.modUids || []).includes(m.uid) || m.role === 'mod';
          const isM_Muted = (r.mutedUids || []).includes(m.uid);
          const isSelf = m.uid === state.user.uid;
          const badge = isM_Owner ? '<span class="role-pill owner">المالك</span>'
            : (isM_Mod ? '<span class="role-pill mod">مشرف</span>'
            : (isM_Muted ? '<span class="role-pill muted">مكتوم</span>' : '<span class="role-pill">عضو</span>'));
          const acts = (isMod && !isSelf && !isM_Owner) ? (
            '<div class="item-actions">' +
              (isOwner ? '<button type="button" class="act-ic-btn" data-mmod="' + esc(m.uid) + '" title="' + (isM_Mod ? 'سحب الإشراف' : 'ترقية لمشرف') + '">' + IC.shield + '</button>' : '') +
              '<button type="button" class="act-ic-btn" data-mmute="' + esc(m.uid) + '" title="' + (isM_Muted ? 'إلغاء الكتم' : 'كتم العضو') + '">' + IC.micOff + '</button>' +
              '<button type="button" class="act-ic-btn del" data-mban="' + esc(m.uid) + '" title="حظر وإزالة">' + IC.ban + '</button>' +
            '</div>'
          ) : '';
          return '<div class="tg-row">' + avatarMarkup(m, 'avatar-sm') +
            '<div class="item-body"><div class="item-title">' + esc(m.name || m.code) + ' ' + badge + '</div>' +
            '<div class="item-code">' + esc(m.code) + '</div></div>' + acts + '</div>';
        }).join('') || '<div style="padding:18px;text-align:center;color:var(--ink-2)">لا يوجد أعضاء مطابقون</div>') + '</div>';

      const addBtn = $('#admAddMemBtn');
      if (addBtn) addBtn.onclick = async () => {
        const code = normCode(($('#admAddMemCode').value || '').trim());
        if (!code || code.length < 4) { toast('أدخل رمز العضو الصحيح'); return; }
        let target = { uid: '', code, name: code, photo: null };
        if (isSignedInCloud()) {
          const found = await resolveCodeDirectory(code);
          if (!found || !found.uid) { toast('لم يتم العثور على حساب بهذا الرمز'); return; }
          target = { uid: found.uid, code: normCode(found.code || code), name: found.name || code, photo: found.photo || null };
        }
        if ((r.memberUids || []).includes(target.uid)) { toast('هذا العضو موجود بالفعل في المجتمع'); return; }
        const memberUids = Array.from(new Set((r.memberUids || []).concat(target.uid)));
        const memberList = (r.memberList || []).filter((x) => x.uid !== target.uid).concat({ ...target, role: 'member' });
        await updateCommunityDoc(r.code, { memberUids, memberList }, 'أضاف العضو ' + target.name);
        toast('تمت إضافة ' + target.name);
      };

      const srch = $('#admMemSearch');
      if (srch) srch.oninput = (e) => { state.adminMemberQuery = e.target.value; renderComAdmin(); const s2 = $('#admMemSearch'); if (s2) { s2.focus(); s2.setSelectionRange(s2.value.length, s2.value.length); } };

      panel.onclick = async (e) => {
        const modBtn = e.target.closest('[data-mmod]');
        if (modBtn) {
          const uid = modBtn.dataset.mmod;
          const m = (r.memberList || []).find((x) => x.uid === uid);
          const already = (r.modUids || []).includes(uid);
          const modUids = already ? r.modUids.filter((x) => x !== uid) : Array.from(new Set(r.modUids.concat(uid)));
          const memberList = r.memberList.map((x) => x.uid === uid ? { ...x, role: already ? 'member' : 'mod' } : x);
          await updateCommunityDoc(r.code, { modUids, memberList }, (already ? 'سحب الإشراف من ' : 'رقّى إلى مشرف: ') + ((m && m.name) || uid));
          toast(already ? 'تم سحب صلاحية الإشراف' : 'تمت الترقية إلى مشرف');
          return;
        }
        const muteBtn = e.target.closest('[data-mmute]');
        if (muteBtn) {
          const uid = muteBtn.dataset.mmute;
          const m = (r.memberList || []).find((x) => x.uid === uid);
          const already = (r.mutedUids || []).includes(uid);
          const mutedUids = already ? r.mutedUids.filter((x) => x !== uid) : Array.from(new Set(r.mutedUids.concat(uid)));
          await updateCommunityDoc(r.code, { mutedUids }, (already ? 'فك كتم ' : 'كتم العضو ') + ((m && m.name) || uid));
          toast(already ? 'تم إلغاء الكتم' : 'تم كتم العضو');
          return;
        }
        const banBtn = e.target.closest('[data-mban]');
        if (banBtn) {
          const uid = banBtn.dataset.mban;
          const m = (r.memberList || []).find((x) => x.uid === uid);
          askConfirm('حظر عضو', 'سيتم إزالة العضو وحظره من الانضمام مجدداً.', async () => {
            const memberUids = r.memberUids.filter((x) => x !== uid);
            const modUids = r.modUids.filter((x) => x !== uid);
            const mutedUids = r.mutedUids.filter((x) => x !== uid);
            const memberList = r.memberList.filter((x) => x.uid !== uid);
            const bannedUids = Array.from(new Set(r.bannedUids.concat(uid)));
            const bannedList = (r.bannedList || []).filter((x) => x.uid !== uid).concat(m || { uid, name: uid, code: '' });
            await updateCommunityDoc(r.code, { memberUids, modUids, mutedUids, memberList, bannedUids, bannedList }, 'حظر العضو ' + ((m && m.name) || uid));
            toast('تم حظر العضو');
          }, 'حظر');
        }
      };
    } else if (tab === 'requests' && isMod) {
      const reqs = r.pendingList || [];
      panel.innerHTML = reqs.length
        ? '<div class="tg-list">' + reqs.map((p) =>
            '<div class="tg-row">' + avatarMarkup(p, 'avatar-sm') +
              '<div class="item-body"><div class="item-title">' + esc(p.name || p.code) + '</div><div class="item-code">' + esc(p.code) + '</div></div>' +
              '<div class="item-actions">' +
                '<button type="button" class="btn-soft" data-approve="' + esc(p.uid) + '">قبول</button>' +
                '<button type="button" class="act-ic-btn del" data-reject="' + esc(p.uid) + '">' + IC.trash + '</button>' +
              '</div></div>'
          ).join('') + '</div>'
        : '<div class="empty"><p>لا توجد طلبات انضمام معلقة حالياً</p></div>';

      panel.onclick = async (e) => {
        const app = e.target.closest('[data-approve]');
        if (app) {
          const uid = app.dataset.approve;
          const p = (r.pendingList || []).find((x) => x.uid === uid);
          if (!p) return;
          await updateCommunityDoc(r.code, {
            pendingUids: r.pendingUids.filter((x) => x !== uid),
            pendingList: r.pendingList.filter((x) => x.uid !== uid),
            memberUids: Array.from(new Set(r.memberUids.concat(uid))),
            memberList: r.memberList.filter((x) => x.uid !== uid).concat({ ...p, role: 'member' })
          }, 'قبل انضمام ' + (p.name || p.code));
          toast('تم قبول ' + (p.name || p.code));
          return;
        }
        const rej = e.target.closest('[data-reject]');
        if (rej) {
          const uid = rej.dataset.reject;
          const p = (r.pendingList || []).find((x) => x.uid === uid);
          await updateCommunityDoc(r.code, {
            pendingUids: r.pendingUids.filter((x) => x !== uid),
            pendingList: r.pendingList.filter((x) => x.uid !== uid)
          }, 'رفض طلب ' + ((p && p.name) || uid));
          toast('تم رفض الطلب');
        }
      };
    } else if (tab === 'banned' && isMod) {
      const bans = r.bannedList || [];
      panel.innerHTML = bans.length
        ? '<div class="tg-list">' + bans.map((b) =>
            '<div class="tg-row">' + avatarMarkup(b, 'avatar-sm') +
              '<div class="item-body"><div class="item-title">' + esc(b.name || b.code || b.uid) + '</div><div class="item-code">' + esc(b.code || '') + '</div></div>' +
              '<button type="button" class="btn-soft" data-unban="' + esc(b.uid) + '">إلغاء الحظر</button>' +
            '</div>'
          ).join('') + '</div>'
        : '<div class="empty"><p>قائمة المحظورين فارغة</p></div>';

      panel.onclick = async (e) => {
        const ub = e.target.closest('[data-unban]');
        if (!ub) return;
        const uid = ub.dataset.unban;
        const b = (r.bannedList || []).find((x) => x.uid === uid);
        await updateCommunityDoc(r.code, {
          bannedUids: r.bannedUids.filter((x) => x !== uid),
          bannedList: (r.bannedList || []).filter((x) => x.uid !== uid)
        }, 'فك حظر ' + ((b && b.name) || uid));
        toast('تم إلغاء الحظر');
      };
    } else if (tab === 'log' && isMod) {
      const acts = r.recentActions || [];
      panel.innerHTML = acts.length
        ? '<div class="set-card">' + acts.map((a) =>
            '<div class="audit-row"><div class="audit-dot"></div>' +
              '<div class="audit-body"><strong>' + esc(a.actorName || 'مشرف') + '</strong> · ' + esc(a.text) + '</div>' +
              '<div class="audit-time">' + esc(fmtDate(a.ts)) + '</div>' +
            '</div>'
          ).join('') + '</div>'
        : '<div class="empty"><p>لا توجد إجراءات مسجلة بعد</p></div>';
    }
  }

  function openMembersModal() {
    openComAdmin('members');
  }

  /* ---------- Direct WebRTC Calling via Firestore Signaling ---------- */
  async function getMedia(video) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('NO_MEDIA');
    }
    const q = state.prefs.quality || '720p';
    const sizes = { '360p': [640, 360], '720p': [1280, 720], '1080p': [1920, 1080] };
    const [w, h] = sizes[q] || sizes['720p'];
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: video ? { width: { ideal: w }, height: { ideal: h }, facingMode: 'user' } : false
    });
  }

  function callContact(id, video = false) {
    const c = state.contacts.find((x) => x.id === id);
    if (!c) return;
    startCall(c.name, c.code, video, c.targetUid, c.photo);
  }

  function quickCall(video = false) {
    const inp = $('#inp');
    const code = normCode(inp ? inp.value : '');
    if (code.length < 4) { toast('أدخل رمز الطرف الثاني'); return; }
    const c = findContact(code);
    if (c) callContact(c.id, video);
    else startCall(code, code, video);
  }

  function createFsCallObj(id, remoteCode, remoteUid, remoteName, video, isCaller, remoteOffer) {
    const pc = new RTCPeerConnection(RTC_CFG);
    const handlers = { stream: [], close: [] };
    const ref = state.fbDb.collection('calls').doc(id);
    const unsubs = [];
    const seenIce = new Set();
    const pendingIce = [];

    const call = {
      id, remoteCode, remoteUid, remoteName, video, isCaller, pc,
      answered: false, closed: false, historyId: null,
      on: (ev, fn) => { if (handlers[ev]) handlers[ev].push(fn); },
      emit: (ev, arg) => { (handlers[ev] || []).forEach((fn) => { try { fn(arg); } catch (_) {} }); },
      answer: async (stream) => {
        call.answered = true;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        await pc.setRemoteDescription(remoteOffer);
        for (const ice of pendingIce) { try { await pc.addIceCandidate(ice); } catch (_) {} }
        const ans = await pc.createAnswer();
        await pc.setLocalDescription(ans);
        await ref.update({ status: 'accepted', answer: { type: 'answer', sdp: ans.sdp }, ts: Date.now() });
      },
      close: (statusOverride) => {
        if (call.closed) return;
        call.closed = true;
        unsubs.forEach((u) => { try { u(); } catch (_) {} });
        const finalStatus = statusOverride || (call.answered ? 'ended' : (isCaller ? 'missed' : 'rejected'));
        ref.update({ status: finalStatus, ts: Date.now() }).catch(() => {});
        try { pc.close(); } catch (_) {}
      }
    };

    pc.ontrack = (e) => { if (e.streams && e.streams[0]) call.emit('stream', e.streams[0]); };
    pc.onicecandidate = (e) => {
      if (e.candidate) {
        ref.collection('candidates').add({
          from: normCode(state.user.code),
          candidate: e.candidate.toJSON(),
          ts: Date.now()
        }).catch(() => {});
      }
    };
    pc.oniceconnectionstatechange = () => {
      if ((pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'closed') && !call.closed) {
        call.closed = true;
        call.emit('close');
      }
    };

    unsubs.push(ref.collection('candidates')
      .where('from', '==', normCode(remoteCode))
      .onSnapshot((qs) => {
        qs.docs.forEach((doc) => {
          if (seenIce.has(doc.id)) return;
          seenIce.add(doc.id);
          const d = doc.data() || {};
          if (!d.candidate) return;
          if (pc.remoteDescription) pc.addIceCandidate(d.candidate).catch(() => {});
          else pendingIce.push(d.candidate);
        });
      }, () => {}));

    unsubs.push(ref.onSnapshot((snap) => {
      if (!snap.exists) return;
      const d = snap.data() || {};
      if (isCaller && d.status === 'accepted' && d.answer && !call.answered) {
        call.answered = true;
        pc.setRemoteDescription(d.answer).then(async () => {
          for (const ice of pendingIce) { try { await pc.addIceCandidate(ice); } catch (_) {} }
        }).catch(() => {});
      } else if (['rejected', 'ended', 'missed'].includes(d.status) && !call.closed) {
        call.closed = true;
        unsubs.forEach((u) => { try { u(); } catch (_) {} });
        try { pc.close(); } catch (_) {}
        call.emit('close');
      }
    }, () => {}));

    return call;
  }

  async function startCall(name, code, video = false, targetUid = '', photo = null) {
    const nc = normCode(code);
    if (nc === normCode(state.user.code)) { toast('هذا رمزك الشخصي'); return; }
    if (state.activeCall) { toast('لديك مكالمة جارية'); return; }
    if (!isSignedInCloud()) { toast('سجّل دخولك لإجراء مكالمات عبر الإنترنت'); return; }

    // Resolve recipient UID (works even if recipient rotated their code!)
    let resolvedUid = targetUid || '';
    let resolvedCode = nc;
    const dir = await resolveCodeDirectory(nc);
    if (dir) {
      resolvedUid = dir.uid || resolvedUid;
      if (dir.code) resolvedCode = normCode(dir.code);
    }
    if (!resolvedUid) { toast('تعذر العثور على هذا المستخدم'); return; }

    let stream;
    try {
      stream = await getMedia(video);
    } catch (_) {
      toast('يرجى السماح بالوصول إلى الميكروفون' + (video ? ' والكاميرا' : ''));
      return;
    }

    state.prevScreenBeforeCall = state.currentScreen;
    state.localStream = stream;
    const callId = genId('call');
    const call = createFsCallObj(callId, resolvedCode, resolvedUid, name, video, true, null);
    call.historyId = recordCallHistory({
      code: resolvedCode, targetUid: resolvedUid, name, photo, video, direction: 'outgoing', durationSec: 0
    });
    state.activeCall = call;

    stream.getTracks().forEach((t) => call.pc.addTrack(t, stream));
    showCallScreen({ name, code: resolvedCode, photo, video, stateText: 'جاري الاتصال...' });
    attachLocalVideo(stream);

    call.on('stream', (remote) => {
      const rv = $('#remoteVideo');
      rv.srcObject = remote;
      rv.play().catch(() => {});
      if (remote.getVideoTracks().length) $('#callCenter').style.opacity = '0';
      if (!state.callStartedAt) {
        state.callStartedAt = Date.now();
        $('#callRing').classList.remove('ringing');
        startCallTimer();
      }
    });
    call.on('close', () => endCall(true));

    try {
      const offer = await call.pc.createOffer();
      await call.pc.setLocalDescription(offer);
      await state.fbDb.collection('calls').doc(callId).set({
        callerUid: state.user.uid,
        callerCode: normCode(state.user.code),
        callerName: state.user.name || 'مستخدم',
        calleeUid: resolvedUid,
        calleeCode: resolvedCode,
        video: !!video,
        status: 'ringing',
        offer: { type: 'offer', sdp: offer.sdp },
        ts: Date.now()
      });
    } catch (_) {
      toast('تعذر بدء المكالمة');
      endCall(true);
      return;
    }

    setTimeout(() => {
      if (state.activeCall === call && !state.callStartedAt) {
        updateCallHistoryDuration(call.historyId, 0, 'missed');
        toast('لم يرد الطرف الثاني');
        endCall(true, false, 'missed');
      }
    }, 45000);
  }

  function showIncomingCall(call) {
    // Auto-reject calls from blocked users silently
    if (isBlocked(call.remoteCode, call.remoteUid)) {
      try { call.close('rejected'); } catch (_) {}
      return;
    }
    const who = (state.privacy && state.privacy.whoCanCall) || 'everyone';
    if (who === 'nobody') {
      try { call.close('rejected'); } catch (_) {}
      return;
    }
    if (who === 'contacts' && !isContactSaved(call.remoteCode, call.remoteUid)) {
      try { call.close('rejected'); } catch (_) {}
      return;
    }
    state.pendingCall = call;
    acquireWakeLock();
    state.prevScreenBeforeCall = state.currentScreen;
    const c = findContact(call.remoteCode, call.remoteUid);
    const displayName = c ? c.name : (call.remoteName || call.remoteCode);
    $('#incName').textContent = displayName;
    $('#incCode').textContent = call.remoteCode;
    $('#incKind').textContent = call.video ? 'مكالمة فيديو واردة' : 'مكالمة صوتية واردة';
    $('#incAvatar').innerHTML = (c && c.photo) ? '<img src="' + esc(c.photo) + '" alt="">' : esc((displayName || 'م')[0]);
    go('incoming');

    showIncomingNotification(displayName, call);
    vib([300, 200, 300]);
    clearInterval(state.ringTimer);
    state.ringTimer = setInterval(() => vib([300, 200, 300]), 2000);

    call.on('close', () => {
      if (state.pendingCall === call) {
        stopRing();
        state.pendingCall = null;
        recordCallHistory({
          code: call.remoteCode, targetUid: call.remoteUid, name: displayName,
          video: call.video, direction: 'missed', durationSec: 0
        });
        go(state.prevScreenBeforeCall || 'home');
      }
    });
  }

  async function acceptIncoming() {
    const call = state.pendingCall;
    if (!call) return;
    stopRing();
    state.pendingCall = null;
    let stream;
    try {
      stream = await getMedia(!!call.video);
    } catch (_) {
      toast('يرجى السماح بالوصول إلى الميكروفون');
      call.close('rejected');
      go(state.prevScreenBeforeCall || 'home');
      return;
    }

    const c = findContact(call.remoteCode, call.remoteUid);
    const displayName = c ? c.name : (call.remoteName || call.remoteCode);
    state.localStream = stream;
    state.activeCall = call;
    call.historyId = recordCallHistory({
      code: call.remoteCode, targetUid: call.remoteUid, name: displayName,
      photo: c ? c.photo : null, video: call.video, direction: 'incoming', durationSec: 0
    });

    showCallScreen({ name: displayName, code: call.remoteCode, photo: c ? c.photo : null, video: call.video, stateText: 'جاري الاتصال...' });
    attachLocalVideo(stream);

    call.on('stream', (remote) => {
      const rv = $('#remoteVideo');
      rv.srcObject = remote;
      rv.play().catch(() => {});
      if (remote.getVideoTracks().length) $('#callCenter').style.opacity = '0';
      if (!state.callStartedAt) {
        state.callStartedAt = Date.now();
        $('#callRing').classList.remove('ringing');
        startCallTimer();
      }
    });
    call.on('close', () => endCall(true));
    await call.answer(stream);
  }

  function rejectIncoming() {
    const call = state.pendingCall;
    stopRing();
    state.pendingCall = null;
    if (call) {
      recordCallHistory({
        code: call.remoteCode, targetUid: call.remoteUid, name: call.remoteName || call.remoteCode,
        video: call.video, direction: 'rejected', durationSec: 0
      });
      call.close('rejected');
    }
    go(state.prevScreenBeforeCall || 'home');
    toast('تم رفض المكالمة');
  }

  function showCallScreen({ name, code, photo, video, stateText }) {
    $('#callName').textContent = name || code;
    $('#callCode').textContent = code || '';
    $('#callStateBig').textContent = stateText;
    $('#callStatusPill').textContent = video ? 'مكالمة فيديو' : 'مكالمة صوتية';
    $('#callAvatar').innerHTML = photo ? '<img src="' + esc(photo) + '" alt="">' : esc((name || 'م')[0]);
    $('#callCenter').style.opacity = '1';
    $('#callRing').classList.add('ringing');
    $('#muteBtn').classList.remove('off');
    $('#camBtn').classList.toggle('off', !video);
    $('#speakerBtn').classList.remove('active');
    go('call');
  }

  function attachLocalVideo(stream) {
    const lv = $('#localVideo');
    if (stream.getVideoTracks().length) {
      lv.srcObject = stream;
      lv.style.display = 'block';
    } else {
      lv.srcObject = null;
      lv.style.display = 'none';
    }
  }

  function startCallTimer() {
    clearInterval(state.callTimer);
    state.callTimer = setInterval(() => {
      if (!state.callStartedAt) return;
      const dur = fmtDuration((Date.now() - state.callStartedAt) / 1000);
      $('#callStateBig').textContent = 'متصل · ' + dur;
      $('#callStatusPill').textContent = dur;
    }, 1000);
  }

  function stopRing() {
    clearInterval(state.ringTimer);
    state.ringTimer = null;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (_) {}
  }

  function endCall(byRemote = false, silent = false, statusOverride = null) {
    releaseWakeLock();
    clearInterval(state.callTimer);
    state.callTimer = null;
    const durSec = state.callStartedAt ? Math.floor((Date.now() - state.callStartedAt) / 1000) : 0;
    state.callStartedAt = 0;

    if (state.activeCall) {
      if (durSec > 0 && state.activeCall.historyId) {
        updateCallHistoryDuration(state.activeCall.historyId, durSec);
      }
      state.activeCall.close(statusOverride);
      state.activeCall = null;
    }
    if (state.localStream) {
      state.localStream.getTracks().forEach((t) => t.stop());
      state.localStream = null;
    }
    const rv = $('#remoteVideo');
    const lv = $('#localVideo');
    if (rv) rv.srcObject = null;
    if (lv) { lv.srcObject = null; lv.style.display = 'none'; }
    go(state.prevScreenBeforeCall || 'home');
    if (!silent) toast(byRemote ? 'انتهت المكالمة' : 'تم إنهاء المكالمة');
  }

  function toggleMute() {
    if (!state.localStream) return;
    const tr = state.localStream.getAudioTracks()[0];
    if (!tr) return;
    tr.enabled = !tr.enabled;
    $('#muteBtn').classList.toggle('off', !tr.enabled);
    toast(tr.enabled ? 'الميكروفون مفتوح' : 'تم كتم الصوت');
  }

  function toggleCam() {
    if (!state.localStream) return;
    const tr = state.localStream.getVideoTracks()[0];
    if (!tr) { toast('هذه مكالمة صوتية'); return; }
    tr.enabled = !tr.enabled;
    $('#camBtn').classList.toggle('off', !tr.enabled);
    $('#localVideo').style.display = tr.enabled ? 'block' : 'none';
    toast(tr.enabled ? 'الكاميرا مفتوحة' : 'تم إيقاف الكاميرا');
  }

  async function toggleSpeaker() {
    const rv = $('#remoteVideo');
    const btn = $('#speakerBtn');
    const isOn = btn.classList.toggle('active');
    if (rv && typeof rv.setSinkId === 'function') {
      try {
        await rv.setSinkId('');
        toast(isOn ? 'مكبر الصوت مفعل' : 'سماعة الأذن');
      } catch (_) {
        toast('تحكم بمكبر الصوت من نظام الجهاز');
      }
    } else {
      toast('تحكم بمكبر الصوت من أزرار صوت الجهاز');
    }
  }

  /* ---------- Community Voice/Video Calls ---------- */
  function toggleCommunityCall() {
    if (state.comActive) leaveCommunityCall();
    else startCommunityCall();
  }

  async function startCommunityCall() {
    if (!state.currentRoom || !isSignedInCloud()) {
      toast('سجّل دخولك لبدء مكالمة المجتمع');
      return;
    }
    const isVideo = state.currentRoom.type !== 'text';
    let stream;
    try { stream = await getMedia(isVideo); } catch (_) { toast('يرجى السماح بالوصول إلى الميكروفون'); return; }
    state.comActive = true;
    state.comStream = stream;
    state.comMuted = false;
    state.comCamOff = !isVideo;
    $('#comCallBtn').textContent = 'مغادرة المكالمة';
    $('#comCallBar').style.display = 'flex';
    addComTile('local', state.user.name, stream, true);

    const ref = state.fbDb.collection('communityCalls').doc(normCode(state.currentRoom.code));
    await ref.set({ ts: Date.now() }, { merge: true }).catch(() => {});
    await ref.collection('members').doc(state.user.uid).set({
      uid: state.user.uid, code: normCode(state.user.code), name: state.user.name, ts: Date.now()
    }).catch(() => {});
    state.comHeartbeat = setInterval(() => {
      ref.collection('members').doc(state.user.uid).set({ ts: Date.now() }, { merge: true }).catch(() => {});
    }, 20000);
    toast('انضممت إلى مكالمة المجتمع');
  }

  function addComTile(id, name, stream, isLocal) {
    const grid = $('#comGrid');
    const old = grid.querySelector('[data-tile="' + id + '"]');
    if (old) old.remove();
    const div = document.createElement('div');
    div.className = 'com-tile';
    div.dataset.tile = id;
    const vid = document.createElement('video');
    vid.autoplay = true;
    vid.playsInline = true;
    if (isLocal) vid.muted = true;
    vid.srcObject = stream;
    const lbl = document.createElement('div');
    lbl.className = 'tnm';
    lbl.textContent = name || 'عضو';
    div.appendChild(vid);
    div.appendChild(lbl);
    grid.appendChild(div);
  }

  function leaveCommunityCall() {
    clearInterval(state.comHeartbeat);
    state.comHeartbeat = null;
    if (state.currentRoom && isSignedInCloud()) {
      state.fbDb.collection('communityCalls').doc(normCode(state.currentRoom.code))
        .collection('members').doc(state.user.uid).delete().catch(() => {});
    }
    if (state.comStream) {
      state.comStream.getTracks().forEach((t) => t.stop());
      state.comStream = null;
    }
    state.comActive = false;
    if ($('#comGrid')) $('#comGrid').innerHTML = '<div style="color:var(--ink-3);text-align:center;grid-column:1/-1;padding:24px">لا أحد في المكالمة حاليًا</div>';
    if ($('#comCallBtn')) $('#comCallBtn').textContent = 'بدء مكالمة المجتمع';
    if ($('#comCallBar')) $('#comCallBar').style.display = 'none';
  }

  /* ---------- Profile & Photo Compression ---------- */
  function openProfile() {
    $('#profName').value = state.user.name || '';
    state.pendingPhoto.prof = null;
    $('#profAvPrev').innerHTML = state.user.photo ? '<img src="' + esc(state.user.photo) + '" alt="">' : esc((state.user.name || 'م')[0]);
    openModal('profileModal');
  }

  function saveProfile() {
    const nm = ($('#profName').value || '').trim();
    if (!nm) { toast('أدخل الاسم'); return; }
    state.user.name = nm;
    if (state.pendingPhoto.prof) state.user.photo = state.pendingPhoto.prof;
    scheduleCloudSave(true);
    publishCodeDirectory(state.user.code);
    applyUserUI();
    closeModal('profileModal');
    toast('تم حفظ الملف الشخصي');
  }

  function pickPhoto(target) {
    state.photoTarget = target;
    $('#photoInput').click();
  }

  function handlePhotoSelected(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        state.pendingPhoto[state.photoTarget] = dataUrl;
        const prevMap = { ac: '#acPhotoPrev', ec: '#ecPhotoPrev', prof: '#profAvPrev', com: '#adminHeroAv' };
        const prevEl = $(prevMap[state.photoTarget]);
        if (prevEl) prevEl.innerHTML = '<img src="' + dataUrl + '" alt="">';
        if (state.photoTarget === 'com' && state.currentRoom && isRoomMod(state.currentRoom)) {
          updateCommunityDoc(state.currentRoom.code, { photo: dataUrl }, 'غيّر صورة المجتمع');
          toast('تم تحديث صورة المجتمع');
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }


  /* ---------- Custom In-App iOS Frosted Popover Picker (Replaces OS <select>) ---------- */
  let activeSelectEl = null;
  function openIosPickerForSelect(sel) {
    if (!sel || sel.disabled) return;
    activeSelectEl = sel;
    const bg = $('#iosPickerBg');
    const titleEl = $('#iosPickerTitle');
    const listEl = $('#iosPickerList');
    if (!bg || !listEl) return;

    const field = sel.closest('.field, .si');
    const lbl = field ? field.querySelector('label, .lb') : null;
    if (titleEl) titleEl.textContent = (lbl && lbl.textContent.trim()) || 'اختر';

    const opts = Array.from(sel.options || []);
    listEl.innerHTML = opts.map((o) => {
      const selected = o.value === sel.value;
      return '<button type="button" class="ios-opt ' + (selected ? 'sel' : '') + '" data-val="' + esc(o.value) + '">' +
        '<span>' + esc(o.textContent) + '</span>' +
        '<svg class="ios-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>' +
      '</button>';
    }).join('');

    listEl.onclick = (e) => {
      const btn = e.target.closest('.ios-opt');
      if (!btn || !activeSelectEl) return;
      $$('.ios-opt', listEl).forEach((b) => b.classList.remove('sel', 'picking'));
      btn.classList.add('picking', 'sel');
      const val = btn.dataset.val;
      const targetSel = activeSelectEl;
      setTimeout(() => {
        targetSel.value = val;
        targetSel.dispatchEvent(new Event('change', { bubbles: true }));
        closeIosPicker();
      }, 280);
    };

    bg.classList.add('show');
  }

  function closeIosPicker() {
    const bg = $('#iosPickerBg');
    if (bg) bg.classList.remove('show');
    activeSelectEl = null;
  }

  /* ---------- Event Binding & Boot ---------- */
  function bindEvents() {
    // Intercept native OS <select> dropdowns with in-app iOS frosted popover picker
    document.addEventListener('mousedown', (e) => {
      const sel = e.target && e.target.closest ? e.target.closest('select') : null;
      if (sel && !sel.disabled) {
        e.preventDefault();
        openIosPickerForSelect(sel);
      }
    }, true);
    document.addEventListener('touchstart', (e) => {
      const sel = e.target && e.target.closest ? e.target.closest('select') : null;
      if (sel && !sel.disabled) {
        e.preventDefault();
        openIosPickerForSelect(sel);
      }
    }, { passive: false, capture: true });

    // Bottom Tabs
    $$('.tab').forEach((t) => t.addEventListener('click', () => go(t.dataset.s)));

    // Contact filters & search
    $$('[data-cfilter]').forEach((ch) => {
      ch.addEventListener('click', () => {
        $$('[data-cfilter]').forEach((x) => x.classList.remove('on'));
        ch.classList.add('on');
        state.contactFilter = ch.dataset.cfilter;
        renderContacts();
      });
    });
    const cSearch = $('#contactSearch');
    if (cSearch) cSearch.addEventListener('input', (e) => { state.contactQuery = e.target.value; renderContacts(); });

    // History filters
    $$('[data-hfilter]').forEach((ch) => {
      ch.addEventListener('click', () => {
        $$('[data-hfilter]').forEach((x) => x.classList.remove('on'));
        ch.classList.add('on');
        state.historyFilter = ch.dataset.hfilter;
        renderHistory();
      });
    });

    // Code Rotation options
    $$('.rot-opt').forEach((el) => {
      el.addEventListener('click', () => setCodeRotationMode(el.dataset.rot));
    });
    const autoSel = $('#autoRotHours');
    if (autoSel) autoSel.addEventListener('change', (e) => setAutoRotateHours(e.target.value));

    // Message input Enter key
    const msgInp = $('#msgInput');
    if (msgInp) {
      msgInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
      });
    }

    const pCall = $('#privWhoCall');
    if (pCall) pCall.addEventListener('change', (e) => { state.privacy.whoCanCall = e.target.value; scheduleCloudSave(true); toast('تم تحديث خصوصية الاتصال'); });
    const pAdd = $('#privWhoAdd');
    if (pAdd) pAdd.addEventListener('change', (e) => { state.privacy.whoCanAdd = e.target.value; scheduleCloudSave(true); toast('تم تحديث خصوصية الإضافة'); });

    // Quality options
    $$('.qo').forEach((q) => {
      q.addEventListener('click', () => {
        state.prefs.quality = q.dataset.q;
        applyPrefs();
        scheduleCloudSave();
        toast('جودة الفيديو: ' + q.dataset.q);
      });
    });

    // Photo input
    const pInp = $('#photoInput');
    if (pInp) {
      pInp.addEventListener('change', (e) => {
        handlePhotoSelected(e.target.files && e.target.files[0]);
        e.target.value = '';
      });
    }

    // Confirm modal button
    const okBtn = $('#confirmOkBtn');
    if (okBtn) okBtn.addEventListener('click', () => { if (typeof state.confirmCb === 'function') state.confirmCb(); });

    // Online / Offline handling
    window.addEventListener('online', () => {
      state.online = true;
      $('#netBanner').classList.remove('show');
      syncPresenceAndIncoming();
      flushOfflineMessages();
    });
    window.addEventListener('offline', () => {
      state.online = false;
      $('#netBanner').classList.add('show');
      setConnStatus('off', 'غير متصل');
    });

    // Re-sync presence & incoming calls when user unlocks phone or switches back to tab
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && isSignedInCloud()) {
        syncPresenceAndIncoming();
        flushOfflineMessages();
      }
    });
    // Ask notification permission once on first user click (graceful, non-blocking)
    document.addEventListener('click', () => requestNotifPermission(), { once: true });

    window.addEventListener('pagehide', () => cleanupPresence());

    // Service Worker Registration
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  function boot() {
    // Load last UI prefs immediately to avoid flash
    try {
      const uiPrefs = JSON.parse(localStorage.getItem('mening_prefs_ui') || 'null');
      if (uiPrefs) state.prefs = { ...state.prefs, ...uiPrefs };
    } catch (_) {}
    applyPrefs();
    bindEvents();
    if (!state.online) $('#netBanner').classList.add('show');

    // Initialize Firebase (auto-resumes signed-in Google/Email account without changing code!)
    fbInit();

    // Check if last session was a guest with saved data
    try {
      const lastUid = localStorage.getItem('mening_last_uid') || '';
      if (lastUid.startsWith('guest_')) {
        const cached = loadLocalFor(lastUid);
        if (cached && cached.user && cached.user.code) {
          state.user = { ...state.user, ...cached.user };
          state.contacts = dedupeContacts(cached.contacts);
          state.communities = Array.isArray(cached.communities) ? cached.communities : [];
          state.history = normalizeHistory(cached.history);
          applyUserUI();
          renderContacts();
          renderHistory();
          renderCommunities();
        }
      }
    } catch (_) {}
  }

  /* ---------- Expose Clean Public API for HTML handlers ---------- */
  window.MENING = {
    go, toast, openModal, closeModal, copyText,
    signInGoogle, openEmailAuth, toggleEmailMode, submitEmailAuth, resetEmailPassword, startGuest, confirmLogout,
    cancelSigning: () => { state.signingCancelled = true; closeModal('signingModal'); },
    copyMyCode: () => copyText(state.user.code, 'تم نسخ رمزك الشخصي'),
    shareMyCode: () => copyText('تواصل معي على MENING عبر رمزي: ' + state.user.code, 'تم نسخ رسالة الدعوة'),
    openEditCode: () => { $('#editCodeInput').value = state.user.code; openModal('editCodeModal'); },
    saveCustomCode, requestManualCodeRotation,
    openProfile, saveProfile, pickPhoto,
    openAddContact, saveContact, openEditContact, updateContact, deleteContact,
    toggleSelectMode, deleteSelectedContacts,
    toggleEcFav: () => $('#ecFav').classList.toggle('on'),
    quickCall, callContact, acceptIncoming, rejectIncoming, endCall, toggleMute, toggleCam, toggleSpeaker,
    createCommunity, joinCommunity, closeRoom, switchRoomTab, sendMsg, openMembersModal,
    openComAdmin, closeComAdmin, switchAdminTab, scrollToPinned, cancelReply, closeMsgCtx,
    openComSettings: () => openComAdmin('info'),
    saveComSettings: () => openComAdmin('info'),
    toggleComApprove: () => $('#comApprove').classList.toggle('on'),
    toggleCsApprove: () => $('#csApprove').classList.toggle('on'),
    _canUserSendInRoom: canUserSendInRoom,
    _canUserPinInRoom: canUserPinInRoom,
    _normCommunity: normCommunity,
    toggleCommunityCall, leaveCommunityCall,
    togglePrivacyKey, deleteSingleCommunity, deleteAllHistory, deleteAllContacts, deleteAllCommunities, deleteAllAccountData,
    toggleDark: () => { state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark'; applyPrefs(); scheduleCloudSave(); },
    togglePrefKey: (k) => { state.prefs[k] = state.prefs[k] === false ? true : false; applyPrefs(); scheduleCloudSave(); },
    closeCtx, closeIosPicker, showVersionInfo, toggleMsgReaction, openBlockedModal, blockUser, unblockUser, _isBlocked: isBlocked, _resetAccountState: resetAccountState,
    // Test helpers (read-only / deterministic unit verification)
    _state: state,
    _normCode: normCode,
    _dedupeContacts: dedupeContacts,
    _findContact: findContact,
    _isContactSaved: isContactSaved,
    _rotateCode: rotateUserCodeInternal,
    _recordCallHistory: recordCallHistory,
    _genCode: genCode
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

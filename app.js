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
    iceCandidatePoolSize: 10,
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:global.stun.twilio.com:3478' },
      { urls: 'turn:0.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' },
      { urls: 'turn:0.peerjs.com:3478?transport=tcp', username: 'peerjs', credential: 'peerjsp' }
    ]
  };

  const APP_VERSION = 'V2.3';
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
    chatFilter: 'all',
    localWallpapers: {},
    scheduledMsgs: [],
    editingSchedId: null,
    mediaTab: 'link',
    pendingMediaFile: null,
    pendingMediaUrl: '',
    pendingMediaKind: 'image',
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
    authEpoch: 0,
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

  function purgeLegacyKeys() {
    try {
      ['mening_user', 'mening_contacts', 'mening_communities', 'mening_history', 'mening_prefs', 'mening_legacy_migrated_to'].forEach((k) => {
        localStorage.removeItem(k);
      });
    } catch (_) {}
  }

  function loadLocalFor(uid) {
    if (!uid) return null;
    try {
      const key = storageKey(uid);
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.user && parsed.user.uid === uid) {
          return parsed;
        }
        // Corrupted or mismatched UID record — purge immediately to prevent account bleed!
        localStorage.removeItem(key);
      }
    } catch (_) {}
    return null;
  }


  /* ---------- V2.0: Offline Per-UID Room Message Cache ---------- */
  function roomCacheKey(roomCode) {
    return 'mening_chatcache_' + (state.user.uid || 'guest') + '_' + normCode(roomCode);
  }
  function saveRoomCache(roomCode) {
    try {
      if (!state.user.uid || !roomCode) return;
      const arr = Array.from(state.roomMessages.values())
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
        .slice(-150)
        .map((m) => {
          const copy = { ...m };
          if (copy.audio && copy.audio.data && copy.audio.data.length > 250000) copy.audio = { ...copy.audio, data: '' };
          return copy;
        });
      localStorage.setItem(roomCacheKey(roomCode), JSON.stringify(arr));
    } catch (_) {}
  }
  function loadRoomCache(roomCode) {
    try {
      if (!state.user.uid || !roomCode) return [];
      const raw = localStorage.getItem(roomCacheKey(roomCode));
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveLocal() {
    try {
      if (!state.user.uid) return;
      if (state.fbAuth && state.fbAuth.currentUser && state.user.uid !== state.fbAuth.currentUser.uid) {
        console.warn('MENING: Blocked cross-account saveLocal mismatch');
        return;
      }
      const uid = state.user.uid;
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
        localWallpapers: state.localWallpapers || {},
        scheduledMsgs: (state.scheduledMsgs || []).slice(0, 100),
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
        description: c.description || '',
        type: c.type || 'both',
        approve: !!c.approve,
        isDM: !!c.isDM,
        dmPeers: Array.isArray(c.dmPeers) ? c.dmPeers : [],
        wallpaper: c.wallpaper || '',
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
    state.localWallpapers = {};
    state.scheduledMsgs = [];
    state.editingSchedId = null;
    if (typeof cancelVoiceRec === 'function') { try { cancelVoiceRec(true); } catch (_) {} }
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
  async function handleAuthenticatedUser(fu, showWelcome, forceFresh = false) {
    if (!fu || !fu.uid) return;
    if (!forceFresh && state.authLoading && state.user.uid === fu.uid) return;
    const myEpoch = ++state.authEpoch;
    // CRITICAL: Reset FIRST, then set authLoading/syncing so resetAccountState() cannot clear the lock!
    purgeLegacyKeys();
    resetAccountState();
    state.authLoading = true;
    state.syncing = true;
    state.user.uid = fu.uid;

    try {
      const uid = fu.uid;
      const provider = (fu.providerData || []).some((p) => (p.providerId || '').includes('google')) ? 'google' : 'email';

      // On manual sign-in / account switch, ignore local cache first so fresh cloud identity ALWAYS wins!
      const cached = forceFresh ? null : loadLocalFor(uid);
      if (cached && cached.user && cached.user.uid === uid) {
        state.user = {
          ...state.user,
          ...cached.user,
          uid,
          provider,
          email: fu.email || cached.user.email || '',
          name: cached.user.name || fu.displayName || 'مستخدم'
        };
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
          if (myEpoch !== state.authEpoch) return;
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
      checkScheduledMsgs();
      if (showWelcome) toast('مرحبًا ' + state.user.name);
    } finally {
      if (myEpoch === state.authEpoch) {
        state.syncing = false;
        state.authLoading = false;
      }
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
      if (auth.currentUser) {
        resetAccountState();
        try { await auth.signOut(); } catch (_) {}
      }
      const res = await auth.signInWithPopup(prov);
      closeModal('signingModal');
      if (state.signingCancelled) { await auth.signOut(); return; }
      if (res && res.user) await handleAuthenticatedUser(res.user, true, true);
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
      if (auth.currentUser) {
        resetAccountState();
        try { await auth.signOut(); } catch (_) {}
      }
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
      if (res && res.user) await handleAuthenticatedUser(res.user, true, true);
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
    state.authEpoch++;
    clearTimeout(state.cloudTimer);
    if (state.activeCall) endCall(true, true);
    if (state.comActive) leaveCommunityCall();
    if (state.currentRoom) closeRoom();
    cleanupPresence();
    releaseWakeLock();
    if (state.fbAuth) {
      try { await state.fbAuth.signOut(); } catch (_) {}
    }
    resetAccountState();
    purgeLegacyKeys();
    try {
      localStorage.removeItem('mening_last_uid');
      localStorage.removeItem('mening_guest_uid');
      sessionStorage.clear();
    } catch (_) {}
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (_) {}
    applyUserUI();
    renderContacts();
    renderHistory();
    renderCommunities();
    state.sessionId = genId('sid');
    // Force full uncached reload so zero old JS state or Service Worker account data survives
    try { window.location.replace(window.location.pathname + '?v=210&t=' + Date.now()); } catch (_) {
      $('#tabs').classList.add('hide');
      const lg = $('#login');
      lg.style.display = 'flex';
      requestAnimationFrame(() => lg.classList.remove('hide'));
    }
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
          '<div class="item-meta">' + (c.calls ? c.calls + ' مكالمة · ' + fmtDate(c.lastCall) : 'لم تتصل بعد') + '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button type="button" class="act-ic-btn" data-act="chat" data-cid="' + c.id + '" title="محادثة مباشرة"><svg class="ic ic-xs" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg></button>' +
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
          else if (act === 'chat') startDmWithContact(cid);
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
      isDM: !!d.isDM,
      dmPeers: Array.isArray(d.dmPeers) ? d.dmPeers : [],
      wallpaper: d.wallpaper || '',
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

  function getDmDisplay(c) {
    const peers = Array.isArray(c.dmPeers) ? c.dmPeers : [];
    const other = peers.find((p) => p && p.uid !== state.user.uid) || peers[0];
    if (!other) return { name: c.name || 'محادثة خاصة', photo: c.photo || null, code: c.code };
    const saved = findContact(other.code, other.uid);
    return {
      name: (saved && saved.name) || other.name || other.code || 'مستخدم',
      photo: (saved && saved.photo) || other.photo || null,
      code: normCode((saved && saved.code) || other.code || '')
    };
  }

  function setChatFilter(f) {
    state.chatFilter = f || 'all';
    $$('#chatFilterChips .chip').forEach((ch) => {
      ch.classList.toggle('active', ch.dataset.gfilter === state.chatFilter);
    });
    renderCommunities();
  }

  function renderCommunities() {
    const box = $('#communitiesList');
    if (!box) return;
    let items = state.communities.slice();
    if (state.chatFilter === 'dm') items = items.filter((c) => !!c.isDM);
    else if (state.chatFilter === 'group') items = items.filter((c) => !c.isDM);

    if (!items.length) {
      const msg = state.chatFilter === 'dm'
        ? '<h3>لا توجد محادثات خاصة بعد</h3><p>اضغط أيقونة المحادثة أعلاه لبدء دردشة مباشرة مع أي شخص</p>'
        : (state.chatFilter === 'group'
          ? '<h3>لا توجد مجتمعات بعد</h3><p>أنشئ مجتمعًا جديدًا أو انضم باستخدام رمز الدعوة</p>'
          : '<h3>لا توجد محادثات أو مجتمعات بعد</h3><p>ابدأ محادثة خاصة أو أنشئ مجتمعاً جديداً</p>');
      box.innerHTML = '<div class="empty"><div class="empty-ic">' + IC.users + '</div>' + msg + '</div>';
      return;
    }
    const tLabel = { text: 'نصي', video: 'فيديو', both: 'نصي + فيديو' };
    box.innerHTML = '<div class="tg-list">' + items.map((c) => {
      if (c.isDM) {
        const d = getDmDisplay(c);
        const av = d.photo
          ? '<div class="avatar" style="background:transparent"><img src="' + esc(d.photo) + '" alt=""></div>'
          : '<div class="avatar" style="background:' + senderColor(d.code || c.code) + ';color:#fff">' + esc((d.name || 'م')[0]) + '</div>';
        return '<div class="tg-row" data-openroom="' + esc(c.code) + '">' +
          av +
          '<div class="item-body">' +
            '<div class="item-title">' + esc(d.name) + ' <span class="dm-badge">خاص</span></div>' +
            '<div class="item-preview">' + (c.description ? esc(c.description) : 'محادثة مباشرة') + '</div>' +
          '</div>' +
          '<div class="item-actions">' +
            '<button type="button" class="act-ic-btn del" data-delroom="' + esc(c.code) + '" title="حذف المحادثة">' + IC.trash + '</button>' +
          '</div></div>';
      }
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
    const memBtn = $('#roomMembersBtn');
    if (r.isDM) {
      const dm = getDmDisplay(r);
      $('#roomName').textContent = dm.name;
      $('#roomMeta').textContent = state.online ? 'متصل · محادثة مباشرة' : 'غير متصل — وضع القراءة';
      const av = $('#roomAvatar');
      if (av) {
        av.innerHTML = dm.photo ? '<img src="' + esc(dm.photo) + '" alt="">' : esc((dm.name || 'م')[0]);
        av.style.background = dm.photo ? 'transparent' : senderColor(dm.code || r.code);
        av.style.color = '#fff';
      }
      if (memBtn) memBtn.style.display = 'none';
    } else {
      $('#roomName').textContent = r.name || r.code;
      const role = myRoleInRoom(r);
      const roleTxt = role === 'owner' ? 'المالك' : (role === 'mod' ? 'مشرف' : 'عضو');
      const slowTxt = r.slowModeSec ? (' · بطء ' + (r.slowModeSec >= 60 ? (r.slowModeSec / 60) + 'د' : r.slowModeSec + 'ث')) : '';
      $('#roomMeta').textContent = ((r.memberUids || []).length || 1) + ' عضو · ' + roleTxt + slowTxt + (state.online ? '' : ' · غير متصل');
      const av = $('#roomAvatar');
      if (av) {
        av.innerHTML = comAvatarInner(r);
        av.style.background = r.photo ? 'transparent' : senderColor(r.code);
        av.style.color = '#fff';
      }
      if (memBtn) memBtn.style.display = '';
    }
    applyRoomWallpaper(r.code, r.wallpaper || '');
    renderSchedStrip();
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

    const cachedMsgs = loadRoomCache(nc);
    cachedMsgs.forEach((m) => { if (m && m.id) state.roomMessages.set(m.id, m); });
    (state.offlineMsgQueue || []).forEach((q) => {
      if (q && normCode(q.roomCode) === nc && q.msg && q.msg.id && !state.roomMessages.has(q.msg.id)) {
        state.roomMessages.set(q.msg.id, { ...q.msg, status: 'pending' });
      }
    });

    syncRoomHeaderUI();
    if (state.roomMessages.size > 0) renderRoomMessages();
    else $('#roomChat').innerHTML = '<div style="margin:auto;text-align:center;color:var(--ink-3);font-size:13px">جاري تحميل الرسائل...</div>';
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
          const isBrandNew = !existing && state.roomMessages.size > 0 && d.senderUid !== state.user.uid && !d.deleted && (Date.now() - (d.createdAt || 0) < 15000);
          state.roomMessages.set(doc.id, { ...d, id: doc.id, status: 'sent' });
          if (isBrandNew && (document.visibilityState === 'hidden' || state.currentScreen !== 'room')) {
            showMsgNotif(nc, d.senderName || 'رسالة جديدة', d.text || (d.media ? 'صورة/فيديو' : (d.audio ? 'رسالة صوتية' : '')), d.senderPhoto || null);
          }
        });
        for (const [k, v] of state.roomMessages.entries()) {
          if (v.status === 'sent' && !aliveIds.has(k)) state.roomMessages.delete(k);
        }
        if (isSignedInCloud() && state.user.uid) {
          const toMark = [];
          qs.docs.forEach((doc) => {
            const d = doc.data() || {};
            if (d.senderUid && d.senderUid !== state.user.uid && !d.deleted) {
              const delArr = Array.isArray(d.deliveredTo) ? d.deliveredTo : [];
              const readArr = Array.isArray(d.readBy) ? d.readBy : [];
              if (!delArr.includes(state.user.uid) || !readArr.includes(state.user.uid)) {
                toMark.push(doc.id);
              }
            }
          });
          if (toMark.length && typeof firebase !== 'undefined' && firebase.firestore) {
            const fv = firebase.firestore.FieldValue;
            toMark.slice(-25).forEach((mid) => {
              ref.collection('messages').doc(mid).update({
                deliveredTo: fv.arrayUnion(state.user.uid),
                readBy: fv.arrayUnion(state.user.uid)
              }).catch(() => {});
            });
          }
        }
        saveRoomCache(nc);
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

  function fmtAudioTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function extractYouTubeId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }

  function isVideoUrl(url) {
    return /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(String(url || ''));
  }

  function msgTickHtml(m) {
    const single = '<span class="tick sent" title="تم الإرسال"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></span>';
    const dbl = '<svg width="17" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L7 17l-4-4"/><path d="M22 10l-7.5 7.5L13 16"/></svg>';
    if (m.status === 'pending' || m.status === 'sending') {
      return '<span class="tick pending" title="بانتظار الإنترنت"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span>';
    }
    if (m.status === 'failed') {
      return '<span class="tick" title="فشل — اضغط للإعادة">' + IC.alert + '</span>';
    }
    const readBy = Array.isArray(m.readBy) ? m.readBy.filter((u) => u && u !== m.senderUid) : [];
    if (readBy.length > 0) return '<span class="tick read" title="تمت القراءة">' + dbl + '</span>';
    const delTo = Array.isArray(m.deliveredTo) ? m.deliveredTo.filter((u) => u && u !== m.senderUid) : [];
    if (delTo.length > 0) return '<span class="tick delivered" title="تم الاستلام">' + dbl + '</span>';
    return single;
  }

  function renderMediaBubble(m, isMe) {
    const media = m.media || (m.img && m.img.data ? { url: m.img.data, kind: 'image', viewOnce: !!m.img.viewOnce, viewedBy: m.img.viewedBy || [] } : null);
    if (!media || !media.url) return '';
    const url = media.url;
    if (media.viewOnce) {
      const opened = (media.viewedBy || []).includes(state.user.uid) && !isMe;
      return opened
        ? '<div class="vo-pill opened"><span>تم فتح الوسائط (انتهت صلاحية العرض)</span></div>'
        : '<div class="vo-pill" data-openimg="' + esc(m.id) + '">' + IC.lock + '<span>صورة تُعرض مرة واحدة (حماية قصوى)</span></div>';
    }
    const ytId = extractYouTubeId(url);
    if (ytId) {
      return '<div class="msg-video-wrap"><iframe src="https://www.youtube.com/embed/' + esc(ytId) + '" allowfullscreen loading="lazy"></iframe></div>';
    }
    if (media.kind === 'video' || isVideoUrl(url)) {
      return '<div class="msg-video-wrap"><video src="' + esc(url) + '" controls playsinline preload="metadata"></video><span class="msg-media-badge">فيديو ذكي</span></div>';
    }
    return '<div class="msg-img-wrap" data-openimg="' + esc(m.id) + '">' +
      '<img src="' + esc(url) + '" alt="" draggable="false" loading="lazy">' +
      (media.isSmartLink ? '<span class="msg-media-badge">جودة أصلية</span>' : '') +
      '<button type="button" class="msg-img-save" data-saveimg="' + esc(m.id) + '">حفظ</button>' +
    '</div>';
  }

  function renderAudioBubble(m) {
    if (!m.audio || !m.audio.data) return '';
    const dur = fmtAudioTime(m.audio.duration || 0);
    const bars = [35,60,45,85,55,95,70,40,80,65,50,90,60,45,75,55,40,70,85,50];
    const barsHtml = bars.map((h, i) => '<i style="height:' + h + '%" data-bi="' + i + '"></i>').join('');
    return '<div class="msg-audio" data-audmsg="' + esc(m.id) + '">' +
      '<button type="button" class="msg-audio-play" data-audplay="' + esc(m.id) + '" title="تشغيل">' +
        '<svg class="ic ic-xs" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>' +
      '</button>' +
      '<div class="msg-audio-mid">' +
        '<div class="msg-audio-track" data-audseek="' + esc(m.id) + '">' + barsHtml + '</div>' +
        '<div class="msg-audio-meta"><span class="aud-time" id="audTime_' + esc(m.id) + '">' + dur + '</span><button type="button" class="msg-audio-spd" data-audspd="' + esc(m.id) + '">1×</button></div>' +
      '</div></div>';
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
    const pinnedId = state.currentRoom && state.currentRoom.pinnedMsg ? state.currentRoom.pinnedMsg.id : null;
    const isDM = state.currentRoom && state.currentRoom.isDM;
    const html = msgs.map((m) => {
      const isMe = m.senderUid === state.user.uid;
      const t = m.createdAt ? new Date(m.createdAt).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) : '';
      const stTxt = (m.status === 'pending' || m.status === 'sending') ? (state.online ? 'جاري الإرسال' : 'بانتظار النت') : (m.status === 'failed' ? 'فشل — اضغط للإعادة' : t);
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
        (!isMe && !isDM ? '<div class="msg-sender" style="color:' + senderColor(m.senderUid || m.senderCode) + '">' + esc(m.senderName || m.senderCode || 'عضو') + '</div>' : '') +
        replyHtml +
        renderMediaBubble(m, isMe) +
        renderAudioBubble(m) +
        renderPollBubble(m) +
        (m.text ? '<div class="msg-text">' + esc(m.text) + '</div>' : '') +
        rxHtml +
        '<div class="msg-foot">' + (pinnedId === m.id ? IC.pin + ' ' : '') + (m.scheduledFrom ? '⏰ ' : '') + '<span>' + stTxt + '</span>' + (isMe ? msgTickHtml(m) : '') + '</div>' +
      '</div>';
    }).join('');
    const prevScrollTop = box.scrollTop;
    const prevScrollHeight = box.scrollHeight;
    const nearBottom = (prevScrollHeight - prevScrollTop - box.clientHeight) < 120;
    const prevIds = box._renderedIds || new Set();
    const curIds = new Set(msgs.map((m) => m.id));
    box.innerHTML = html;
    // Apply smooth fade-in ONLY to brand new messages (no flicker on existing ones!)
    if (prevIds.size > 0) {
      box.querySelectorAll('.msg-bubble[data-msgid]').forEach((el) => {
        if (!prevIds.has(el.dataset.msgid)) el.classList.add('msg-enter');
      });
    }
    box._renderedIds = curIds;
    const lastMsg = msgs[msgs.length - 1];
    const iJustSent = lastMsg && lastMsg.senderUid === state.user.uid && (Date.now() - (lastMsg.createdAt || 0) < 2500);
    if (nearBottom || iJustSent || prevIds.size === 0) {
      box.scrollTop = box.scrollHeight;
      requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
    } else {
      box.scrollTop = prevScrollTop;
      requestAnimationFrame(() => { box.scrollTop = prevScrollTop; });
    }

    box.onclick = (e) => {
      const sv = e.target.closest('[data-saveimg]');
      if (sv) {
        e.stopPropagation();
        const mm = state.roomMessages.get(sv.dataset.saveimg);
        const url = mm && ((mm.media && mm.media.url) || (mm.img && mm.img.data));
        if (url) saveImageData(url);
        return;
      }
      const oi = e.target.closest('[data-openimg]');
      if (oi) { e.stopPropagation(); openImgViewer(oi.dataset.openimg); return; }
      const ap = e.target.closest('[data-audplay]');
      if (ap) { e.stopPropagation(); toggleAudioPlay(ap.dataset.audplay); return; }
      const asp = e.target.closest('[data-audspd]');
      if (asp) { e.stopPropagation(); cycleAudioSpeed(asp.dataset.audspd, asp); return; }
      const ask = e.target.closest('[data-audseek]');
      if (ask) { e.stopPropagation(); seekAudio(ask.dataset.audseek, e, ask); return; }
      const po = e.target.closest('[data-pollopt]');
      if (po) { e.stopPropagation(); votePoll(po.dataset.pmsg, Number(po.dataset.pollopt)); return; }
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


  /* ---------- Smart Images, View-Once & Privacy Screenshot Shield ---------- */
  let pendingChatImgData = null;
  let activeViewerImg = null;
  let viewerActive = false;

  function switchMediaTab(tab) {
    state.mediaTab = tab === 'file' ? 'file' : 'link';
    if ($('#mTabLink')) $('#mTabLink').classList.toggle('active', state.mediaTab === 'link');
    if ($('#mTabFile')) $('#mTabFile').classList.toggle('active', state.mediaTab === 'file');
    if ($('#mediaLinkPane')) $('#mediaLinkPane').style.display = state.mediaTab === 'link' ? 'block' : 'none';
    if ($('#mediaFilePane')) $('#mediaFilePane').style.display = state.mediaTab === 'file' ? 'block' : 'none';
  }

  function saveImgbbKey() {
    const k = ($('#imgbbKeyInput') ? $('#imgbbKeyInput').value : '').trim();
    try {
      if (k) localStorage.setItem('mening_imgbb_key', k);
      else localStorage.removeItem('mening_imgbb_key');
    } catch (_) {}
    toast(k ? 'تم حفظ مفتاح ImgBB — ستُحوّل الصور لروابط خارجية تلقائياً دون تخزين' : 'تم مسح المفتاح');
  }

  function getImgbbKey() {
    try { return (localStorage.getItem('mening_imgbb_key') || '').trim(); } catch (_) { return ''; }
  }

  function pickChatImage() {
    state.pendingMediaFile = null;
    state.pendingMediaUrl = '';
    state.pendingMediaKind = 'image';
    if ($('#smartMediaUrl')) $('#smartMediaUrl').value = '';
    if ($('#chatImgCaption')) $('#chatImgCaption').value = '';
    if ($('#chatImgPrev')) { $('#chatImgPrev').src = ''; $('#chatImgPrev').style.display = 'none'; }
    if ($('#chatVidPrev')) { $('#chatVidPrev').src = ''; $('#chatVidPrev').style.display = 'none'; }
    if ($('#mediaUploadProg')) $('#mediaUploadProg').classList.remove('show');
    if ($('#tgViewOnce')) $('#tgViewOnce').classList.remove('on');
    if ($('#viewOnceRow')) $('#viewOnceRow').style.display = 'flex';
    if ($('#imgbbKeyInput')) $('#imgbbKeyInput').value = getImgbbKey();
    switchMediaTab('file');
    openModal('photoSendModal');
  }

  function previewSmartUrl() {
    const url = ($('#smartMediaUrl') ? $('#smartMediaUrl').value : '').trim();
    const imgEl = $('#chatImgPrev');
    const vidEl = $('#chatVidPrev');
    if (!url || !/^https?:\/\//i.test(url)) {
      if (imgEl) imgEl.style.display = 'none';
      if (vidEl) vidEl.style.display = 'none';
      state.pendingMediaUrl = '';
      return;
    }
    state.pendingMediaUrl = url;
    const isVid = isVideoUrl(url) || !!extractYouTubeId(url);
    state.pendingMediaKind = isVid ? 'video' : 'image';
    if ($('#viewOnceRow')) $('#viewOnceRow').style.display = isVid ? 'none' : 'flex';
    if (isVid && !extractYouTubeId(url)) {
      if (imgEl) imgEl.style.display = 'none';
      if (vidEl) { vidEl.src = url; vidEl.style.display = 'inline-block'; }
    } else if (!isVid) {
      if (vidEl) vidEl.style.display = 'none';
      if (imgEl) { imgEl.src = url; imgEl.style.display = 'inline-block'; }
    } else {
      if (imgEl) imgEl.style.display = 'none';
      if (vidEl) vidEl.style.display = 'none';
    }
  }

  function handleChatImageFile(file) {
    if (!file) return;
    state.pendingMediaFile = file;
    const isVid = file.type.startsWith('video/');
    state.pendingMediaKind = isVid ? 'video' : 'image';
    if ($('#viewOnceRow')) $('#viewOnceRow').style.display = isVid ? 'none' : 'flex';
    const objUrl = URL.createObjectURL(file);
    if (isVid) {
      if ($('#chatImgPrev')) $('#chatImgPrev').style.display = 'none';
      if ($('#chatVidPrev')) { $('#chatVidPrev').src = objUrl; $('#chatVidPrev').style.display = 'inline-block'; }
    } else {
      if ($('#chatVidPrev')) $('#chatVidPrev').style.display = 'none';
      if ($('#chatImgPrev')) { $('#chatImgPrev').src = objUrl; $('#chatImgPrev').style.display = 'inline-block'; }
    }
    switchMediaTab('file');
  }

  function toggleViewOnce() {
    const tg = $('#tgViewOnce');
    if (tg) tg.classList.toggle('on');
  }

  async function uploadToFirebaseStorage(file, folder) {
    if (typeof firebase === 'undefined' || typeof firebase.storage !== 'function') {
      throw new Error('Firebase Storage SDK not loaded');
    }
    const ext = (file.name && file.name.includes('.')) ? file.name.split('.').pop().slice(0, 8) : (file.type.startsWith('video/') ? 'mp4' : 'jpg');
    const path = folder + '/' + genId('f') + '.' + ext;
    const ref = firebase.storage().ref().child(path);
    const task = ref.put(file);
    const progWrap = $('#mediaUploadProg');
    const progBar = $('#mediaUploadBar');
    if (progWrap) progWrap.classList.add('show');
    return await new Promise((resolve, reject) => {
      task.on('state_changed',
        (snap) => {
          if (progBar && snap.totalBytes > 0) {
            progBar.style.width = Math.round((snap.bytesTransferred / snap.totalBytes) * 100) + '%';
          }
        },
        (err) => {
          if (progWrap) progWrap.classList.remove('show');
          reject(err);
        },
        async () => {
          try {
            const url = await task.snapshot.ref.getDownloadURL();
            if (progWrap) progWrap.classList.remove('show');
            resolve(url);
          } catch (e) { reject(e); }
        }
      );
    });
  }

  async function sendChatImage() {
    const r = state.currentRoom;
    if (!r) return;
    const sendCheck = canUserSendInRoom(r);
    if (!sendCheck.ok) { toast(sendCheck.reason); return; }

    let finalUrl = '';
    let isSmartLink = true;
    const btn = $('#mediaSendBtn');

    if (state.mediaTab === 'link') {
      finalUrl = ($('#smartMediaUrl') ? $('#smartMediaUrl').value : '').trim();
      if (!/^https?:\/\//i.test(finalUrl)) {
        toast('أدخل رابط صورة أو فيديو صحيح يبدأ بـ https://');
        return;
      }
      state.pendingMediaKind = (isVideoUrl(finalUrl) || extractYouTubeId(finalUrl)) ? 'video' : 'image';
    } else {
      if (!state.pendingMediaFile) {
        toast('اختر صورة أو فيديو من الجهاز أولاً');
        return;
      }
      if (!navigator.onLine) {
        toast('يتطلب رفع الملفات اتصالاً بالإنترنت');
        return;
      }
      if (btn) { btn.disabled = true; btn.textContent = 'جاري التجهيز...'; }
      const imgbbKey = getImgbbKey();
      const file = state.pendingMediaFile;
      if (imgbbKey && file.type.startsWith('image/')) {
        try {
          const fd = new FormData();
          fd.append('image', file);
          const resp = await fetch('https://api.imgbb.com/1/upload?key=' + encodeURIComponent(imgbbKey), { method: 'POST', body: fd });
          const j = await resp.json();
          if (j && j.data && j.data.url) {
            finalUrl = j.data.url;
            isSmartLink = true;
          }
        } catch (err) {
          console.warn('ImgBB auto-link failed, falling back:', err);
        }
      }
      if (!finalUrl && file.type.startsWith('image/')) {
        // Zero-config 100% free fallback: smart client-side compression (works immediately with NO server!)
        finalUrl = await new Promise((resolve) => {
          const rd = new FileReader();
          rd.onload = (ev) => {
            const im = new Image();
            im.onload = () => {
              const maxSide = 1024;
              let w = im.width, h = im.height;
              if (Math.max(w, h) > maxSide) {
                const ratio = maxSide / Math.max(w, h);
                w = Math.round(w * ratio);
                h = Math.round(h * ratio);
              }
              const cv = document.createElement('canvas');
              cv.width = w; cv.height = h;
              cv.getContext('2d').drawImage(im, 0, 0, w, h);
              const data = cv.toDataURL('image/webp', 0.8) || cv.toDataURL('image/jpeg', 0.8);
              resolve(data.length < 480000 ? data : cv.toDataURL('image/jpeg', 0.65));
            };
            im.src = ev.target.result;
          };
          rd.readAsDataURL(file);
        });
        isSmartLink = false;
      }
      if (btn) { btn.disabled = false; btn.textContent = 'إرسال'; }
      if (!finalUrl) {
        toast('لإرسال فيديو بدون خدمة مدفوعة، استخدم تبويب الرابط المباشر');
        return;
      }
    }

    const caption = ($('#chatImgCaption') ? $('#chatImgCaption').value : '').trim();
    const viewOnce = state.pendingMediaKind === 'image' && $('#tgViewOnce') && $('#tgViewOnce').classList.contains('on');
    const msgId = genId('med');
    const msg = {
      id: msgId,
      text: caption,
      senderUid: state.user.uid,
      senderCode: normCode(state.user.code),
      senderName: state.user.name || 'مستخدم',
      senderPhoto: state.user.photo || null,
      media: {
        url: finalUrl,
        kind: state.pendingMediaKind,
        viewOnce: !!viewOnce,
        viewedBy: [],
        isSmartLink
      },
      deliveredTo: [],
      readBy: [],
      createdAt: Date.now()
    };
    state.pendingMediaFile = null;
    state.pendingMediaUrl = '';
    closeModal('photoSendModal');

    await dispatchChatMessage(r, msg);
  }

  function saveImageData(dataUrl, name = 'MENING-photo.jpg') {
    try {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast('تم حفظ الصورة');
    } catch (_) {
      toast('تعذر حفظ الصورة');
    }
  }

  function openImgViewer(msgId) {
    const m = state.roomMessages.get(msgId);
    const media = m && (m.media || (m.img && m.img.data ? { url: m.img.data, viewOnce: !!m.img.viewOnce, viewedBy: m.img.viewedBy || [] } : null));
    if (!m || !media || !media.url) return;
    const isVO = !!media.viewOnce;
    const viewedBy = Array.isArray(media.viewedBy) ? media.viewedBy : [];
    const isMe = m.senderUid === state.user.uid;
    if (isVO && !isMe && viewedBy.includes(state.user.uid)) {
      toast('تم فتح هذه الصورة مرة واحدة ولا يمكن عرضها مجدداً');
      return;
    }
    activeViewerImg = { msgId, data: media.url, viewOnce: isVO };
    viewerActive = true;
    if ($('#imgViewerEl')) $('#imgViewerEl').src = media.url;
    if ($('#imgViewerTitle')) $('#imgViewerTitle').textContent = isVO ? 'صورة تُعرض مرة واحدة · محمية' : 'عرض الصورة بجودتها الأصلية';
    if ($('#imgViewerSaveBtn')) $('#imgViewerSaveBtn').style.display = isVO ? 'none' : 'inline-flex';
    if ($('#imgViewerWatermark')) {
      $('#imgViewerWatermark').style.display = isVO ? 'grid' : 'none';
      $('#imgViewerWatermark').textContent = 'MENING · ' + (state.user.code || '');
    }
    if ($('#imgViewerBg')) $('#imgViewerBg').classList.add('show');

    if (isVO && !isMe && state.currentRoom) {
      const nextViewed = Array.from(new Set(viewedBy.concat(state.user.uid)));
      if (m.media) {
        m.media.viewedBy = nextViewed;
        if (isSignedInCloud()) {
          state.fbDb.collection('communities').doc(normCode(state.currentRoom.code))
            .collection('messages').doc(msgId).update({ media: m.media }).catch(() => {});
        }
      } else if (m.img) {
        m.img.viewedBy = nextViewed;
        if (isSignedInCloud()) {
          state.fbDb.collection('communities').doc(normCode(state.currentRoom.code))
            .collection('messages').doc(msgId).update({ img: m.img }).catch(() => {});
        }
      }
      renderRoomMessages();
    }
  }

  function closeImgViewer() {
    viewerActive = false;
    activeViewerImg = null;
    if ($('#imgViewerEl')) $('#imgViewerEl').src = '';
    if ($('#imgViewerBg')) $('#imgViewerBg').classList.remove('show');
    if ($('#privacyShield')) $('#privacyShield').classList.remove('show');
  }

  function downloadViewerImage() {
    if (!activeViewerImg || activeViewerImg.viewOnce) return;
    saveImageData(activeViewerImg.data, 'MENING-' + Date.now() + '.jpg');
  }

  function triggerPrivacyShield(on) {
    const sh = $('#privacyShield');
    if (!sh) return;
    sh.classList.toggle('show', !!(on && viewerActive));
  }

  function openMsgContextMenu(msgId) {
    $$('.msg-bubble.selected').forEach((el) => el.classList.remove('selected'));
    const selEl = document.querySelector('.msg-bubble[data-msgid="' + msgId + '"]');
    if (selEl) selEl.classList.add('selected');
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


  /* =====================================================================
   * MENING V2.0 MODULES: Offline Outbox, DMs, Wallpapers, Voice, Scheduler
   * ===================================================================== */

  async function dispatchChatMessage(room, msg) {
    if (!room || !msg) return;
    const rc = normCode(room.code);
    state.roomMessages.set(msg.id, { ...msg, status: navigator.onLine ? 'sending' : 'pending' });
    saveRoomCache(rc);
    renderRoomMessages();
    const box = $('#roomChat');
    if (box) box.scrollTop = box.scrollHeight;

    if (!isSignedInCloud()) {
      state.roomMessages.set(msg.id, { ...msg, status: 'failed' });
      renderRoomMessages();
      toast('سجّل دخولك لإرسال الرسائل السحابية');
      return;
    }
    if (!navigator.onLine) {
      state.offlineMsgQueue.push({ roomCode: rc, msg });
      saveLocal();
      toast('لا يوجد إنترنت — حُفظت في الانتظار وستُرسل تلقائياً عند عودة الشبكة');
      return;
    }
    // Build clean payload compatible with BOTH old and new firestore.rules!
    const cleanPayload = {
      id: msg.id,
      text: msg.text || '',
      senderUid: msg.senderUid,
      senderCode: msg.senderCode,
      senderName: msg.senderName,
      senderPhoto: msg.senderPhoto || null,
      createdAt: msg.createdAt
    };
    if (msg.replyTo) cleanPayload.replyTo = msg.replyTo;
    if (msg.img) cleanPayload.img = msg.img;
    if (msg.media) cleanPayload.media = msg.media;
    if (msg.audio) cleanPayload.audio = msg.audio;
    if (msg.scheduledFrom) cleanPayload.scheduledFrom = msg.scheduledFrom;

    try {
      await state.fbDb.collection('communities').doc(rc)
        .collection('messages').doc(msg.id).set(cleanPayload);
      state.roomMessages.set(msg.id, { ...msg, status: 'sent' });
      saveRoomCache(rc);
      renderRoomMessages();
    } catch (e) {
      console.warn('Message send failed:', e);
      const errCode = (e && e.code) || '';
      if (errCode === 'permission-denied') {
        state.roomMessages.set(msg.id, { ...msg, status: 'failed' });
        saveRoomCache(rc);
        renderRoomMessages();
        toast('رُفض الإرسال من Firestore — أعد نشر ملف firestore.rules V2.1 وتأكد من عضويتك');
      } else {
        state.roomMessages.set(msg.id, { ...msg, status: 'pending' });
        state.offlineMsgQueue.push({ roomCode: rc, msg: cleanPayload });
        saveLocal();
        saveRoomCache(rc);
        renderRoomMessages();
        toast('حُفظت الرسالة في الانتظار وستُرسل عند توفر الاتصال');
      }
    }
  }

  /* ---------- 1-on-1 Direct Chats (DM) ---------- */
  function getDmCode(uidA, uidB) {
    const clean = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8).padEnd(8, 'X');
    const pair = [clean(uidA), clean(uidB)].sort();
    return 'DM' + pair[0] + pair[1];
  }

  function openNewDmModal() {
    const list = $('#newDmContactsList');
    if (list) {
      if (!state.contacts.length) {
        list.innerHTML = '<div style="text-align:center;color:var(--ink-3);font-size:13px;padding:16px">لا توجد جهات اتصال محفوظة — أدخل الرمز أعلاه</div>';
      } else {
        list.innerHTML = state.contacts.map((c) => (
          '<div class="tg-row" style="cursor:pointer" data-dmid="' + c.id + '">' +
            avatarMarkup(c, 'avatar-sm') +
            '<div class="item-body"><div class="item-title">' + esc(c.name) + '</div><div class="item-meta">' + esc(c.code) + '</div></div>' +
            '<span class="dm-badge">دردشة</span>' +
          '</div>'
        )).join('');
        list.onclick = (e) => {
          const row = e.target.closest('[data-dmid]');
          if (row) { closeModal('newDmModal'); startDmWithContact(Number(row.dataset.dmid)); }
        };
      }
    }
    if ($('#newDmCode')) $('#newDmCode').value = '';
    openModal('newDmModal');
  }

  async function startDmWithContact(cid) {
    const c = state.contacts.find((x) => x.id === cid);
    if (!c) return;
    await openOrCreateDm({ uid: c.targetUid || '', code: normCode(c.code), name: c.name, photo: c.photo || null });
  }

  async function startDmByCode() {
    const code = normCode($('#newDmCode') ? $('#newDmCode').value : '');
    if (code.length < 4) { toast('أدخل رمزاً صحيحاً'); return; }
    if (code === normCode(state.user.code)) { toast('لا يمكنك بدء محادثة مع نفسك'); return; }
    closeModal('newDmModal');
    const saved = findContact(code);
    await openOrCreateDm({ uid: (saved && saved.targetUid) || '', code, name: (saved && saved.name) || code, photo: (saved && saved.photo) || null });
  }

  async function openOrCreateDm(target) {
    if (!isSignedInCloud()) { toast('سجّل دخولك أولاً لبدء المحادثة'); return; }
    let targetUid = target.uid || '';
    let targetName = target.name || target.code;
    let targetPhoto = target.photo || null;
    if (!targetUid && target.code) {
      try {
        const dir = await state.fbDb.collection('codeDirectory').doc(normCode(target.code)).get();
        if (dir.exists) {
          const d = dir.data() || {};
          targetUid = d.uid || '';
          if (!target.name || target.name === target.code) targetName = d.name || target.code;
          if (!targetPhoto) targetPhoto = d.photo || null;
        }
      } catch (_) {}
    }
    if (!targetUid) { toast('تعذر العثور على المستخدم بهذا الرمز'); return; }
    if (targetUid === state.user.uid) { toast('لا يمكنك بدء محادثة مع نفسك'); return; }

    const roomCode = getDmCode(state.user.uid, targetUid);
    const ref = state.fbDb.collection('communities').doc(roomCode);
    const mePeer = { uid: state.user.uid, code: normCode(state.user.code), name: state.user.name || 'مستخدم', photo: state.user.photo || null };
    const otherPeer = { uid: targetUid, code: normCode(target.code), name: targetName, photo: targetPhoto };

    try {
      const snap = await ref.get();
      if (!snap.exists) {
        const docData = {
          code: roomCode,
          name: targetName,
          description: '',
          type: 'both',
          approve: false,
          isDM: true,
          ownerUid: state.user.uid,
          modUids: [targetUid],
          memberUids: [state.user.uid, targetUid],
          memberList: [mePeer, otherPeer],
          dmPeers: [mePeer, otherPeer],
          bannedUids: [],
          mutedUids: [],
          pendingUids: [],
          pendingList: [],
          permissions: { ...DEFAULT_PERMS },
          wallpaper: '',
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        await ref.set(docData);
        if (!state.communities.some((x) => normCode(x.code) === roomCode)) {
          state.communities.unshift(normCommunity(docData, roomCode));
          scheduleCloudSave(true);
          renderCommunities();
        }
      } else {
        const d = snap.data() || {};
        if (!state.communities.some((x) => normCode(x.code) === roomCode)) {
          state.communities.unshift(normCommunity(d, roomCode));
          scheduleCloudSave(true);
          renderCommunities();
        }
      }
      openRoom(roomCode);
    } catch (e) {
      console.warn('DM create/open error:', e);
      toast('تعذر فتح المحادثة — تأكد من نشر firestore.rules V2.0');
    }
  }

  /* ---------- Chat Wallpapers (For Me or For Everyone) ---------- */
  const WALLPAPERS = [
    { id: '', label: 'افتراضي', css: '' },
    { id: 'linear-gradient(160deg,#ede7f6 0%,#f8f5fc 100%)', label: 'لافندر', css: 'linear-gradient(160deg,#ede7f6 0%,#f8f5fc 100%)' },
    { id: 'linear-gradient(160deg,#e0f2fe 0%,#f0fdf4 100%)', label: 'نعناع', css: 'linear-gradient(160deg,#e0f2fe 0%,#f0fdf4 100%)' },
    { id: 'linear-gradient(160deg,#fef3c7 0%,#fce7f3 100%)', label: 'غروب', css: 'linear-gradient(160deg,#fef3c7 0%,#fce7f3 100%)' },
    { id: 'linear-gradient(160deg,#1e1b2e 0%,#2d2445 100%)', label: 'ليلي', css: 'linear-gradient(160deg,#1e1b2e 0%,#2d2445 100%)' },
    { id: 'radial-gradient(circle at 2px 2px, rgba(124,92,191,0.14) 1px, transparent 0) 0 0/18px 18px, #f6f2ec', label: 'منقط', css: 'radial-gradient(circle at 2px 2px, rgba(124,92,191,0.14) 1px, transparent 0) 0 0/18px 18px, #f6f2ec' }
  ];
  let selectedWpValue = '';

  function applyRoomWallpaper(roomCode, sharedWp) {
    const box = $('#roomChat');
    if (!box) return;
    const nc = normCode(roomCode);
    const localWp = (state.localWallpapers && state.localWallpapers[nc] !== undefined) ? state.localWallpapers[nc] : null;
    const wp = localWp !== null ? localWp : (sharedWp || '');
    if (!wp) {
      box.style.background = '';
      box.style.backgroundImage = '';
    } else if (/^https?:\/\//i.test(wp)) {
      box.style.background = '';
      box.style.backgroundImage = 'url("' + wp.replace(/"/g, '') + '")';
    } else {
      box.style.background = wp;
    }
  }

  function openWallpaperModal() {
    const r = state.currentRoom;
    if (!r) return;
    const nc = normCode(r.code);
    selectedWpValue = (state.localWallpapers && state.localWallpapers[nc] !== undefined) ? state.localWallpapers[nc] : (r.wallpaper || '');
    const grid = $('#wpGrid');
    if (grid) {
      grid.innerHTML = WALLPAPERS.map((w) => (
        '<div class="wp-swatch ' + (selectedWpValue === w.id ? 'active' : '') + '" style="background:' + (w.css || '#f3eee6') + '" data-wp="' + esc(w.id) + '"><span>' + esc(w.label) + '</span></div>'
      )).join('');
      grid.onclick = (e) => {
        const sw = e.target.closest('[data-wp]');
        if (!sw) return;
        selectedWpValue = sw.dataset.wp;
        if ($('#wpCustomUrl')) $('#wpCustomUrl').value = '';
        $$('#wpGrid .wp-swatch').forEach((el) => el.classList.toggle('active', el === sw));
      };
    }
    if ($('#wpCustomUrl')) $('#wpCustomUrl').value = /^https?:\/\//i.test(selectedWpValue) ? selectedWpValue : '';
    const canAll = r.isDM || isRoomMod(r);
    if ($('#wpAllBtn')) $('#wpAllBtn').style.display = canAll ? 'block' : 'none';
    openModal('wallpaperModal');
  }

  async function applyWallpaper(scope) {
    const r = state.currentRoom;
    if (!r) return;
    const nc = normCode(r.code);
    const customUrl = ($('#wpCustomUrl') ? $('#wpCustomUrl').value : '').trim();
    const wpVal = customUrl ? customUrl : selectedWpValue;
    if (customUrl && !/^https?:\/\//i.test(customUrl)) {
      toast('أدخل رابط صورة صحيح يبدأ بـ https://');
      return;
    }
    closeModal('wallpaperModal');
    if (scope === 'all') {
      if (!isSignedInCloud()) { toast('يتطلب اتصالاً بالإنترنت لتحديث الخلفية للجميع'); return; }
      try {
        await state.fbDb.collection('communities').doc(nc).update({ wallpaper: wpVal, updatedAt: Date.now() });
        r.wallpaper = wpVal;
        if (state.localWallpapers) delete state.localWallpapers[nc];
        saveLocal();
        applyRoomWallpaper(nc, wpVal);
        toast('تم تحديث الخلفية للجميع في المحادثة');
      } catch (_) {
        toast('تعذر تحديث الخلفية للجميع');
      }
    } else {
      if (!state.localWallpapers) state.localWallpapers = {};
      state.localWallpapers[nc] = wpVal;
      saveLocal();
      applyRoomWallpaper(nc, r.wallpaper || '');
      toast('تم تغيير الخلفية لك فقط');
    }
  }

  /* ---------- Professional Voice Recording & Custom Audio Player ---------- */
  let vRec = null;
  let vRecChunks = [];
  let vRecStream = null;
  let vRecTimer = null;
  let vRecStartAt = 0;
  let vRecElapsed = 0;
  let vRecPaused = false;
  let activeAudioEl = null;
  let activeAudioId = null;
  const audioSpeedMap = {};

  function setRecUI(recording) {
    if ($('#voiceRecBar')) $('#voiceRecBar').classList.toggle('show', recording);
    if ($('#msgInput')) $('#msgInput').style.display = recording ? 'none' : '';
    if ($('#voiceRecBtn')) $('#voiceRecBtn').style.display = recording ? 'none' : '';
    if ($('#recDot')) $('#recDot').classList.remove('paused');
    if ($('#recWave')) $('#recWave').classList.remove('paused');
  }

  async function startVoiceRec() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast('التسجيل الصوتي غير مدعوم على هذا المتصفح');
      return;
    }
    const r = state.currentRoom;
    if (!r) return;
    const sendCheck = canUserSendInRoom(r);
    if (!sendCheck.ok) { toast(sendCheck.reason); return; }

    try {
      vRecStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
      vRec = mime ? new MediaRecorder(vRecStream, { mimeType: mime }) : new MediaRecorder(vRecStream);
      vRecChunks = [];
      vRecElapsed = 0;
      vRecPaused = false;
      vRecStartAt = Date.now();
      vRec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) vRecChunks.push(ev.data); };
      vRec.start(250);
      setRecUI(true);
      if ($('#recTimer')) $('#recTimer').textContent = '00:00';
      vRecTimer = setInterval(() => {
        if (!vRecPaused && $('#recTimer')) {
          const total = vRecElapsed + (Date.now() - vRecStartAt) / 1000;
          $('#recTimer').textContent = fmtAudioTime(total);
        }
      }, 250);
    } catch (_) {
      toast('تعذر الوصول إلى الميكروفون');
    }
  }

  function togglePauseVoiceRec() {
    if (!vRec) return;
    if (vRecPaused) {
      try { vRec.resume(); } catch (_) {}
      vRecPaused = false;
      vRecStartAt = Date.now();
    } else {
      try { vRec.pause(); } catch (_) {}
      vRecElapsed += (Date.now() - vRecStartAt) / 1000;
      vRecPaused = true;
    }
    if ($('#recDot')) $('#recDot').classList.toggle('paused', vRecPaused);
    if ($('#recWave')) $('#recWave').classList.toggle('paused', vRecPaused);
  }

  function cancelVoiceRec(silent = false) {
    if (vRecTimer) { clearInterval(vRecTimer); vRecTimer = null; }
    if (vRec) {
      try { vRec.ondataavailable = null; vRec.onstop = null; if (vRec.state !== 'inactive') vRec.stop(); } catch (_) {}
      vRec = null;
    }
    if (vRecStream) { vRecStream.getTracks().forEach((t) => t.stop()); vRecStream = null; }
    vRecChunks = [];
    vRecPaused = false;
    setRecUI(false);
    if (!silent) toast('تم إلغاء التسجيل الصوتي');
  }

  function sendVoiceRec() {
    if (!vRec) return;
    const r = state.currentRoom;
    const dur = Math.max(1, Math.round(vRecElapsed + (vRecPaused ? 0 : (Date.now() - vRecStartAt) / 1000)));
    const rec = vRec;
    if (vRecTimer) { clearInterval(vRecTimer); vRecTimer = null; }
    rec.onstop = async () => {
      const blob = new Blob(vRecChunks, { type: rec.mimeType || 'audio/webm' });
      if (vRecStream) { vRecStream.getTracks().forEach((t) => t.stop()); vRecStream = null; }
      vRec = null; vRecChunks = []; vRecPaused = false;
      setRecUI(false);
      if (!r || blob.size < 200) return;

      let audioData = '';
      if (navigator.onLine && typeof firebase !== 'undefined' && typeof firebase.storage === 'function') {
        try {
          const f = new File([blob], genId('voice') + '.webm', { type: blob.type || 'audio/webm' });
          audioData = await uploadToFirebaseStorage(f, 'audio/' + normCode(r.code));
        } catch (_) {}
      }
      if (!audioData) {
        if (blob.size > 450000) {
          toast('التسجيل كبير جداً — فعّل Firebase Storage لرفع الصوتيات الطويلة');
          return;
        }
        audioData = await new Promise((res) => {
          const rd = new FileReader();
          rd.onload = () => res(rd.result);
          rd.readAsDataURL(blob);
        });
      }
      const msg = {
        id: genId('aud'),
        text: '',
        senderUid: state.user.uid,
        senderCode: normCode(state.user.code),
        senderName: state.user.name || 'مستخدم',
        senderPhoto: state.user.photo || null,
        audio: { data: audioData, duration: dur },
        deliveredTo: [],
        readBy: [],
        createdAt: Date.now()
      };
      await dispatchChatMessage(r, msg);
    };
    try { rec.stop(); } catch (_) { cancelVoiceRec(true); }
  }

  function onSendBtnClick() {
    if (vRec) sendVoiceRec();
    else sendMsg();
  }

  function toggleAudioPlay(msgId) {
    const m = state.roomMessages.get(msgId);
    if (!m || !m.audio || !m.audio.data) return;
    if (activeAudioId === msgId && activeAudioEl) {
      if (activeAudioEl.paused) { activeAudioEl.play().catch(() => {}); }
      else { activeAudioEl.pause(); }
      return;
    }
    if (activeAudioEl) { try { activeAudioEl.pause(); } catch (_) {} }
    activeAudioEl = new Audio(m.audio.data);
    activeAudioId = msgId;
    activeAudioEl.playbackRate = audioSpeedMap[msgId] || 1;
    activeAudioEl.ontimeupdate = () => {
      const tEl = document.getElementById('audTime_' + msgId);
      if (tEl && activeAudioEl) tEl.textContent = fmtAudioTime(activeAudioEl.currentTime);
      const track = document.querySelector('[data-audseek="' + msgId + '"]');
      if (track && activeAudioEl && activeAudioEl.duration > 0) {
        const pct = activeAudioEl.currentTime / activeAudioEl.duration;
        const bars = track.querySelectorAll('i');
        bars.forEach((b, idx) => b.classList.toggle('on', idx / bars.length <= pct));
      }
    };
    activeAudioEl.onended = () => {
      const btn = document.querySelector('[data-audplay="' + msgId + '"]');
      if (btn) btn.innerHTML = '<svg class="ic ic-xs" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>';
    };
    activeAudioEl.onplay = () => {
      const btn = document.querySelector('[data-audplay="' + msgId + '"]');
      if (btn) btn.innerHTML = '<svg class="ic ic-xs" viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    };
    activeAudioEl.onpause = () => {
      const btn = document.querySelector('[data-audplay="' + msgId + '"]');
      if (btn) btn.innerHTML = '<svg class="ic ic-xs" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>';
    };
    activeAudioEl.play().catch(() => toast('تعذر تشغيل المقطع الصوتي'));
  }

  function cycleAudioSpeed(msgId, btn) {
    const cur = audioSpeedMap[msgId] || 1;
    const next = cur === 1 ? 1.5 : (cur === 1.5 ? 2 : 1);
    audioSpeedMap[msgId] = next;
    if (btn) btn.textContent = next + '×';
    if (activeAudioId === msgId && activeAudioEl) activeAudioEl.playbackRate = next;
  }

  function seekAudio(msgId, ev, trackEl) {
    if (activeAudioId !== msgId || !activeAudioEl || !activeAudioEl.duration) return;
    const rect = trackEl.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    activeAudioEl.currentTime = pct * activeAudioEl.duration;
  }

  /* ---------- Scheduled Messages (Create / Edit / Delete / Auto-Dispatch) ---------- */
  function toLocalDateTimeInput(ts) {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function openScheduleModal(editId = null) {
    const r = state.currentRoom;
    if (!r) return;
    state.editingSchedId = editId;
    if (editId) {
      const item = (state.scheduledMsgs || []).find((s) => s.id === editId);
      if (!item) return;
      if ($('#schedModalTitle')) $('#schedModalTitle').textContent = 'تعديل رسالة مجدولة';
      if ($('#schedText')) $('#schedText').value = item.text || '';
      if ($('#schedMediaUrl')) $('#schedMediaUrl').value = (item.media && item.media.url) || '';
      if ($('#schedDateTime')) $('#schedDateTime').value = toLocalDateTimeInput(item.scheduledAt);
    } else {
      if ($('#schedModalTitle')) $('#schedModalTitle').textContent = 'جدولة رسالة';
      if ($('#schedText')) $('#schedText').value = ($('#msgInput') ? $('#msgInput').value : '').trim();
      if ($('#schedMediaUrl')) $('#schedMediaUrl').value = '';
      if ($('#schedDateTime')) $('#schedDateTime').value = toLocalDateTimeInput(Date.now() + 10 * 60 * 1000);
    }
    openModal('scheduleModal');
  }

  function setSchedPreset(preset) {
    let ts = Date.now() + 5 * 60 * 1000;
    if (preset === 'tmrw') {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      ts = d.getTime();
    } else {
      ts = Date.now() + Number(preset) * 60 * 1000;
    }
    if ($('#schedDateTime')) $('#schedDateTime').value = toLocalDateTimeInput(ts);
  }

  function saveScheduledMsg() {
    const r = state.currentRoom;
    if (!r) return;
    const text = ($('#schedText') ? $('#schedText').value : '').trim();
    const mediaUrl = ($('#schedMediaUrl') ? $('#schedMediaUrl').value : '').trim();
    const dtVal = $('#schedDateTime') ? $('#schedDateTime').value : '';
    if (!text && !mediaUrl) { toast('اكتب نص الرسالة أو أضف رابطاً ذكياً'); return; }
    if (mediaUrl && !/^https?:\/\//i.test(mediaUrl)) { toast('رابط الوسائط يجب أن يبدأ بـ https://'); return; }
    const scheduledAt = dtVal ? new Date(dtVal).getTime() : 0;
    if (!scheduledAt || scheduledAt <= Date.now() + 5000) { toast('اختر وقتاً في المستقبل'); return; }

    const rc = normCode(r.code);
    const media = mediaUrl ? { url: mediaUrl, kind: (isVideoUrl(mediaUrl) || extractYouTubeId(mediaUrl)) ? 'video' : 'image', viewOnce: false, viewedBy: [], isSmartLink: true } : null;

    if (state.editingSchedId) {
      const idx = state.scheduledMsgs.findIndex((s) => s.id === state.editingSchedId);
      if (idx >= 0) {
        state.scheduledMsgs[idx] = { ...state.scheduledMsgs[idx], text, media, scheduledAt, updatedAt: Date.now() };
        const upd = state.scheduledMsgs[idx];
        if (isSignedInCloud()) {
          state.fbDb.collection('communities').doc(rc).collection('scheduled').doc(upd.id).set(upd).catch(() => {});
        }
      }
      state.editingSchedId = null;
      toast('تم تعديل الرسالة المجدولة');
    } else {
      const item = {
        id: genId('sch'),
        roomCode: rc,
        senderUid: state.user.uid,
        senderCode: normCode(state.user.code),
        senderName: state.user.name || 'مستخدم',
        senderPhoto: state.user.photo || null,
        text,
        media,
        scheduledAt,
        createdAt: Date.now()
      };
      state.scheduledMsgs.push(item);
      if (isSignedInCloud()) {
        state.fbDb.collection('communities').doc(rc).collection('scheduled').doc(item.id).set(item).catch(() => {});
      }
      if ($('#msgInput')) $('#msgInput').value = '';
      toast('تمت جدولة الرسالة بنجاح');
    }
    saveLocal();
    renderSchedStrip();
    closeModal('scheduleModal');
  }

  function renderSchedStrip() {
    const strip = $('#schedStrip');
    const txt = $('#schedStripText');
    if (!strip || !state.currentRoom) return;
    const rc = normCode(state.currentRoom.code);
    const items = (state.scheduledMsgs || []).filter((s) => normCode(s.roomCode) === rc);
    if (items.length > 0) {
      strip.classList.add('show');
      if (txt) txt.textContent = '⏰ ' + items.length + (items.length === 1 ? ' رسالة مجدولة' : ' رسائل مجدولة');
    } else {
      strip.classList.remove('show');
    }
  }

  function openSchedListModal() {
    const r = state.currentRoom;
    const body = $('#schedListBody');
    if (!r || !body) return;
    const rc = normCode(r.code);
    const items = (state.scheduledMsgs || [])
      .filter((s) => normCode(s.roomCode) === rc)
      .sort((a, b) => a.scheduledAt - b.scheduledAt);
    if (!items.length) {
      body.innerHTML = '<div style="text-align:center;color:var(--ink-3);padding:18px;font-size:13px">لا توجد رسائل مجدولة في هذه المحادثة</div>';
    } else {
      body.innerHTML = items.map((s) => (
        '<div class="sched-row">' +
          '<div class="sched-row-top"><span>⏰ ' + new Date(s.scheduledAt).toLocaleString('ar-SA', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</span></div>' +
          '<div class="sched-row-txt">' + esc(s.text || (s.media ? s.media.url : '')) + '</div>' +
          '<div class="sched-row-acts">' +
            '<button type="button" class="btn-soft" style="padding:5px 10px;font-size:12px" data-schnow="' + esc(s.id) + '">إرسال الآن</button>' +
            '<button type="button" class="btn-soft" style="padding:5px 10px;font-size:12px" data-schedit="' + esc(s.id) + '">تعديل</button>' +
            '<button type="button" class="btn-danger" style="padding:5px 10px;font-size:12px" data-schdel="' + esc(s.id) + '">حذف</button>' +
          '</div>' +
        '</div>'
      )).join('');
      body.onclick = (e) => {
        const b1 = e.target.closest('[data-schnow]');
        if (b1) { sendScheduledNow(b1.dataset.schnow); return; }
        const b2 = e.target.closest('[data-schedit]');
        if (b2) { editScheduledMsg(b2.dataset.schedit); return; }
        const b3 = e.target.closest('[data-schdel]');
        if (b3) { deleteScheduledMsg(b3.dataset.schdel); return; }
      };
    }
    openModal('schedListModal');
  }

  function editScheduledMsg(id) {
    closeModal('schedListModal');
    openScheduleModal(id);
  }

  function deleteScheduledMsg(id) {
    const item = (state.scheduledMsgs || []).find((s) => s.id === id);
    state.scheduledMsgs = (state.scheduledMsgs || []).filter((s) => s.id !== id);
    if (item && isSignedInCloud()) {
      state.fbDb.collection('communities').doc(normCode(item.roomCode)).collection('scheduled').doc(id).delete().catch(() => {});
    }
    saveLocal();
    renderSchedStrip();
    openSchedListModal();
    toast('تم حذف الرسالة المجدولة');
  }

  async function sendScheduledNow(id) {
    const item = (state.scheduledMsgs || []).find((s) => s.id === id);
    if (!item) return;
    await fireScheduledItem(item);
    openSchedListModal();
  }

  async function fireScheduledItem(item) {
    const rc = normCode(item.roomCode);
    const msg = {
      id: genId('msg'),
      text: item.text || '',
      senderUid: state.user.uid,
      senderCode: normCode(state.user.code),
      senderName: state.user.name || 'مستخدم',
      senderPhoto: state.user.photo || null,
      scheduledFrom: item.id,
      createdAt: Date.now()
    };
    if (item.media) msg.media = item.media;
    state.scheduledMsgs = (state.scheduledMsgs || []).filter((s) => s.id !== item.id);
    saveLocal();
    renderSchedStrip();
    if (isSignedInCloud()) {
      try {
        await state.fbDb.collection('communities').doc(rc).collection('messages').doc(msg.id).set(msg);
        state.fbDb.collection('communities').doc(rc).collection('scheduled').doc(item.id).delete().catch(() => {});
        if (state.currentRoom && normCode(state.currentRoom.code) === rc) {
          state.roomMessages.set(msg.id, { ...msg, status: 'sent' });
          saveRoomCache(rc);
          renderRoomMessages();
        }
        toast('تم إرسال الرسالة المجدولة');
      } catch (_) {
        state.offlineMsgQueue.push({ roomCode: rc, msg });
        saveLocal();
      }
    } else {
      state.offlineMsgQueue.push({ roomCode: rc, msg });
      saveLocal();
    }
  }

  async function checkScheduledMsgs() {
    if (!state.user.uid || !Array.isArray(state.scheduledMsgs) || !state.scheduledMsgs.length) return;
    const now = Date.now();
    const due = state.scheduledMsgs.filter((s) => s.scheduledAt <= now);
    for (const item of due) {
      await fireScheduledItem(item);
    }
  }



  /* ---------- V2.3: Anchored Popover, Bottom Attach Sheet, Polls & Location ---------- */
  function toggleChatPopover() {
    const bg = $('#chatPopoverBg');
    if (bg) bg.classList.toggle('show');
  }
  function closeChatPopover() {
    const bg = $('#chatPopoverBg');
    if (bg) bg.classList.remove('show');
  }
  function openAttachSheet() {
    const bg = $('#attachSheetBg');
    if (bg) bg.classList.add('show');
  }
  function closeAttachSheet() {
    const bg = $('#attachSheetBg');
    if (bg) bg.classList.remove('show');
  }
  function clearCurrentChat() {
    if (!state.currentRoom) return;
    deleteSingleCommunity(state.currentRoom.code);
  }
  function shareLocationInChat() {
    const r = state.currentRoom;
    if (!r) return;
    if (!navigator.geolocation) { toast('تحديد الموقع غير مدعوم على هذا الجهاز'); return; }
    toast('جاري جلب الموقع...');
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const lat = pos.coords.latitude.toFixed(5);
      const lng = pos.coords.longitude.toFixed(5);
      const url = 'https://maps.google.com/?q=' + lat + ',' + lng;
      await dispatchChatMessage(r, {
        id: genId('loc'),
        text: '📍 موقعي الحالي: ' + url,
        senderUid: state.user.uid,
        senderCode: normCode(state.user.code),
        senderName: state.user.name || 'مستخدم',
        senderPhoto: state.user.photo || null,
        createdAt: Date.now()
      });
    }, () => toast('تعذر الوصول إلى الموقع الجغرافي'));
  }

  function renderPollBubble(m) {
    if (!m.poll || !m.poll.question || !Array.isArray(m.poll.options)) return '';
    const votes = m.poll.votes && typeof m.poll.votes === 'object' ? m.poll.votes : {};
    const total = Object.keys(votes).length;
    const myVote = votes[state.user.uid];
    const optsHtml = m.poll.options.map((opt, idx) => {
      const cnt = Object.values(votes).filter((v) => Number(v) === idx).length;
      const pct = total > 0 ? Math.round((cnt / total) * 100) : 0;
      const voted = Number(myVote) === idx;
      return '<button type="button" class="poll-opt ' + (voted ? 'voted' : '') + '" data-pmsg="' + esc(m.id) + '" data-pollopt="' + idx + '">' +
        '<div class="poll-opt-fill" style="width:' + pct + '%"></div>' +
        '<span>' + esc(opt) + '</span><span>' + (total > 0 ? pct + '%' : '') + '</span>' +
      '</button>';
    }).join('');
    return '<div class="msg-poll"><div class="msg-poll-q">📊 ' + esc(m.poll.question) + '</div>' + optsHtml +
      '<div style="font-size:11px;opacity:.75;margin-top:3px">' + total + ' تصويت</div></div>';
  }

  function openPollModal() {
    if ($('#pollQuestion')) $('#pollQuestion').value = '';
    if ($('#pollOpt1')) $('#pollOpt1').value = '';
    if ($('#pollOpt2')) $('#pollOpt2').value = '';
    if ($('#pollOpt3')) $('#pollOpt3').value = '';
    openModal('pollModal');
  }

  async function sendPoll() {
    const r = state.currentRoom;
    if (!r) return;
    const q = ($('#pollQuestion') ? $('#pollQuestion').value : '').trim();
    const opts = [$('#pollOpt1'), $('#pollOpt2'), $('#pollOpt3')]
      .map((el) => (el ? el.value : '').trim())
      .filter(Boolean);
    if (!q || opts.length < 2) { toast('أدخل السؤال وخيارين على الأقل'); return; }
    closeModal('pollModal');
    await dispatchChatMessage(r, {
      id: genId('poll'),
      text: '',
      senderUid: state.user.uid,
      senderCode: normCode(state.user.code),
      senderName: state.user.name || 'مستخدم',
      senderPhoto: state.user.photo || null,
      poll: { question: q, options: opts, votes: {} },
      createdAt: Date.now()
    });
  }

  async function votePoll(msgId, optIdx) {
    const m = state.roomMessages.get(msgId);
    const r = state.currentRoom;
    if (!m || !m.poll || !r) return;
    const votes = { ...(m.poll.votes || {}) };
    votes[state.user.uid] = optIdx;
    m.poll = { ...m.poll, votes };
    renderRoomMessages();
    if (isSignedInCloud()) {
      state.fbDb.collection('communities').doc(normCode(r.code))
        .collection('messages').doc(msgId).update({ poll: m.poll }).catch(() => {});
    }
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

    await dispatchChatMessage(r, msg);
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
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      video: video ? { width: { ideal: w }, height: { ideal: h }, facingMode: 'user' } : false
    });
    stream.getAudioTracks().forEach((t) => { t.enabled = true; });
    return stream;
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
        while (pendingIce.length) { const ice = pendingIce.shift(); try { await pc.addIceCandidate(ice); } catch (_) {} }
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

    const remoteStream = new MediaStream();
    pc.ontrack = (e) => {
      if (e.streams && e.streams[0]) {
        e.streams[0].getTracks().forEach((tr) => {
          if (!remoteStream.getTracks().includes(tr)) remoteStream.addTrack(tr);
        });
      }
      if (e.track && !remoteStream.getTracks().includes(e.track)) {
        remoteStream.addTrack(e.track);
      }
      call.emit('stream', remoteStream);
    };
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
      if (pc.iceConnectionState === 'connected' || pc.iceConnectionState === 'completed') {
        stopRingback();
        if (!state.callStartedAt) {
          state.callStartedAt = Date.now();
          if ($('#callRing')) $('#callRing').classList.remove('ringing');
          startCallTimer();
        }
      } else if (pc.iceConnectionState === 'failed' && !call.closed) {
        stopRingback();
        toast('تعذر عبور الشبكة للصوت — جرّب شبكة Wi-Fi أو خادم TURN خاص');
        call.closed = true;
        call.emit('close');
      } else if (pc.iceConnectionState === 'closed' && !call.closed) {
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
        stopRingback();
        if ($('#callStateBig')) $('#callStateBig').textContent = 'جاري الربط الصوتي...';
        pc.setRemoteDescription(d.answer).then(async () => {
          while (pendingIce.length) { const ice = pendingIce.shift(); try { await pc.addIceCandidate(ice); } catch (_) {} }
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
    startRingback();
    attachLocalVideo(stream);

    call.on('stream', (remote) => attachRemoteMedia(remote));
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

  function unlockCallAudio() {
    try {
      const ra = $('#remoteAudio');
      if (ra) {
        ra.muted = false;
        ra.volume = 1;
        // Brief silent play attempt within the user tap gesture unlocks iOS/Android autoplay
        const p = ra.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (_) {}
  }

  function attachRemoteMedia(remote) {
    const ra = $('#remoteAudio');
    const rv = $('#remoteAudio') || $('#remoteVideo');
    if (ra) {
      ra.srcObject = remote;
      ra.muted = false;
      ra.volume = 1;
      ra.play().catch(() => {
        // Retry once on next user interaction if browser still gated autoplay
        document.addEventListener('pointerdown', () => { ra.play().catch(() => {}); }, { once: true });
      });
    }
    if (rv) {
      rv.srcObject = remote;
      rv.muted = true; // Audio comes cleanly from #remoteAudio with zero echo
      if (remote.getVideoTracks().length) {
        rv.style.display = 'block';
        rv.play().catch(() => {});
        if ($('#callCenter')) $('#callCenter').style.opacity = '0';
      }
    }
    stopRingback();
    if (!state.callStartedAt) {
      state.callStartedAt = Date.now();
      if ($('#callRing')) $('#callRing').classList.remove('ringing');
      startCallTimer();
    }
  }

  async function acceptIncoming() {
    const call = state.pendingCall;
    if (!call) return;
    unlockCallAudio();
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

    call.on('stream', (remote) => attachRemoteMedia(remote));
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


  /* ---------- V2.2: Room Header Routing (DM Contact Sheet vs Community Admin) ---------- */
  function openRoomHeaderInfo() {
    const r = state.currentRoom;
    if (!r) return;
    if (!r.isDM) {
      openComAdmin('info');
      return;
    }
    const dm = getDmDisplay(r);
    const other = (Array.isArray(r.dmPeers) ? r.dmPeers : []).find((p) => p && p.uid !== state.user.uid) || {};
    const av = $('#dmPageAvatar');
    if (av) {
      av.innerHTML = dm.photo ? '<img src="' + esc(dm.photo) + '" alt="">' : esc((dm.name || 'م')[0]);
      av.style.background = dm.photo ? 'transparent' : senderColor(dm.code || r.code);
    }
    if ($('#dmPageName')) $('#dmPageName').textContent = dm.name;
    if ($('#dmPageSub')) $('#dmPageSub').textContent = state.online ? 'محادثة مباشرة خاصة' : 'غير متصل';
    if ($('#dmPageAudioBtn')) $('#dmPageAudioBtn').onclick = () => startCall(dm.name, dm.code, false, other.uid || '', dm.photo || null);
    if ($('#dmPageVideoBtn')) $('#dmPageVideoBtn').onclick = () => startCall(dm.name, dm.code, true, other.uid || '', dm.photo || null);
    const blkBtn = $('#dmPageBlockBtn');
    if (blkBtn) {
      const blocked = isBlocked(dm.code, other.uid);
      blkBtn.innerHTML = '<span>' + (blocked ? 'إلغاء حظر المستخدم' : 'حظر المستخدم') + '</span><span></span>';
      blkBtn.onclick = () => {
        if (blocked) unblockUser(dm.code, other.uid);
        else blockUser(dm.code, dm.name, other.uid);
        openRoomHeaderInfo();
      };
    }
    if ($('#dmPageDelBtn')) $('#dmPageDelBtn').onclick = () => deleteSingleCommunity(r.code);
    go('dm-info');
  }

  /* ---------- V2.2: In-App Frosted Message Notification Banner ---------- */
  let notifRoomCode = '';
  let notifHideTimer = null;
  function showMsgNotif(roomCode, senderName, text, photo) {
    notifRoomCode = normCode(roomCode);
    const ban = $('#msgNotifBanner');
    if (!ban) return;
    const av = $('#msgNotifAvatar');
    if (av) {
      av.innerHTML = photo ? '<img src="' + esc(photo) + '" alt="">' : esc((senderName || 'ر')[0]);
      av.style.background = photo ? 'transparent' : senderColor(senderName || roomCode);
    }
    if ($('#msgNotifTitle')) $('#msgNotifTitle').textContent = senderName || 'رسالة جديدة';
    if ($('#msgNotifText')) $('#msgNotifText').textContent = text || 'رسالة وسائط';
    ban.classList.add('show');
    clearTimeout(notifHideTimer);
    notifHideTimer = setTimeout(() => ban.classList.remove('show'), 4200);
    if (document.visibilityState === 'hidden' && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(senderName || 'MENING', { body: text || 'رسالة جديدة', icon: 'icon-192.png' }); } catch (_) {}
    }
  }
  function openNotifRoom() {
    const ban = $('#msgNotifBanner');
    if (ban) ban.classList.remove('show');
    if (notifRoomCode) openRoom(notifRoomCode);
  }

  /* ---------- V2.2: Realistic Phone Ringback Tone (440Hz + 480Hz) ---------- */
  let ringbackCtx = null;
  let ringbackTimer = null;
  function playSingleRingbackBeep() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ringbackCtx) ringbackCtx = new AC();
      if (ringbackCtx.state === 'suspended') ringbackCtx.resume().catch(() => {});
      const now = ringbackCtx.currentTime;
      const g = ringbackCtx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
      g.gain.setValueAtTime(0.09, now + 1.15);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
      g.connect(ringbackCtx.destination);
      [440, 480].forEach((freq) => {
        const osc = ringbackCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(g);
        osc.start(now);
        osc.stop(now + 1.3);
      });
    } catch (_) {}
  }
  function startRingback() {
    stopRingback();
    playSingleRingbackBeep();
    ringbackTimer = setInterval(playSingleRingbackBeep, 3200);
  }
  function stopRingback() {
    if (ringbackTimer) { clearInterval(ringbackTimer); ringbackTimer = null; }
  }

  function stopRing() {
    stopRingback();
    clearInterval(state.ringTimer);
    state.ringTimer = null;
    try { if (navigator.vibrate) navigator.vibrate(0); } catch (_) {}
  }

  function endCall(byRemote = false, silent = false, statusOverride = null) {
    stopRing();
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
    if (state.comMembersUnsub) { try { state.comMembersUnsub(); } catch (_) {} }
    state.comMembersUnsub = ref.collection('members').onSnapshot((qs) => {
      const cnt = qs.size || 1;
      if ($('#tabVideo')) $('#tabVideo').textContent = 'المكالمة الجماعية (' + cnt + ')';
      const grid = $('#comGrid');
      if (!grid) return;
      qs.docs.forEach((doc) => {
        if (doc.id === state.user.uid) return;
        const m = doc.data() || {};
        if (!grid.querySelector('[data-tile="' + doc.id + '"]')) {
          const tile = document.createElement('div');
          tile.className = 'com-tile';
          tile.dataset.tile = doc.id;
          tile.innerHTML = '<div class="avatar avatar-lg" style="margin:auto">' + esc((m.name || 'ع')[0]) + '</div><div class="tnm">' + esc(m.name || 'عضو') + '</div>';
          grid.appendChild(tile);
        }
      });
    }, () => {});
    toast('انضممت إلى المكالمة الجماعية');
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
    if (state.comMembersUnsub) { try { state.comMembersUnsub(); } catch (_) {} state.comMembersUnsub = null; }
    if ($('#tabVideo')) $('#tabVideo').textContent = 'المكالمة الجماعية';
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

    const cImgInp = $('#chatImgInput');
    if (cImgInp) {
      cImgInp.addEventListener('change', (e) => {
        handleChatImageFile(e.target.files && e.target.files[0]);
        e.target.value = '';
      });
    }
    window.addEventListener('blur', () => triggerPrivacyShield(true));
    window.addEventListener('focus', () => triggerPrivacyShield(false));
    document.addEventListener('visibilitychange', () => {
      triggerPrivacyShield(document.visibilityState !== 'visible');
    });
    window.addEventListener('keydown', (e) => {
      if (!viewerActive) return;
      if (e.key === 'PrintScreen' || (e.metaKey && e.shiftKey && ['3','4','5'].includes(e.key)) || ((e.ctrlKey || e.metaKey) && ['s','S','p','P'].includes(e.key))) {
        e.preventDefault();
        triggerPrivacyShield(true);
        try { navigator.clipboard.writeText(''); } catch (_) {}
        toast('التقاط الشاشة أو الحفظ محمي داخل العارض');
        setTimeout(() => triggerPrivacyShield(false), 1800);
      }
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
      checkScheduledMsgs();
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
        checkScheduledMsgs();
      }
    });
    // Ask notification permission once on first user click (graceful, non-blocking)
    document.addEventListener('click', () => requestNotifPermission(), { once: true });

    window.addEventListener('pagehide', () => cleanupPresence());

    // Check scheduled messages every 15 seconds while app is open
    setInterval(() => { if (navigator.onLine) checkScheduledMsgs(); }, 15000);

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
    openComAdmin, closeComAdmin, openRoomHeaderInfo, openNotifRoom, switchAdminTab, scrollToPinned, cancelReply, closeMsgCtx,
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
    closeCtx, closeIosPicker, showVersionInfo, toggleMsgReaction,
    pickChatImage, switchMediaTab, previewSmartUrl, saveImgbbKey, toggleViewOnce, sendChatImage, closeImgViewer, downloadViewerImage,
    setChatFilter, openNewDmModal, startDmByCode, startDmWithContact,
    openWallpaperModal, applyWallpaper,
    startVoiceRec, togglePauseVoiceRec, cancelVoiceRec, sendVoiceRec, onSendBtnClick,
    toggleChatPopover, closeChatPopover, openAttachSheet, closeAttachSheet, clearCurrentChat, shareLocationInChat, openPollModal, sendPoll, openScheduleModal, setSchedPreset, saveScheduledMsg, openSchedListModal, editScheduledMsg, deleteScheduledMsg, sendScheduledNow,
    openBlockedModal, blockUser, unblockUser, _isBlocked: isBlocked, _resetAccountState: resetAccountState,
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

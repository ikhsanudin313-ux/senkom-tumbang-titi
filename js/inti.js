/* Inti: utilitas, ikon, API, cache data, sesi, router, kerangka tampilan. */
'use strict';
var CFG = window.APP_CONFIG || {};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function h(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tgl(s) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/); return m ? +m[3] + ' ' + BULAN[m[2] - 1] + ' ' + m[1] + (m[4] ? ', ' + m[4] : '') : h(s); }
function hariIni() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
function inisial(n) { return h(String(n || '?').split(/\s+/).slice(0, 2).map(function (x) { return x.charAt(0); }).join('').toUpperCase()); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function simpanan(jenis) { return { get: function (k) { try { return window[jenis].getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { window[jenis].setItem(k, v); } catch (e) { } }, del: function (k) { try { window[jenis].removeItem(k); } catch (e) { } } }; }
var LS = simpanan('localStorage'), SS = simpanan('sessionStorage');

var IKON = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z', users: 'M16 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M9.500 10a3.500 3.500 0 100-7 3.500 3.500 0 000 7M21 20v-2a4 4 0 00-3-3.900M16 3.200a3.500 3.500 0 010 6.600',
  cal: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4', img: 'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M15.500 9a1 1 0 100-2 1 1 0 000 2', mega: 'M4 10v4h3l10 5V5L7 10zM8 14l1 6h3M20 9v6', mic: 'M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3M5 11a7 7 0 0014 0M12 18v3',
  chat: 'M4 5h16v11H9l-5 4V5z', back: 'M15 5l-7 7 7 7', card: 'M3 6h18v12H3zM3 10h18M7 15h4', gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12l2-1-2-4-2 1-2-1-1-2h-4l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z', book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13', play: 'M8 5l11 7-11 7z', kirim: 'M4 12l16-8-6 16-3-7-7-1z',
  chart: 'M4 20V4M4 20h16M8 17v-6M12 17V7M16 17v-4', key: 'M8 19a4 4 0 100-8 4 4 0 000 8M11 12l9-9M16 7l3 3M14 9l2 2', out: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9', bell: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',
  plus: 'M12 5v14M5 12h14', edit: 'M4 20h4L20 8l-4-4L4 16zM14 6l4 4', off: 'M12 21a9 9 0 100-18 9 9 0 000 18M5.600 5.600l12.800 12.800', on: 'M5 12l5 5 9-10', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', search: 'M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5', more: 'M5 12h.01M12 12h.01M19 12h.01', x: 'M6 6l12 12M18 6L6 18', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6', stop: 'M7 7h10v10H7z', up: 'M12 16V5M7 9l5-5 5 5M5 20h14', file: 'M6 3h8l4 4v14H6zM14 3v4h4'
};
function ik(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + IKON[n] + '"/></svg>'; }

/* ---------- toast & bilah muat ---------- */
function toast(pesan, err) { var d = document.createElement('div'); d.textContent = pesan; if (err) d.className = 'err'; $('#toast').appendChild(d); setTimeout(function () { d.remove(); }, err ? 5000 : 2600); }
function galatUmum(e) { if (e && e.code !== 'AUTH') toast((e && e.message) || 'Terjadi kesalahan.', true); }
var Muat = { n: 0, mulai: function () { if (!this.n++) $('#bar').className = 'on'; }, selesai: function () { if (--this.n <= 0) { this.n = 0; $('#bar').className = ''; } } };

/* ---------- API ---------- */
var LOGO = {
  bawaan: './logo.png',
  baca: function () { try { return JSON.parse(localStorage.getItem('senkom_logo') || 'null'); } catch (e) { return null; } },
  src: function () { var l = this.baca(); return l && l.url ? l.url : this.bawaan; },
  pasang: function () { var s = this.src(); $$('img[data-logo]').forEach(function (i) { if (i.getAttribute('src') !== s) i.src = s; }); },
  sinkron: function (v) { var l = this.baca(); if (!v) { if (l) { try { localStorage.removeItem('senkom_logo'); } catch (e) { } this.pasang(); } return; } if (!l || l.v !== v) this.muat(); },
  muat: function () {
    var l = this.baca();
    return API.panggil('app.logo', { v: l ? l.v : '' }, { diam: true }).then(function (r) {
      if (r.sama) return;
      try { if (!r.v) localStorage.removeItem('senkom_logo'); else localStorage.setItem('senkom_logo', JSON.stringify({ v: r.v, url: 'data:' + r.mime + ';base64,' + r.b64 })); } catch (e) { }
      LOGO.pasang();
    }).catch(function () { });
  }
};
var INFO = {
  awal: { nama1: 'SENKOM RAYON', nama2: 'TUMBANG TITI', kartu_org: 'SENTRA KOMUNIKASI MITRA POLRI', kartu_kode: 'D', kartu_kota: 'Jakarta', kartu_ttd_jabatan: 'KETUA DEWAN PEMBINA,', kartu_ttd_nama: '', kartu_tahun: '3', teks_berjalan: '' },
  baca: function () { var o = {}, k; for (k in this.awal) o[k] = this.awal[k]; try { var t = JSON.parse(localStorage.getItem('senkom_info') || '{}'); for (k in t) if (t[k] !== '') o[k] = t[k]; } catch (e) { } return o; },
  s: function (k) { return this.baca()[k]; },
  nama: function () { var b = this.baca(); return b.nama1 + ' ' + b.nama2; },
  wilayah: function () { var b = this.baca(), w = String(b.nama1).replace(/^SENKOM\s*/i, '').replace(/^REG\.?$/i, 'RAYON'); return (w + ' ' + b.nama2).trim(); },
  judul: function () { return this.nama().toLowerCase().replace(/(^|[\s.])([a-z])/g, function (m, a, c) { return a + c.toUpperCase(); }); },
  simpan: function (s) { try { localStorage.setItem('senkom_info', JSON.stringify(s)); } catch (e) { } this.pasang(); },
  pasang: function () {
    var b = this.baca();
    $$('[data-n1]').forEach(function (e) { e.textContent = b.nama1; });
    $$('[data-n2]').forEach(function (e) { e.textContent = b.nama2; });
    $$('[data-nama]').forEach(function (e) { e.textContent = b.nama1 + ' ' + b.nama2; });
    if (!Sesi.me) document.title = b.nama1 + ' ' + b.nama2;
  },
  muat: function () {
    return API.panggil('app.info', {}, { diam: true }).then(function (r) {
      INFO.simpan(r.s);
      try { localStorage.setItem('senkom_aset', JSON.stringify({ lambang: r.lambang || '', ttd: r.ttd || '' })); } catch (e) { }
      LOGO.sinkron(r.logo || '');
    }).catch(function () { });
  }
};
var BACA = {};
'batch auth.boot dash.data pengurus.list anggota.list kegiatan.list kegiatan.detail info.list suara.list laporan.data lapbul.data akun.list app.logo app.info publik.beranda publik.thumbs publik.foto aset.ambil materi.list chat.ringkas chat.list berkas.ambil berkas.thumbs'.split(' ').forEach(function (a) { BACA[a] = 1; });
function Galat(code, message) { var e = new Error(message || 'Terjadi kesalahan.'); e.code = code || 'SERVER'; return e; }
var API = {
  token: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var body = {}; Object.keys(payload || {}).forEach(function (k) { body[k] = payload[k]; });
    if (o.sesudah && o.sesudah.length) body._sesudah = o.sesudah;
    var token = this.token;
    if (!o.diam) Muat.mulai();
    return this._kirim({ action: action, token: token, payload: body }, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru && API.token === token) Sesi.simpanToken(res.tokenBaru);
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH' && API.token === token) Sesi.berakhir(er.message);
        throw Galat(er.code, er.message);
      }
      if (!BACA[action] && !o.senyap) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (e) { if (!o.diam) Muat.selesai(); throw e; });
  },
  _kirim: function (req, coba) {
    var ulang = BACA[req.action], ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, 90000);
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (res) {
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(800 * (coba + 1)).then(function () { return API._kirim(req, coba + 1); });
        return res;
      }, function () {
        clearTimeout(batas);
        if (ulang && coba < 2) return jeda(700 * (coba + 1)).then(function () { return API._kirim(req, coba + 1); });
        throw Galat('JARINGAN', ulang ? 'Tidak dapat terhubung ke server. Periksa internet Anda.' : 'Koneksi terputus. Periksa dulu apakah data sudah tersimpan sebelum mengulang.');
      });
  }
};

/* ---------- lapisan data: SWR + dedupe + batch + prefetch ---------- */
function hashData(d) { var s = JSON.stringify(d), x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
var Data = {
  c: {}, inflight: {}, epoch: 0, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    var k = this.kunci(a, p), e = this.c[k];
    if (e && !e.wajib && !(o && o.paksa)) { if (e.basi || Date.now() - e.t > this.SEGAR) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var ep = this.epoch, ada = this.inflight[k];
    if (ada && ada.ep === ep) return ada.pr;
    var pr = this._antre(a, p, latar).then(function (d) {
      if (ep !== Data.epoch) return latar ? d : Data.ambil(a, p);
      delete Data.inflight[k];
      var lama = Data.c[k], x = hashData(d);
      Data.c[k] = { d: d, t: Date.now(), h: x };
      Data.simpanSesi();
      if (latar && lama && lama.h !== x && Router.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete Data.inflight[k]; if (latar) return Data.c[k] ? Data.c[k].d : Promise.reject(er); throw er; });
    this.inflight[k] = { ep: ep, pr: pr };
    if (latar) pr.catch(function () { });
    return pr;
  },
  _antre: function (a, p, diam) {
    return new Promise(function (ok, gagal) {
      if (!Data.antre) { Data.antre = []; setTimeout(function () { Data._kirim(); }, 0); }
      Data.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirim: function () {
    var q = this.antre; this.antre = null;
    var kirim = function (paket) {
      var diam = paket.every(function (j) { return j.diam; });
      if (paket.length === 1) return API.panggil(paket[0].a, paket[0].p, { diam: diam }).then(paket[0].ok, paket[0].gagal);
      API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p || {} }; }) }, { diam: diam }).then(function (hasil) {
        paket.forEach(function (j, i) {
          var r = hasil[i] || {};
          if (r.tokenBaru) Sesi.simpanToken(r.tokenBaru);
          if (r.ok) return j.ok(r.data);
          var er = r.error || {}; if (er.code === 'AUTH') Sesi.berakhir(er.message);
          j.gagal(Galat(er.code, er.message));
        });
      }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
    };
    while (q && q.length) kirim(q.splice(0, 10));
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; this.inflight = {};
    Object.keys(this.c).forEach(function (k) { Data.c[k].wajib = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) Data.c[Data.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
    this.simpanSesi();
  },
  prefetch: function (daftar, segera) {
    var f = function () { if (!Sesi.me) return; daftar.forEach(function (x) { var k = Data.kunci(x[0], x[1]); if (!Data.c[k]) Data._jaringan(x[0], x[1], k, true); }); };
    if (segera) f(); else setTimeout(f, 250);
  },
  simpanSesi: debounce(function () {
    if (!Sesi.me) return;
    var o = {}; Object.keys(Data.c).filter(function (k) { return !Data.c[k].wajib; }).slice(-30).forEach(function (k) { o[k] = Data.c[k]; });
    SS.set('swr_' + Sesi.me.id, JSON.stringify(o));
  }, 500),
  pulihkan: function () { try { var o = JSON.parse(SS.get('swr_' + Sesi.me.id) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } },
  hapus: function () { this.c = {}; this.inflight = {}; this.epoch++; }
};
function Q(a, p, o) { return Data.ambil(a, p || {}, o); }
/* TULIS: data halaman aktif diambil ulang dalam panggilan yang sama (_sesudah). */
function T(a, p, o) {
  o = o || {}; var hal = HAL[Router.nama];
  o.sesudah = o.sesudah || (hal && hal.muat ? hal.muat(Router.q) : []);
  return API.panggil(a, p, o);
}

/* ---------- sesi ---------- */
var Sesi = {
  me: null, boot: null,
  toko: function () { return LS.get('token') ? LS : SS; },
  simpanToken: function (t) { API.token = t; this.toko().set('token', t); },
  terapkanBoot: function (b) { this.boot = b; this.me = b.me; this.toko().set('boot', JSON.stringify(b)); },
  muatBoot: function () { return API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); return b; }); },
  hapus: function () {
    if (this.me) SS.del('swr_' + this.me.id);
    [LS, SS].forEach(function (s) { s.del('token'); s.del('boot'); });
    API.token = ''; this.me = null; this.boot = null; Data.hapus(); Router.reset();
  },
  berakhir: function (pesan) { if (!this.me && !API.token) return; this.hapus(); tutupLapis(); tampilMasuk(pesan); },
  pengurus: function () { return this.me && this.me.peran !== 'Anggota'; },
  admin: function () { return !!this.me && (this.me.peran === 'Admin' || this.me.peran === 'Ketua'); },
  pengatur: function () { return !!this.me && ['Admin', 'Ketua', 'Sekretaris'].indexOf(this.me.peran) >= 0; }
};

/* ---------- lapisan (modal / laci) ---------- */
var lapisBersih = null;
function tutupLapis() { if (lapisBersih) { lapisBersih(); lapisBersih = null; } $('#lapis').innerHTML = ''; }
function lapis(judul, isi, laci) {
  tutupLapis();
  $('#lapis').innerHTML = '<div class="tirai' + (laci ? ' laci' : '') + '"><div class="modal" role="dialog" aria-modal="true" aria-label="' + h(judul) + '"><div class="row between"><h3>' + h(judul) + '</h3><button type="button" class="ikon" data-tutup aria-label="Tutup">' + ik('x') + '</button></div>' + isi + '</div></div>';
  var el = $('#lapis .modal'), tirai = $('#lapis .tirai');
  tirai.addEventListener('click', function (e) { if ((e.target === tirai && !$('form', el)) || e.target.closest('[data-tutup]') || e.target.closest('a[href]')) tutupLapis(); });
  return el;
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tutupLapis(); });

/* ---------- formulir ---------- */
function kolom(f, v) {
  var n = f[0], tipe = f[2] || 'text', wajib = f[4] ? ' required' : '', val = v === undefined || v === null ? '' : v, isi;
  if (tipe === 'select') isi = '<select class="in" name="' + n + '"' + wajib + '>' + f[3].map(function (o) { var x = Array.isArray(o) ? o : [o, o]; return '<option value="' + h(x[0]) + '"' + (String(x[0]) === String(val) ? ' selected' : '') + '>' + h(x[1]) + '</option>'; }).join('') + '</select>';
  else if (tipe === 'textarea') isi = '<textarea class="in" name="' + n + '" maxlength="3000"' + wajib + '>' + h(val) + '</textarea>';
  else isi = '<input class="in" name="' + n + '" type="' + tipe + '" value="' + h(val) + '"' + (f[3] ? ' list="dl-' + n + '"' : '') + wajib + '>' + (f[3] ? '<datalist id="dl-' + n + '">' + f[3].map(function (o) { return '<option value="' + h(o) + '">'; }).join('') + '</datalist>' : '');
  return '<label class="f">' + h(f[1]) + (f[4] ? ' *' : '') + isi + '</label>';
}
function formHtml(daftar, data, tombol, tambahan) {
  return '<form class="stack">' + daftar.map(function (f) { return kolom(f, (data || {})[f[0]]); }).join('') + (tambahan || '') + '<div class="galat" role="alert"></div><button class="btn utama blok" type="submit">' + h(tombol) + '</button></form>';
}
function nilai(form) { var o = {}; $$('[name]', form).forEach(function (e) { if (e.type === 'file') return; o[e.name] = e.type === 'checkbox' ? e.checked : e.value; }); return o; }
/* Cegah kirim ganda; tampilkan galat di dalam formulir. */
function kirimForm(form, fn) {
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('[type=submit]', form), g = $('.galat', form); if (b.disabled) return;
    var teks = b.innerHTML; b.disabled = true; b.textContent = 'Memproses…'; g.textContent = '';
    Promise.resolve().then(function () { return fn(nilai(form), form); }).catch(function (er) { g.textContent = er.message; }).then(function () { b.disabled = false; b.innerHTML = teks; });
  });
}

/* ---------- router ---------- */
var HAL = {};
var MENU = [['dashboard', 'Dashboard', 'home'], ['pengurus', 'Kepengurusan', 'shield'], ['anggota', 'Anggota', 'users'], ['kegiatan', 'Kegiatan', 'cal'], ['dokumentasi', 'Dokumentasi', 'img'], ['materi', 'Materi Pelatihan', 'book'], ['informasi', 'Informasi', 'mega'], ['komunikasi', 'Komunikasi', 'chat'], ['suara', 'Pesan Suara', 'mic'], ['laporan', 'Laporan Kegiatan', 'chart'], ['bulanan', 'Laporan Bulanan', 'file'], ['akun', 'Manajemen Akun', 'key'], ['pengaturan', 'Pengaturan', 'gear']];
function menuSaya() { return MENU.filter(function (m) { return m[0] === 'akun' ? Sesi.admin() : m[0] === 'pengaturan' ? Sesi.pengatur() : true; }); }
var Router = {
  nama: '', q: {}, seq: 0, dipakai: {}, ingat: {},
  reset: function () { this.nama = ''; this.ingat = {}; this.seq++; },
  urai: function () { var x = location.hash.replace(/^#\//, '').split('?'), q = {}; (x[1] || '').split('&').forEach(function (p) { var k = p.split('='); if (k[0]) q[k[0]] = decodeURIComponent(k[1] || ''); }); var n = HAL[x[0]] ? x[0] : 'dashboard'; if ((n === 'akun' && !Sesi.admin()) || (n === 'pengaturan' && !Sesi.pengatur())) n = 'dashboard'; return { n: n, q: q }; },
  tampilkan: function () {
    if (!Sesi.me) return;
    if (Sesi.me.wajibGanti) return tampilGanti();
    if (!$('#isi')) gambarKerangka();
    var r = this.urai();
    tutupLapis(); this.nama = r.n; this.q = r.q;
    tandaiMenu(); this.render(false); window.scrollTo(0, 0);
  },
  render: function (diam) {
    var seq = ++this.seq, hal = HAL[this.nama], q = this.q, isi = $('#isi'), selesai = false;
    var daftar = hal.muat ? hal.muat(q) : [];
    this.dipakai = {}; daftar.forEach(function (x) { Router.dipakai[Data.kunci(x[0], x[1])] = 1; });
    var tunda = diam ? 0 : setTimeout(function () { if (!selesai && seq === Router.seq) isi.innerHTML = '<div class="stack"><div class="sk"></div><div class="sk" style="height:220px"></div></div>'; }, 90);
    Promise.all(daftar.map(function (x) { return Q(x[0], x[1]); })).then(function (d) {
      selesai = true; clearTimeout(tunda);
      if (seq !== Router.seq) return;
      var el = document.createElement('div'); el.className = 'stack';
      hal.gambar(el, d, q);
      var y = window.scrollY; isi.replaceChildren(el); if (diam) window.scrollTo(0, y);
      if (hal.setelah) hal.setelah(el, d, q);
    }).catch(function (er) {
      selesai = true; clearTimeout(tunda);
      if (seq !== Router.seq || er.code === 'AUTH') return;
      isi.innerHTML = '<div class="card kosong"><p>' + h(er.message) + '</p><p><button class="btn" id="coba">Coba lagi</button></p></div>';
      $('#coba').onclick = function () { Router.render(false); };
    });
  },
  /* Jangan timpa halaman saat pengguna sedang mengisi sesuatu. */
  segarkanDiam: debounce(function () {
    if (!Sesi.me || !$('#isi')) return;
    var a = document.activeElement;
    if ($('#lapis').firstChild || (a && a.closest && a.closest('#isi form, #isi input, #isi textarea')) || $$('#isi form').some(function (f) { return f.dataset.kotor; }) || $$('#isi audio').some(function (x) { return !x.paused; })) return;
    Router.render(true);
  }, 120)
};
document.addEventListener('input', function (e) { var f = e.target.closest && e.target.closest('#isi form'); if (f) f.dataset.kotor = '1'; });

/* ---------- kerangka ---------- */
function tautMenu(m) { return '<a href="#/' + m[0] + '" data-menu="' + m[0] + '">' + ik(m[2]) + '<span>' + m[1] + '</span></a>'; }
function gambarKerangka() {
  var me = Sesi.me;
  $('#app').innerHTML = '<aside class="side"><div class="brand"><img data-logo src="' + LOGO.src() + '" alt=""><div><b data-n1>' + h(INFO.s('nama1')) + '</b><b data-n2>' + h(INFO.s('nama2')) + '</b></div></div><nav aria-label="Menu utama">' + menuSaya().map(tautMenu).join('') + '</nav><button class="keluar" data-keluar>' + ik('out') + 'Keluar</button></aside>' +
    '<div class="main"><header class="top"><h2 id="judul"></h2>' +
    '<form class="cari" id="cari" role="search">' + ik('search') + '<input name="q" placeholder="Cari anggota…" aria-label="Cari anggota"></form>' +
    '<a class="ikon" href="#/suara" aria-label="Pesan suara belum didengar">' + ik('bell') + '<span class="badge" id="lonceng" hidden></span></a>' +
    '<button class="aku" id="aku" title="Akun saya"><span class="av">' + inisial(me.nama) + '</span><span class="nm"><b>' + h(me.nama) + '</b><small>' + h(me.peran) + '</small></span></button></header><main id="isi"></main></div>' +
    '<nav class="nav-bawah" aria-label="Menu bawah">' + [MENU[0], MENU[2], MENU[3]].map(tautMenu).join('') + '<button id="lainnya" data-menu="lainnya">' + ik('more') + '<span>Lainnya</span></button></nav>';
  $('#cari').onsubmit = function (e) { e.preventDefault(); location.hash = '#/anggota?q=' + encodeURIComponent(this.q.value); };
  $('#aku').onclick = menuAkun;
  $('[data-keluar]').onclick = keluar;
  $('#lainnya').onclick = function () {
    var el = lapis('Menu', '<div class="lembar">' + menuSaya().filter(function (m) { return ['dashboard', 'anggota', 'kegiatan'].indexOf(m[0]) < 0; }).map(tautMenu).join('') + '<button data-keluar>' + ik('out') + '<span>Keluar</span></button></div>');
    $('[data-keluar]', el).onclick = keluar;
  };
  lencana();
}
function tandaiMenu() {
  var n = Router.nama;
  $$('[data-menu]').forEach(function (a) { var m = a.getAttribute('data-menu'); a.classList.toggle('on', m === n || (m === 'lainnya' && ['dashboard', 'anggota', 'kegiatan'].indexOf(n) < 0)); });
  var m = MENU.filter(function (x) { return x[0] === n; })[0]; $('#judul').textContent = m[1];
  document.title = m[1] + ' · ' + INFO.nama();
}
function lencana() { var e = $('#lonceng'), n = Sesi.boot && Sesi.boot.belumDibaca; if (e) { e.hidden = !n; e.textContent = n || ''; } }
function keluar() { tutupLapis(); Sesi.hapus(); location.hash = ''; tampilBeranda(); }
function menuAkun() {
  var el = lapis('Akun saya', '<p><b>' + h(Sesi.me.nama) + '</b><br><span class="muted">' + h(Sesi.me.username) + ' · ' + h(Sesi.me.peran) + '</span></p><button class="btn" id="gs">' + ik('key') + 'Ganti kata sandi</button><button class="btn bahaya" id="kl">' + ik('out') + 'Keluar</button>');
  $('#gs', el).onclick = function () { formGanti(lapis('Ganti kata sandi', isiGanti())); };
  $('#kl', el).onclick = keluar;
}
function isiGanti() { return formHtml([['lama', 'Kata sandi saat ini', 'password', 0, 1], ['baru', 'Kata sandi baru (min. 8, huruf & angka)', 'password', 0, 1], ['ulang', 'Ulangi kata sandi baru', 'password', 0, 1]], {}, 'Simpan kata sandi'); }
function formGanti(el, lanjut) {
  kirimForm($('form', el), function (v) {
    if (v.baru !== v.ulang) throw new Error('Ulangan kata sandi tidak sama.');
    return API.panggil('auth.ganti', v, { senyap: true }).then(function (r) {
      Sesi.simpanToken(r.token); Sesi.boot.me = r.me; Sesi.terapkanBoot(Sesi.boot);
      tutupLapis(); toast('Kata sandi diganti'); if (lanjut) lanjut();
    });
  });
}

/* ---------- masuk ---------- */
var tundaPasang = null;
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tundaPasang = e; });
function jalanMandiri() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function siapPasang() {
  var b = $('#pasangHP'); if (!b) return;
  b.onclick = function () {
    if (tundaPasang) { tundaPasang.prompt(); tundaPasang.userChoice.then(function () { tundaPasang = null; }); return; }
    var c = $('.cara', b.parentNode), ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
    c.innerHTML = ios ? '<b>iPhone (Safari):</b> ketuk tombol <b>Bagikan</b> → <b>Tambahkan ke Layar Utama</b> → <b>Tambah</b>.' : '<b>Android (Chrome):</b> ketuk menu <b>⋮</b> di kanan atas → <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.<br><b>iPhone:</b> buka lewat Safari → <b>Bagikan</b> → <b>Tambahkan ke Layar Utama</b>.';
    c.hidden = false;
  };
}
function halamanMasuk(isi) { $('#app').innerHTML = '<div class="masuk">' + isi + '</div>'; }
function tampilMasuk(pesan) {
  halamanMasuk('<form class="card" novalidate><img data-logo src="' + LOGO.src() + '" alt="Lambang"><div class="tengah"><h1>Masuk</h1><p class="muted"><span data-nama>' + h(INFO.nama()) + '</span><br>Portal Internal Senkom Mitra Polri</p></div>' +
    '<label class="f">Username<input class="in" name="username" autocomplete="username" autocapitalize="none" required></label>' +
    '<label class="f">Kata sandi<span class="sandi"><input class="in" name="sandi" type="password" autocomplete="current-password" required><button type="button" class="ikon" aria-label="Tampilkan kata sandi">' + ik('eye') + '</button></span></label>' +
    '<label class="row"><input type="checkbox" name="ingat"> Tetap masuk di perangkat ini</label><div class="galat" role="alert"></div><button class="btn utama" type="submit">Masuk</button><p class="muted small tengah">Khusus personel berwenang. Aktivitas masuk dicatat.</p><p class="tengah small"><button type="button" class="tautan" id="kBeranda">← Beranda</button> · <button type="button" class="tautan" id="kDaftar">Daftar akun baru</button></p></form>' +
    (jalanMandiri() ? '' : '<div class="pasang card"><b>Pasang aplikasi di HP</b><p class="muted small">Buka lebih cepat dari layar utama, tanpa Play Store.</p><button type="button" class="btn" id="pasangHP">' + ik('down') + ' Pasang aplikasi ke HP</button><div class="cara small muted" hidden></div></div>'));
  siapPasang();
  $('#kBeranda').onclick = tampilBeranda; $('#kDaftar').onclick = formDaftar;
  var f = $('form'); if (pesan) $('.galat', f).textContent = pesan;
  $('.sandi button', f).onclick = function () { var i = f.sandi; i.type = i.type === 'password' ? 'text' : 'password'; };
  if (!CFG.GAS_URL || /GANTI/.test(CFG.GAS_URL)) $('.galat', f).textContent = 'Konfigurasi belum lengkap: isi URL /exec di js/config.js.';
  kirimForm(f, function (v) {
    if (!v.username || !v.sandi) throw new Error('Isi username dan kata sandi.');
    Data.hapus(); API.token = '';
    var tujuan = Router.urai().n === 'akun' ? 'dashboard' : Router.urai().n;
    var minta = [['auth.boot', {}]].concat(HAL[tujuan].muat ? HAL[tujuan].muat({}) : []);
    return API.panggil('auth.login', { username: v.username, sandi: v.sandi }, { lengkap: true, senyap: true, sesudah: minta }).then(function (res) {
      [LS, SS].forEach(function (s) { s.del('token'); s.del('boot'); });
      (v.ingat ? LS : SS).set('token', res.data.token); API.token = res.data.token;
      var s = res.sesudah || [];
      if (!s[0] || !s[0].ok) return Sesi.muatBoot().then(mulaiAplikasi);
      Sesi.terapkanBoot(s[0].data);
      s.forEach(function (r, i) { if (r.ok) Data.c[Data.kunci(minta[i][0], minta[i][1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
      mulaiAplikasi();
    });
  });
}
function tampilGanti() {
  halamanMasuk('<div class="card stack" style="width:min(420px,100%)"><h2>Ganti kata sandi awal</h2><p class="muted">Demi keamanan, buat kata sandi Anda sendiri sebelum melanjutkan.</p>' + isiGanti() + '<button class="btn" id="kl">Keluar</button></div>');
  $('#kl').onclick = keluar;
  formGanti($('.masuk'), function () { Sesi.muatBoot().then(mulaiAplikasi, galatUmum); });
}
function mulaiAplikasi() {
  $('#app').innerHTML = '';
  Router.tampilkan();
  if (Sesi.me.wajibGanti) return;
  /* ambil lebih dulu menu yang hampir pasti dibuka */
  var antre = [];
  menuSaya().forEach(function (m) { var p = HAL[m[0]]; if (p.muat) antre = antre.concat(p.muat({})); });
  Data.prefetch(antre.slice(0, 10));
}

/* niat: kursor/jari mendekati menu → ambil datanya */
['pointerover', 'touchstart', 'focusin'].forEach(function (ev) {
  document.addEventListener(ev, function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.me) return;
    var p = HAL[a.getAttribute('href').slice(2).split('?')[0]];
    if (p && p.muat) Data.prefetch(p.muat({}), true);
  }, { passive: true });
});

/* polling ringan hanya saat tab terlihat */
function cekPesan() {
  if (document.hidden || !Sesi.me || Sesi.me.wajibGanti) return;
  Q('suara.list', {}, { paksa: false }).then(function (d) {
    if (!Sesi.boot) return;
    Sesi.boot.belumDibaca = d.filter(function (m) { return m.baru; }).length; lencana();
  }).catch(function () { });
}

window.addEventListener('hashchange', function () { if (Sesi.me) Router.tampilkan(); });
window.addEventListener('DOMContentLoaded', function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(function () { });
  if (CFG.GAS_URL && !/GANTI/.test(CFG.GAS_URL)) fetch(CFG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(function () { });
  setInterval(cekPesan, 60000);
  INFO.muat();
  var token = LS.get('token') || SS.get('token'), boot = null;
  try { boot = JSON.parse(LS.get('boot') || SS.get('boot') || 'null'); } catch (e) { }
  if (!token) return tampilBeranda();
  API.token = token;
  if (!boot) return Sesi.muatBoot().then(mulaiAplikasi, function (e) { if (e.code !== 'AUTH') tampilMasuk(e.message); });
  Sesi.terapkanBoot(boot); Data.pulihkan(); mulaiAplikasi();   // F5: tampil tanpa menunggu server
  API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
    var beda = hashData(b.me) !== hashData(boot.me);
    Sesi.terapkanBoot(b); if (beda) { $('#app').innerHTML = ''; Router.tampilkan(); } else lencana();
  }).catch(function () { });
});

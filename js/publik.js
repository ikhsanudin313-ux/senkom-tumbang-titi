/* Beranda publik: kegiatan & dokumentasi tanpa login, tombol Masuk / Daftar di kanan atas. */
'use strict';
var PUB = {
  d: null, th: {}, besar: {}, sorot: [], i: 0, f: 0, timer: null, jeda: false,
  baca: function () { try { return JSON.parse(LS.get('senkom_pub') || 'null'); } catch (e) { return null; } },
  panggil: function (a, p) { return API.panggil(a, p, { diam: true }); },
  thumbs: function (ids, selesai) {
    var perlu = ids.filter(function (id, n) { return !PUB.th[id] && ids.indexOf(id) === n; });
    if (!perlu.length) return selesai && selesai();
    var paket = [], i = 0; while (i < perlu.length) paket.push(perlu.slice(i, i += 8));
    var sisa = paket.length;
    paket.forEach(function (ids8) {
      PUB.panggil('publik.thumbs', { ids: ids8 }).then(function (r) { Object.keys(r).forEach(function (id) { PUB.th[id] = 'data:image/jpeg;base64,' + r[id]; }); }, function () { }).then(function () { if (!--sisa && selesai) selesai(); });
    });
  },
  src: function (id) { return PUB.th[id] || ''; },
  gbr: function (f, kls) { return PUB.src(f.id) ? '<img class="' + (kls || '') + '" alt="" src="' + PUB.src(f.id) + '">' : '<span class="muted">' + ik('img') + '</span>'; },
  besarSrc: function (id) {
    if (PUB.besar[id]) return Promise.resolve(PUB.besar[id]);
    return PUB.panggil('publik.foto', { id: id }).then(function (r) { return (PUB.besar[id] = 'data:' + r.mime + ';base64,' + r.b64); });
  }
};

function judulPub() {
  var n = INFO.nama(); if (!/mitra\s+polri/i.test(n)) n = n.replace(/^senkom\s*/i, 'SENKOM Mitra Polri ');
  return n.split(/\s+/).map(function (w, i) { return i === 0 && /^senkom$/i.test(w) ? 'SENKOM' : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); }).join(' ');
}
function tampilBeranda() {
  clearInterval(PUB.timer);
  $('#app').innerHTML = '<div class="pub"><header class="pub-top"><div class="pub-brand"><img data-logo src="' + LOGO.src() + '" alt="Lambang"><div><b data-n1>' + h(INFO.s('nama1')) + '</b><b data-n2>' + h(INFO.s('nama2')) + '</b></div></div>' +
    '<div class="pub-act"><button class="btn kecil" id="pMasuk">Masuk</button><button class="btn kecil emas" id="pDaftar">Daftar</button></div></header>' +
    '<main class="pub-isi"><section class="pub-hero"><span class="pub-live"><i></i>Dokumentasi kegiatan</span><h1>Kegiatan &amp; Dokumentasi</h1><p>' + h(judulPub()) + '</p><div class="pub-angka" id="pAngka"></div></section>' +
    '<div id="pTicker"></div><div id="pIsi"><div class="sk" style="height:320px"></div></div></main>' +
    '<footer class="pub-kaki">© ' + new Date().getFullYear() + ' <span data-nama>' + h(INFO.nama()) + '</span> · Senkom Mitra Polri<br><span class="muted small">Ingin ikut bergabung? <button class="tautan" id="pDaftar2">Daftar akun</button> — pendaftaran disetujui admin.</span></footer></div>';
  $('#pMasuk').onclick = function () { tampilMasuk(); };
  $('#pDaftar').onclick = $('#pDaftar2').onclick = formDaftar;
  if (!CFG.GAS_URL || /GANTI/.test(CFG.GAS_URL)) { $('#pIsi').innerHTML = kosong('Konfigurasi belum lengkap: isi URL /exec di js/config.js.'); return; }
  var lama = PUB.baca(); if (lama) isiBeranda(lama);
  PUB.panggil('publik.beranda', {}).then(function (d) { try { LS.set('senkom_pub', JSON.stringify(d)); } catch (e) { } if (!lama || JSON.stringify(lama) !== JSON.stringify(d)) isiBeranda(d); }, function (e) { if (!lama) $('#pIsi').innerHTML = kosong(e.message || 'Tidak dapat memuat data.'); });
}

function isiBeranda(d) {
  if (!$('#pIsi')) return;
  PUB.d = d; clearInterval(PUB.timer);
  $('#pAngka').innerHTML = [[d.angka.kegiatan, 'Kegiatan ' + d.tahun], [d.angka.anggota, 'Anggota aktif'], [d.angka.foto, 'Foto dokumentasi']].map(function (x) { return '<div><b>' + h(x[0]) + '</b><span>' + h(x[1]) + '</span></div>'; }).join('');
  var teks = d.teks ? [d.teks] : d.info.map(function (i) { return i.judul + (i.isi ? ' — ' + i.isi.slice(0, 90) : ''); });
  $('#pTicker').innerHTML = teks.length ? '<div class="pub-tick"><span>INFO</span><div class="mq"><div style="animation-duration:' + Math.max(14, Math.round(teks.join('').length / 5)) + 's">' + teks.map(function (t) { return '<em>' + h(t) + '</em>'; }).join('') + '</div></div></div>' : '';
  var kegF = d.kegiatan.filter(function (k) { return k.foto.length; });
  PUB.sorot = (kegF.length ? kegF : d.kegiatan).slice(0, 8); PUB.i = 0; PUB.f = 0;
  $('#pIsi').innerHTML = (d.kegiatan.length ? '<section class="pub-sorot card" id="pSorot"></section><h2 class="pub-h">Kegiatan terbaru</h2><div class="pub-daftar" id="pDaftarKeg"></div>' : '<div class="card">' + kosong('Belum ada kegiatan yang ditampilkan.') + '</div>');
  if (!d.kegiatan.length) return;
  var ids = []; d.kegiatan.forEach(function (k) { k.foto.forEach(function (f) { if (f.th) ids.push(f.id); }); });
  gambarDaftar(); gambarSorot();
  PUB.thumbs(ids.slice(0, 40), function () { gambarDaftar(); gambarSorot(); });
  PUB.timer = setInterval(function () { if (!PUB.jeda && $('#pSorot') && !document.hidden && PUB.sorot.length > 1) { PUB.i = (PUB.i + 1) % PUB.sorot.length; PUB.f = 0; gambarSorot(); } }, 7000);
}
function metaKeg(k) { return tgl(k.tanggal) + (k.jam ? ' · ' + h(k.jam) + ' WIB' : '') + ' · ' + h(k.lokasi); }
function gambarSorot() {
  var el = $('#pSorot'); if (!el) return;
  var k = PUB.sorot[PUB.i], fs = k.foto, f = fs[PUB.f] || null;
  el.innerHTML = '<div style="display:contents"><div class="pub-sb"><span>SOROTAN KEGIATAN (' + (PUB.i + 1) + '/' + PUB.sorot.length + ')</span><div><button class="ikon" data-a="sblm" aria-label="Sebelumnya">' + ik('back') + '</button><button class="ikon" data-a="jeda" aria-label="Jeda">' + (PUB.jeda ? ik('play') : ik('stop')) + '</button><button class="ikon" data-a="brkt" aria-label="Berikutnya" style="transform:scaleX(-1)">' + ik('back') + '</button></div></div>' +
    '<div class="pub-besar' + (f ? '' : ' kosong-foto') + '">' + (f ? (PUB.src(f.id) ? '<img alt="' + h(k.nama) + '" src="' + PUB.src(f.id) + '">' : '<span class="muted">Memuat foto…</span>') + '<button class="btn kecil" data-a="zoom">' + ik('search') + 'Perbesar</button>' : '<span>' + ik('img') + '<br>Foto belum tersedia</span>') + '</div>' +
    '<div class="pub-isi-k"><div class="row"><span class="tag gold">' + h(k.jenis) + '</span>' + (k.jmlFoto ? '<span class="tag">' + k.jmlFoto + ' foto</span>' : '') + '</div><h2>' + h(k.nama) + '</h2><div class="muted small">' + metaKeg(k) + ' · PJ: ' + h(k.pj) + '</div>' + (k.deskripsi ? '<p>' + h(k.deskripsi) + '</p>' : '') +
    (fs.length > 1 ? '<div class="pub-strip">' + fs.map(function (x, n) { return '<button class="' + (n === PUB.f ? 'on' : '') + '" data-a="foto" data-id="' + n + '" aria-label="Foto ' + (n + 1) + '">' + PUB.gbr(x) + '</button>'; }).join('') + '</div>' : '') + '</div></div>';
  aksiKlik(el.firstChild, {
    sblm: function () { PUB.i = (PUB.i + PUB.sorot.length - 1) % PUB.sorot.length; PUB.f = 0; gambarSorot(); },
    brkt: function () { PUB.i = (PUB.i + 1) % PUB.sorot.length; PUB.f = 0; gambarSorot(); },
    jeda: function () { PUB.jeda = !PUB.jeda; gambarSorot(); },
    foto: function (n) { PUB.f = +n; PUB.jeda = true; gambarSorot(); },
    zoom: function () { zoomFoto(k, PUB.f); }
  });
}
function zoomFoto(k, n) {
  var f = k.foto[n]; if (!f) return;
  var el = lapis(k.nama, '<div class="pub-zoom"><div class="muted">Memuat foto…</div></div><div class="row between"><span class="muted small">' + metaKeg(k) + ' · foto ' + (n + 1) + '/' + k.foto.length + '</span><span class="row">' + (k.foto.length > 1 ? '<button class="btn kecil" data-a="p">' + ik('back') + '</button><button class="btn kecil" data-a="n"><span style="display:inline-block;transform:scaleX(-1)">' + ik('back') + '</span></button>' : '') + '<button class="btn kecil" data-tutup>Tutup</button></span></div>');
  var z = $('.pub-zoom', el);
  if (PUB.src(f.id)) z.innerHTML = '<img class="penuh" alt="" src="' + PUB.src(f.id) + '">';
  PUB.besarSrc(f.id).then(function (u) { if (z.isConnected) z.innerHTML = '<img class="penuh" alt="' + h(k.nama) + '" src="' + u + '">'; }, function () { if (z.isConnected && !PUB.src(f.id)) z.textContent = 'Foto tidak dapat dimuat.'; });
  aksiKlik(el, { p: function () { zoomFoto(k, (n + k.foto.length - 1) % k.foto.length); }, n: function () { zoomFoto(k, (n + 1) % k.foto.length); } });
}
function gambarDaftar() {
  var el = $('#pDaftarKeg'); if (!el) return;
  el.innerHTML = '<div style="display:contents">' + PUB.d.kegiatan.map(function (k) {
    var f = k.foto[0];
    return '<button class="pub-row" data-a="buka" data-id="' + h(k.id) + '"><span class="pub-mini">' + (f ? PUB.gbr(f) : '<span class="muted">' + ik('cal') + '</span>') + '</span><span class="grow"><span class="tag">' + h(k.jenis) + '</span><b>' + h(k.nama) + '</b><span class="muted small">' + metaKeg(k) + '</span></span>' + (k.jmlFoto ? '<span class="tag navy">' + k.jmlFoto + ' foto</span>' : '') + '</button>';
  }).join('') + '</div>';
  aksiKlik(el.firstChild, { buka: function (id) { detailPublik(cari(PUB.d.kegiatan, id)); } });
}
function detailPublik(k) {
  var el = lapis(k.nama, '<div class="muted small">' + metaKeg(k) + '<br>PJ: ' + h(k.pj) + (+k.peserta ? ' · ' + h(k.peserta) + ' peserta' : '') + '</div>' + (k.deskripsi ? '<p>' + h(k.deskripsi) + '</p>' : '') +
    (k.foto.length ? '<div class="galeri">' + k.foto.map(function (f, n) { return '<button class="foto" data-a="z" data-id="' + n + '"><div class="gbr">' + PUB.gbr(f) + '</div></button>'; }).join('') + '</div>' : '<div class="kosong">Belum ada foto dokumentasi.</div>') + '<button class="btn" data-tutup>Tutup</button>', false);
  aksiKlik(el, { z: function (n) { zoomFoto(k, +n); } });
  PUB.thumbs(k.foto.map(function (f) { return f.id; }), function () { if (el.isConnected) $$('.foto .gbr', el).forEach(function (g, n) { g.innerHTML = PUB.gbr(k.foto[n]); }); });
}

/* ----- pendaftaran akun (menunggu persetujuan admin) ----- */
function formDaftar() {
  var kec = [['', 'Pilih kecamatan']].concat((typeof SATUAN !== 'undefined' ? SATUAN : []).map(function (x) { return [x, x]; }));
  var el = lapis('Daftar akun', '<p class="muted small">Isi data Anda. Akun baru <b>baru bisa dipakai setelah disetujui admin</b>.</p>' +
    formHtml([['nama', 'Nama lengkap', 'text', 0, 1], ['username', 'Username (huruf kecil/angka)', 'text', 0, 1], ['no_hp', 'Nomor HP / WhatsApp', 'tel'], ['kecamatan', 'Kecamatan', 'select', kec], ['sandi', 'Kata sandi (min. 8, huruf & angka)', 'password', 0, 1], ['ulang', 'Ulangi kata sandi', 'password', 0, 1]], {}, 'Kirim pendaftaran'), true);
  var f = $('form', el); f.username.autocapitalize = 'none'; f.sandi.autocomplete = f.ulang.autocomplete = 'new-password';
  kirimForm(f, function (v) {
    if (v.sandi !== v.ulang) throw new Error('Ulangan kata sandi tidak sama.');
    delete v.ulang;
    return API.panggil('auth.daftar', v, { senyap: true }).then(function (r) {
      lapis('Pendaftaran terkirim', '<div class="tengah stack"><p style="font-size:40px">✅</p><p><b>Terima kasih, ' + h(v.nama) + '.</b></p><p class="muted">Akun <b>' + h(r.username) + '</b> sedang menunggu persetujuan admin. Anda bisa masuk setelah disetujui.</p><button class="btn utama" data-tutup>Mengerti</button></div>', false);
    });
  });
}

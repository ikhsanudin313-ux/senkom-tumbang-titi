/* ================= KOMUNIKASI (chat + suara) & GANTI LOGO ================= */
var KOM = {
  seen: function () { try { return JSON.parse(localStorage.getItem('kom_seen_' + Sesi.me.id) || '{}'); } catch (e) { return {}; } },
  tandai: function (ke, no) { var s = this.seen(); if (+no > +(s[ke] || 0)) { s[ke] = String(no); try { localStorage.setItem('kom_seen_' + Sesi.me.id, JSON.stringify(s)); } catch (e) { } } },
  belumDibaca: function (r) {
    var s = this.seen(), n = 0;
    if (r.grup && !r.grup.saya && +r.grup.no > +(s.grup || 0)) n++;
    (r.kontak || []).forEach(function (k) { if (k.last && !k.last.saya && +k.last.no > +(s[k.id] || 0)) n++; });
    return n;
  },
  titik: function (n) { $$('a[data-menu="komunikasi"]').forEach(function (a) { var t = $('.dot', a); if (n && !t) { t = document.createElement('i'); t.className = 'dot'; a.appendChild(t); } else if (!n && t) t.remove(); }); },
  cek: function () {
    if (!Sesi.me || document.hidden) return;
    if (location.hash.indexOf('#/komunikasi') === 0 && /ke=/.test(location.hash)) return;
    API.panggil('chat.ringkas', {}, { diam: true }).then(function (r) { KOM.titik(KOM.belumDibaca(r)); }).catch(function () { });
  },
  mulaiCek: function () { if (this.timer) return; this.timer = setInterval(function () { KOM.cek(); }, 45000); setTimeout(function () { KOM.cek(); }, 3000); },
  jam: function (w) { var m = String(w || '').match(/(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?/); if (!m) return ''; return (m[1] === hariIni() ? '' : tgl(m[1]).replace(/ \d{4}.*/, '') + ' ') + (m[2] || ''); },
  dtk: function (d) { return Math.floor(d / 60) + ':' + ('0' + d % 60).slice(-2); }
};

HAL.komunikasi = {
  muat: function () { return []; },
  gambar: function (el, _, q) {
    KOM.mulaiCek();
    if (q.ke) return KOM.utas(el, q.ke); else return KOM.daftar(el);
  }
};

KOM.daftar = function (el) {
  el.innerHTML = '<div class="kom"><div class="kom-cari"><input id="kc" type="search" placeholder="Cari anggota…" autocomplete="off"></div><div id="kl" class="kom-list"></div></div>';
  var data = null;
  function gambar() {
    if (!data) return;
    var s = KOM.seen(), cari = ($('#kc', el).value || '').toLowerCase(), g = data.grup;
    var baris = function (ke, nama, ikon, last, sub) {
      var baru = last && !last.saya && +last.no > +(s[ke] || 0);
      return '<a class="kom-item' + (baru ? ' baru' : '') + '" href="#/komunikasi?ke=' + encodeURIComponent(ke) + '"><span class="av">' + ikon + '</span><div><b>' + h(nama) + '</b><span class="muted small">' + (last ? (last.saya ? 'Anda: ' : '') + h(last.cuplikan || '') : h(sub || 'Belum ada pesan')) + '</span></div><span class="muted small">' + (last ? KOM.jam(last.waktu) : '') + '</span>' + (baru ? '<i class="dot"></i>' : '') + '</a>';
    };
    var html = baris('grup', 'Grup Senkom Tumbang Titi', ik('users'), g, 'Semua anggota');
    var ks = (data.kontak || []).filter(function (k) { return !cari || k.nama.toLowerCase().indexOf(cari) >= 0; });
    ks.sort(function (a, b) { return (b.last ? +b.last.no : 0) - (a.last ? +a.last.no : 0) || a.nama.localeCompare(b.nama); });
    html += ks.map(function (k) { return baris(k.id, k.nama, inisial(k.nama), k.last, k.peran); }).join('');
    $('#kl', el).innerHTML = html;
    KOM.titik(KOM.belumDibaca(data));
  }
  $('#kc', el).oninput = gambar;
  $('#kl', el).innerHTML = '<div class="kosong">Memuat…</div>';
  var tarik = function () {
    if (!el.isConnected) return;
    API.panggil('chat.ringkas', {}, { diam: true }).then(function (r) { data = r; gambar(); }, function (e) { if (!data) galatUmum(e); });
  };
  tarik();
  var t = setInterval(function () { if (!el.isConnected || location.hash.indexOf('#/komunikasi') !== 0 || /ke=/.test(location.hash)) return clearInterval(t); if (!document.hidden) tarik(); }, 10000);
};

KOM.utas = function (el, ke) {
  var privat = ke !== 'grup', pesan = [], ada = {}, terakhir = '', diam = 0, nama = 'Grup Senkom Tumbang Titi', rek = null, audio = null, sibuk = false;
  el.innerHTML = '<div class="kom utas"><div class="kom-kepala"><a class="btn kecil" href="#/komunikasi">' + ik('back') + '</a><b id="kn">' + h(nama) + '</b></div><div id="ks" class="kom-pesan"><div class="kosong">Memuat…</div></div><div id="kr" class="kom-rek" hidden></div><form id="kf" class="kom-tulis"><button type="button" class="btn ikon" id="km" aria-label="Pesan suara">' + ik('mic') + '</button><textarea id="kt" rows="1" maxlength="1000" placeholder="Tulis pesan…"></textarea><button class="btn emas ikon" aria-label="Kirim">' + ik('kirim') + '</button></form></div>';
  if (privat) Router.q.ke = ke;
  var box = $('#ks', el), ta = $('#kt', el);
  if (privat) API.panggil('chat.ringkas', {}, { diam: true }).then(function (r) { (r.kontak || []).forEach(function (k) { if (k.id === ke) $('#kn', el).textContent = k.nama + ' · ' + k.peran; }); }).catch(function () { });

  function gelembung(m) {
    var isi = m.jenis === 'suara' ? '<button type="button" class="kom-suara" data-a="putar" data-id="' + h(m.id) + '">' + ik('play') + '<span>Pesan suara · ' + KOM.dtk(m.durasi || 0) + '</span></button>' : '<span>' + h(m.isi).replace(/\n/g, '<br>') + '</span>';
    var hapus = !m.tmp && (m.saya || Sesi.ketua()) ? '<button type="button" class="kom-x" data-a="hapus" data-id="' + h(m.id) + '" aria-label="Hapus">' + ik('trash') + '</button>' : '';
    return '<div class="gel ' + (m.saya ? 'saya' : 'lain') + '" data-id="' + h(m.id) + '">' + (!m.saya && !privat ? '<em>' + h(m.dari) + '</em>' : '') + isi + '<small>' + KOM.jam(m.waktu) + hapus + '</small></div>';
  }
  function gambar(bawah) {
    var dekat = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = pesan.length ? pesan.map(gelembung).join('') : '<div class="kosong">Belum ada pesan. Mulai percakapan.</div>';
    if (bawah || dekat) box.scrollTop = box.scrollHeight;
    var nyata = pesan.filter(function (m) { return !m.tmp; }); if (nyata.length) KOM.tandai(ke, nyata[nyata.length - 1].no);
  }
  function tambah(daftar) {
    var baru = false;
    daftar.forEach(function (m) { if (!ada[m.id]) { ada[m.id] = 1; pesan.push(m); baru = true; } });
    pesan.sort(function (a, b) { return +a.no - +b.no; });
    if (pesan.length) terakhir = pesan.filter(function (m) { return !m.tmp; }).slice(-1).map(function (m) { return m.no; })[0] || terakhir;
    return baru;
  }
  function tarik(awal) {
    if (!el.isConnected) return;
    var p = { ke: ke }; if (terakhir && !awal) p.sesudah = terakhir;
    return API.panggil('chat.list', p, { diam: true }).then(function (r) {
      if (!el.isConnected) return;
      if (awal) { r.pesan.forEach(function (m) { ada[m.id] = 1; }); pesan = r.pesan.slice(); if (pesan.length) terakhir = pesan[pesan.length - 1].no; gambar(true); return; }
      if (r.pesan.length && tambah(r.pesan)) { diam = 0; gambar(false); }
    }, function (e) { if (awal) { box.innerHTML = '<div class="kosong">Gagal memuat pesan.</div>'; galatUmum(e); } });
  }
  tarik(true);
  var t0 = Date.now();
  (function jadwal() {
    var jeda = Date.now() - t0 > 60000 ? 15000 : 6000;
    var t = setTimeout(function () {
      if (!el.isConnected || location.hash.indexOf('ke=') < 0) return;
      (document.hidden ? Promise.resolve() : tarik(false)).then(jadwal);
    }, jeda);
  })();
  document.addEventListener('click', function aktif() { t0 = Date.now(); }, { once: true });

  function kirim(payload) {
    if (sibuk) return Promise.resolve(); sibuk = true;
    payload.ke = ke;
    return API.panggil('chat.kirim', payload, { senyap: true, diam: true }).then(function (m) {
      tambah([m]); gambar(true); t0 = Date.now();
    }, function (e) { galatUmum(e); throw e; }).then(function () { sibuk = false; }, function () { sibuk = false; });
  }
  function kirimTeks() {
    var v = ta.value.trim(); if (!v) return;
    ta.value = ''; ta.style.height = '';
    var tmp = { id: 'tmp' + Date.now(), no: String(Date.now() * 2), saya: true, jenis: 'teks', isi: v, dari: '', waktu: hariIni(), tmp: 1 };
    ada[tmp.id] = 1; pesan.push(tmp); gambar(true);                      // tampil seketika, tanpa menunggu server
    var lepas = function () { delete ada[tmp.id]; pesan = pesan.filter(function (m) { return m !== tmp; }); };
    API.panggil('chat.kirim', { ke: ke, jenis: 'teks', isi: v }, { senyap: true, diam: true }).then(function (m) {
      lepas(); tambah([m]); gambar(true); t0 = Date.now();
    }, function (e) { lepas(); gambar(false); ta.value = v; galatUmum(e); });
  }
  $('#kf', el).onsubmit = function (e) { e.preventDefault(); kirimTeks(); };
  ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 700) { e.preventDefault(); kirimTeks(); } };
  ta.oninput = function () { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 110) + 'px'; };

  $('#km', el).onclick = function () {
    var kr = $('#kr', el);
    if (!kr.hidden) { if (rek) rek.hentikan(); kr.hidden = true; kr.innerHTML = ''; audio = null; return; }
    kr.hidden = false; kr.innerHTML = '<div id="rk"></div><div class="row" style="justify-content:flex-end;margin-top:6px"><button type="button" class="btn" id="rb">Batal</button><button type="button" class="btn emas" id="rs" disabled>Kirim suara</button></div>';
    rek = new Perekam($('#rk', kr), function (a) { audio = a; $('#rs', kr).disabled = !a; });
    $('#rb', kr).onclick = function () { rek.hentikan(); kr.hidden = true; kr.innerHTML = ''; audio = null; };
    $('#rs', kr).onclick = function () {
      if (!audio) return; var a = audio, b = this; b.disabled = true; b.textContent = 'Mengirim…';
      keB64(a.blob).then(function (b64) { return kirim({ jenis: 'suara', audio: { b64: b64, mime: a.mime }, durasi: a.durasi }); }).then(function () { kr.hidden = true; kr.innerHTML = ''; audio = null; }, function () { b.disabled = false; b.textContent = 'Kirim suara'; });
    };
  };

  aksiKlik(el, {
    putar: function (id, b) {
      b.disabled = true; b.querySelector('span').textContent = 'Memuat…';
      ambilBerkas('chat', id).then(function (f) { var a = document.createElement('audio'); a.controls = true; a.src = f.url; b.replaceWith(a); a.play().catch(function () { }); }, function (e) { b.disabled = false; b.querySelector('span').textContent = 'Putar ulang'; galatUmum(e); });
    },
    hapus: function (id) {
      yakin('Hapus pesan?', 'Pesan akan dihapus untuk semua orang.', 'Hapus', function () {
        return API.panggil('chat.hapus', { id: id }, { senyap: true, diam: true }).then(function () { pesan = pesan.filter(function (m) { return m.id !== id; }); gambar(false); });
      });
    }
  });
  if (window.innerWidth > 700) setTimeout(function () { ta.focus(); }, 50);
};

/* ---------- Ganti logo (Ketua) di halaman Akun ---------- */
KOM.ubahLogo = function (file) {
  return new Promise(function (ok, gagal) {
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maks = 512;
        (function coba(m) {
          var sk = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.width * sk)); c.height = Math.max(1, Math.round(img.height * sk));
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) {
            if (!b) return gagal(new Error('Gambar tidak dapat diproses.'));
            if (b.size > 600 * 1024 && m > 160) return coba(Math.round(m * .75));
            keB64(b).then(function (b64) { ok({ mime: 'image/png', b64: b64 }); }, gagal);
          }, 'image/png');
        })(maks);
      };
      img.onerror = function () { gagal(new Error('Berkas bukan gambar yang valid.')); };
      img.src = r.result;
    };
    r.onerror = function () { gagal(new Error('Gagal membaca berkas.')); };
    r.readAsDataURL(file);
  });
};
(function () {
  var asli = HAL.akun.gambar;
  HAL.akun.gambar = function (el, d, q) {
    asli.call(this, el, d, q);
    if (!Sesi.ketua()) return;
    var k = document.createElement('div'); k.className = 'card logo-kartu';
    k.innerHTML = '<img data-logo src="' + LOGO.src() + '" alt="Logo"><div><b>Logo aplikasi</b><p class="muted small">Tampil di menu, halaman masuk, dan semua laporan. PNG transparan paling bagus.</p><div class="row"><label class="btn emas" for="lgf">Ganti logo</label><input id="lgf" type="file" accept="image/png,image/jpeg,image/webp" hidden><button type="button" class="btn" id="lgx">Kembalikan bawaan</button></div></div>';
    el.insertBefore(k, el.firstChild);
    $('#lgf', k).onchange = function () {
      var f = this.files[0]; if (!f) return; var lb = $('label', k); lb.textContent = 'Mengunggah…';
      KOM.ubahLogo(f).then(function (p) { return T('logo.simpan', p); }).then(function () { return LOGO.muat(); }).then(function () { toast('Logo diganti'); $('img', k).src = LOGO.src(); }, galatUmum).then(function () { lb.textContent = 'Ganti logo'; });
    };
    $('#lgx', k).onclick = function () {
      yakin('Kembalikan logo bawaan?', 'Logo kustom akan dihapus.', 'Kembalikan', function () {
        return T('logo.hapus', {}).then(function () { try { localStorage.removeItem('senkom_logo'); } catch (e) { } LOGO.pasang(); $('img', k).src = LOGO.src(); toast('Logo bawaan dipulihkan'); }, galatUmum);
      });
    };
  };
})();

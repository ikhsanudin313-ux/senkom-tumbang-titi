/* ================= KARTU ANGGOTA, MATERI PELATIHAN, PENGATURAN ================= */
var ASET = {
  ambil: function (kunci) {
    var ada = {}; try { ada = JSON.parse(localStorage.getItem('senkom_aset') || '{}'); } catch (e) { }
    var id = ada[kunci] || ''; if (!id) return Promise.resolve('');
    var k = 'senkom_aset_' + kunci, c = null; try { c = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { }
    if (c && c.v === id) return Promise.resolve(c.url);
    return API.panggil('aset.ambil', { kunci: kunci, v: id }, { diam: true }).then(function (r) {
      if (!r.v) { try { localStorage.removeItem(k); } catch (e) { } return ''; }
      var url = 'data:' + r.mime + ';base64,' + r.b64; try { localStorage.setItem(k, JSON.stringify({ v: r.v, url: url })); } catch (e) { }
      return url;
    }).catch(function () { return ''; });
  }
};

var KARTU = {
  qrSvg: function (teks) {
    var q = qrcode(0, 'M'); q.addData(String(teks || '-')); q.make();
    return q.createSvgTag({ scalable: true, margin: 0 });
  },
  tglId: function (s) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; },
  berlaku: function (m) {
    var th = +INFO.s('kartu_tahun') || 3;
    if (m.berlaku) return m.berlaku;
    var d = new Date(); return (d.getFullYear() + th) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  },
  terbit: function (m) { var b = this.berlaku(m), th = +INFO.s('kartu_tahun') || 3; return b ? (+b.slice(0, 4) - th) + b.slice(4) : ''; },
  nomor: function (m) { return m.no_kartu || m.nrp_nik || ''; },
  isiQr: function (m) { return m.qr || (INFO.s('kartu_kode') + '-' + this.nomor(m)); },
  /* depan: landscape, belakang: portrait. Ukuran mengikuti lebar pembungkus (satuan cqw). */
  html: function (m, a) {
    var s = INFO.baca(), ttl = [m.tempat_lahir, this.tglId(m.tgl_lahir)].filter(Boolean).join(', '), gj = [m.gol_darah, (m.jk || '').toUpperCase()].filter(Boolean).join('-');
    var foto = a.foto ? '<img src="' + a.foto + '" alt="">' : '<span class="nofoto">FOTO</span>';
    var lamb = a.lambang ? '<img class="lamb" src="' + a.lambang + '" alt="">' : '';
    var logo = '<img class="lgo" src="' + LOGO.src() + '" alt="">';
    var qr = '<div class="qr">' + this.qrSvg(this.isiQr(m)) + '</div>';
    var depan = '<div class="idw"><div class="idc dep"><div class="band"><i>★★★</i><b>KARTU TANDA ANGGOTA</b></div>' +
      '<div class="strip">' + lamb + '<span class="org">' + h(s.kartu_org) + '</span><span class="kd">' + h(s.kartu_kode) + '</span>' + logo + '</div>' +
      '<div class="fot">' + foto + '<small>Berlaku s.d.<br><b>' + this.tglId(this.berlaku(m)) + '</b></small></div>' +
      '<div class="no">' + h(this.nomor(m)) + '</div>' +
      '<div class="dt"><b>' + h((m.nama || '').toUpperCase()) + '</b><span>' + h((ttl).toUpperCase()) + '</span><span>' + h(gj) + '</span><span class="al">' + h((m.alamat || '').toUpperCase()) + '</span></div>' + qr +
      '<div class="ttd"><span>' + h(s.kartu_kota) + ', ' + this.tglId(this.terbit(m)) + '</span><span>' + h(s.kartu_ttd_jabatan) + '</span>' + (a.ttd ? '<img src="' + a.ttd + '" alt="">' : '<em></em>') + '<b>' + h(s.kartu_ttd_nama) + '</b></div></div></div>';
    var belakang = '<div class="idw v"><div class="idc bel"><div class="band"><div><b class="ksk">SENKOM</b><b class="kmp">MITRA POLRI</b></div>' + lamb + '</div>' +
      '<div class="isi"><div class="fot">' + foto + '</div>' + logo + '</div>' +
      '<div class="nm">' + h((m.nama || '').toUpperCase()) + '</div><div class="jb">' + h((m.jabatan || 'Anggota').toUpperCase()) + '</div><div class="kode">' + h(s.kartu_kode) + '-' + h(this.nomor(m)) + '</div>' + qr + '</div></div>';
    return { depan: depan, belakang: belakang };
  },
  muatAset: function (m) {
    return Promise.all([
      m.foto_id ? ambilBerkas('afoto', m.id).then(function (f) { return f.url; }, function () { return ''; }) : '',
      ASET.ambil('lambang'), ASET.ambil('ttd')
    ]).then(function (r) { return { foto: r[0], lambang: r[1], ttd: r[2] }; });
  },
  lihat: function (m) {
    var el = lapis('Kartu anggota · ' + m.nama, '<div class="kartu-lihat"><div class="kosong">Menyiapkan kartu…</div></div><div class="row" style="margin-top:12px"><button class="btn emas" id="kc">' + ik('file') + 'Cetak / PDF</button><button class="btn" data-tutup>Tutup</button></div>', false);
    el.classList.add('lebar', 'kartu-modal');
    var data = null;
    KARTU.muatAset(m).then(function (a) {
      data = a; var k = KARTU.html(m, a);
      $('.kartu-lihat', el).innerHTML = '<div class="pasangan">' + k.depan + k.belakang + '</div>' + (m.qr ? '' : '<p class="muted small">QR memakai No. KTA. Unggah foto KTA di menu Ubah anggota agar QR sama dengan KTA asli.</p>');
    });
    $('#kc', el).onclick = function () { if (data) KARTU.cetak([[m, data]]); };
  },
  cetak: function (daftar) {
    var w = document.createElement('div'); w.id = 'cetak-kartu';
    w.innerHTML = '<style>@page{size:A4;margin:10mm}</style>' + daftar.map(function (x) { var k = KARTU.html(x[0], x[1]); return '<div class="halaman-kartu">' + k.depan + k.belakang + '</div>'; }).join('');
    document.body.appendChild(w); document.body.classList.add('cetak-kartu-aktif');
    var beres = function () { document.body.classList.remove('cetak-kartu-aktif'); w.remove(); window.removeEventListener('afterprint', beres); };
    window.addEventListener('afterprint', beres);
    setTimeout(function () { window.print(); }, 350);
  }
};

/* ---------- gambar & pembaca QR ---------- */
function muatKanvas(file, maks) {
  return new Promise(function (ok, gagal) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * s)); c.height = Math.max(1, Math.round(img.height * s));
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); ok(c);
    };
    img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Berkas bukan gambar yang valid.')); };
    img.src = url;
  });
}
function kanvasKeBlob(c, mutu) { return new Promise(function (ok, gagal) { c.toBlob(function (b) { b ? ok(b) : gagal(new Error('Gambar tidak bisa diproses.')); }, 'image/jpeg', mutu); }); }
var jsqrMuat = null;
function siapJsQR() {
  if (window.jsQR) return Promise.resolve();
  return jsqrMuat || (jsqrMuat = new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = './js/lib/jsqr.min.js?v=1.5.0'; s.onload = ok; s.onerror = function () { jsqrMuat = null; gagal(new Error('Pembaca QR gagal dimuat.')); }; document.head.appendChild(s); }));
}
/* Cari QR pada foto KTA: coba beberapa ukuran & juga setiap seperempat bagian gambar. */
function bacaQR(file) {
  return siapJsQR().then(function () { return muatKanvas(file, 2400); }).then(function (c) {
    function coba(cv, sx, sy, sw, sh, skala) {
      var w = Math.round(sw * skala), hh = Math.round(sh * skala), t = document.createElement('canvas'); t.width = w; t.height = hh;
      t.getContext('2d').drawImage(cv, sx, sy, sw, sh, 0, 0, w, hh);
      var d = t.getContext('2d').getImageData(0, 0, w, hh), r = window.jsQR(d.data, w, hh, { inversionAttempts: 'attemptBoth' });
      return r && r.data ? r.data : '';
    }
    var W = c.width, H = c.height, hasil = '';
    [1, .6, .35].some(function (k) { hasil = coba(c, 0, 0, W, H, k); return hasil; });
    if (!hasil) [[0, 0], [.5, 0], [0, .5], [.5, .5], [.25, .25]].some(function (p) { hasil = coba(c, Math.round(W * p[0]), Math.round(H * p[1]), Math.round(W * .5), Math.round(H * .5), 1); return hasil; });
    return hasil;
  });
}

/* ---------- formulir anggota (lengkap untuk kartu) ---------- */
var JK = ['', 'Laki-laki', 'Perempuan'], GOL = ['', 'A', 'B', 'AB', 'O'];
formAnggota = function (data) {
  var d = data || {}, pend = { foto: null, kta: null, hapusKta: false };
  var daftar = [['nama', 'Nama lengkap', 'text', 0, 1], ['nrp_nik', 'No. KTA / NIK', 'text', 0, 1], ['satuan', 'Kecamatan', 'text', SATUAN, 1], ['jabatan', 'Jabatan', 'text'], ['tempat_lahir', 'Tempat lahir', 'text'], ['tgl_lahir', 'Tanggal lahir', 'date'], ['jk', 'Jenis kelamin', 'select', JK], ['gol_darah', 'Golongan darah', 'select', GOL], ['no_kartu', 'Nomor di kartu (kosong = No. KTA)', 'text'], ['berlaku', 'Berlaku s.d. (kosong = otomatis)', 'date'], ['no_hp', 'No. HP', 'tel'], ['email', 'Email', 'email'], ['alamat', 'Alamat', 'textarea'], ['tgl_gabung', 'Tanggal bergabung', 'date'], ['status', 'Status', 'select', ['Aktif', 'Menunggu', 'Nonaktif']]];
  var tambah = '<div class="berkas-kartu"><b>Berkas kartu</b>' +
    '<label class="f">Foto anggota (latar merah, untuk kartu)<input type="file" id="ff" accept="image/*"></label><img id="fp" class="pratinjau" alt="" hidden>' +
    '<label class="f">Foto / scan KTA lama (QR dibaca otomatis)<input type="file" id="fk" accept="image/*"></label><div id="fkh" class="muted small"></div>' +
    '<label class="f">Isi QR (otomatis dari KTA, boleh diisi manual)<input class="in" name="qr" id="fqr" value="' + h(d.qr || '') + '" maxlength="300"></label></div>';
  var el = lapis(data ? 'Ubah anggota' : 'Tambah anggota', formHtml(daftar, d, 'Simpan', tambah), false);
  el.classList.add('lebar');
  if (d.foto_id) ambilBerkas('afoto', d.id).then(function (f) { var i = $('#fp', el); i.src = f.url; i.hidden = false; }, function () { });
  if (d.kta_id) $('#fkh', el).innerHTML = 'KTA sudah diunggah. Pilih berkas baru untuk mengganti.';
  $('#ff', el).onchange = function () {
    var f = this.files[0]; if (!f) return;
    muatKanvas(f, 700).then(kanvasKeBlob).then(function (b) { pend.foto = b; var i = $('#fp', el); i.src = URL.createObjectURL(b); i.hidden = false; }, function (e) { $('.galat', el).textContent = e.message; });
  };
  $('#fk', el).onchange = function () {
    var f = this.files[0]; if (!f) return; var st = $('#fkh', el); st.textContent = 'Membaca QR pada KTA…';
    Promise.all([muatKanvas(f, 1600).then(function (c) { return kanvasKeBlob(c, .85); }), bacaQR(f).catch(function () { return ''; })]).then(function (r) {
      pend.kta = r[0];
      if (r[1]) { $('#fqr', el).value = r[1]; st.innerHTML = '✓ QR terbaca: <b>' + h(r[1].slice(0, 60)) + '</b>'; }
      else st.textContent = 'QR tidak terbaca. Kartu akan memakai No. KTA, atau isi kolom QR secara manual.';
    }, function (e) { st.textContent = ''; $('.galat', el).textContent = e.message; });
  };
  kirimForm($('form', el), function (v) {
    if (d.id) v.id = d.id;
    return T('anggota.simpan', v).then(function (r) {
      var id = r.id, seri = Promise.resolve();
      [['foto', pend.foto], ['kta', pend.kta]].forEach(function (x) {
        if (!x[1]) return;
        seri = seri.then(function () { return keB64(x[1]).then(function (b64) { return T('anggota.berkas', { id: id, jenis: x[0], mime: 'image/jpeg', b64: b64, qr: x[0] === 'kta' ? v.qr : undefined }); }); }).then(function () { delete urlBerkas[(x[0] === 'foto' ? 'afoto' : 'akta') + id]; });
      });
      return seri;
    }).then(function () { tutupLapis(); toast('Tersimpan'); Router.render(true); });
  });
};
/* tombol Kartu di tabel anggota */
(function () {
  var asli = HAL.anggota.gambar;
  HAL.anggota.gambar = function (el, d, q) {
    asli.call(this, el, d, q);
    if (!Sesi.pengurus()) return;
    var semua = d[0];
    var tandai = function () { $$('button[data-a=ubah]', el).forEach(function (b) { if (b.parentNode.querySelector('[data-a=kartu]')) return; var k = document.createElement('button'); k.className = 'ikon'; k.setAttribute('data-a', 'kartu'); k.setAttribute('data-id', b.getAttribute('data-id')); k.setAttribute('aria-label', 'Kartu anggota'); k.innerHTML = ik('card'); b.parentNode.insertBefore(k, b); }); };
    tandai();
    new MutationObserver(tandai).observe($('tbody', el), { childList: true });
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-a=kartu]'); if (b) KARTU.lihat(cari(semua, b.getAttribute('data-id'))); });
  };
})();

/* ---------- MATERI PELATIHAN ---------- */
var KAT_MATERI = ['Dasar Senkom', 'Kepolisian & Hukum', 'Komunikasi Radio', 'Kesiapsiagaan Bencana', 'P3K', 'Lainnya'];
function ukuranTeks(n) { n = +n || 0; return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
function formMateri(m) {
  m = m || {};
  var tambah = '<label class="f">Berkas (PDF, Word, Excel, PowerPoint, gambar, zip, mp3/mp4 · maks. 100 MB)<input type="file" id="mf" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.odt,.ods,.odp,.rtf,.csv,.png,.jpg,.jpeg,.zip,.mp3,.mp4"></label>' + (m.nama ? '<div class="muted small">Berkas saat ini: ' + h(m.nama) + ' (' + ukuranTeks(m.ukuran) + '). Pilih berkas baru untuk mengganti.</div>' : '');
  var el = lapis(m.id ? 'Ubah materi' : 'Tambah materi', formHtml([['judul', 'Judul materi', 'text', 0, 1], ['kategori', 'Kategori', 'text', KAT_MATERI], ['deskripsi', 'Deskripsi singkat', 'textarea'], ['tautan', 'Tautan (opsional, mis. video YouTube)', 'url']], m, 'Simpan', tambah), false);
  kirimForm($('form', el), function (v) {
    if (m.id) v.id = m.id;
    var f = $('#mf', el).files[0];
    if (f && f.size > MATERI.MAKS) throw new Error('Ukuran berkas maksimal 100 MB.');
    if (!f && !m.nama && !v.tautan) throw new Error('Pilih berkas atau isi tautan materi.');
    var btn = $('[type=submit]', el);
    return (f ? MATERI.unggah(f, function (i, n) { btn.textContent = 'Mengunggah ' + Math.round(i / n * 100) + '%…'; }) : Promise.resolve(null)).then(function (b) {
      if (b) v.berkas = b;
      btn.textContent = 'Menyimpan…';
      return T('materi.simpan', v);
    }).then(function () { tutupLapis(); toast('Materi tersimpan'); Router.render(true); });
  });
}
HAL.materi = {
  muat: function () { return [['materi.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], p = Sesi.pengurus(), f = Router.ingat.materi = Router.ingat.materi || { q: '', k: '' };
    var kat = KAT_MATERI.concat(semua.map(function (x) { return x.kategori; })).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
    el.innerHTML = '<div class="row between"><span class="tag">' + semua.length + ' materi</span>' + (p ? '<button class="btn emas" data-a="tambah">' + ik('plus') + 'Tambah Materi</button>' : '') + '</div>' +
      '<div class="row"><input class="in grow" id="mq" type="search" placeholder="Cari materi…" value="' + h(f.q) + '" style="min-width:160px;width:auto" aria-label="Cari"><select class="in" id="mk" style="width:auto" aria-label="Kategori"><option value="">Semua kategori</option>' + kat.map(function (k) { return '<option' + (f.k === k ? ' selected' : '') + '>' + h(k) + '</option>'; }).join('') + '</select></div><div id="ml" class="stack"></div>';
    function isi() {
      var k = f.q.toLowerCase(), r = semua.filter(function (x) { return (!f.k || x.kategori === f.k) && (!k || (x.judul + ' ' + x.deskripsi + ' ' + x.kategori).toLowerCase().indexOf(k) > -1); });
      $('#ml', el).innerHTML = r.length ? r.map(function (x) {
        return '<div class="card materi"><div class="grow"><b>' + h(x.judul) + '</b>' + (x.kategori ? ' <span class="tag">' + h(x.kategori) + '</span>' : '') + (x.deskripsi ? '<p class="muted">' + h(x.deskripsi) + '</p>' : '') +
          '<div class="muted small">' + (x.nama ? h(x.nama) + ' · ' + ukuranTeks(x.ukuran) + ' · ' : '') + tgl(String(x.tgl).slice(0, 10)) + ' · ' + h(x.oleh) + '</div></div>' +
          '<div class="row">' + (x.nama && MATERI.bisaLihat(x.nama) ? '<button class="btn kecil emas" data-a="buka" data-id="' + h(x.id) + '">' + ik('play') + 'Buka</button>' : '') + (x.nama ? '<button class="btn kecil" data-a="unduh" data-id="' + h(x.id) + '">' + ik('down') + 'Unduh</button>' : '') + (x.tautan ? '<a class="btn kecil" href="' + h(x.tautan) + '" target="_blank" rel="noopener">Buka tautan</a>' : '') +
          (p ? '<button class="ikon" data-a="ubah" data-id="' + h(x.id) + '" aria-label="Ubah">' + ik('edit') + '</button><button class="ikon" data-a="hapus" data-id="' + h(x.id) + '" aria-label="Hapus">' + ik('trash') + '</button>' : '') + '</div></div>';
      }).join('') : '<div class="card">' + kosong(semua.length ? 'Tidak ada materi yang cocok.' : 'Belum ada materi pelatihan.') + '</div>';
    }
    isi();
    $('#mq', el).oninput = function () { f.q = this.value; isi(); };
    $('#mk', el).onchange = function () { f.k = this.value; isi(); };
    aksiKlik(el, {
      tambah: function () { formMateri(); }, ubah: function (id) { formMateri(cari(semua, id)); },
      buka: function (id) { MATERI.lihat(cari(semua, id)); },
      unduh: function (id, b) { MATERI.unduh(cari(semua, id), b); },
      hapus: function (id) { var x = cari(semua, id); yakin('Hapus materi?', '"' + x.judul + '" dan berkasnya akan dihapus.', 'Hapus', function () { return T('materi.hapus', { id: id }); }); }
    });
  }
};

/* ---------- PENGATURAN (Ketua) ---------- */
HAL.pengaturan = {
  muat: function () { return []; },
  gambar: function (el) {
    var s = INFO.baca();
    var daftar = [['nama1', 'Nama aplikasi - baris 1', 'text', 0, 1], ['nama2', 'Nama aplikasi - baris 2 (wilayah)', 'text', 0, 1], ['kartu_org', 'Nama organisasi di kartu', 'text'], ['kartu_kode', 'Kode kartu (huruf besar di kartu)', 'text'], ['kartu_kota', 'Kota penerbitan kartu', 'text'], ['kartu_ttd_jabatan', 'Jabatan penandatangan kartu', 'text'], ['kartu_ttd_nama', 'Nama penandatangan kartu', 'text'], ['kartu_tahun', 'Masa berlaku kartu (tahun)', 'number'], ['teks_berjalan', 'Tulisan berjalan di beranda publik (kosongkan untuk memakai Informasi)', 'text']];
    el.innerHTML = '<div class="card"><h3>Nama aplikasi & kartu</h3><p class="muted small">Nama tampil di menu, halaman masuk, judul tab, dan laporan. Penandatangan dipakai pada kartu anggota.</p>' + formHtml(daftar, s, 'Simpan pengaturan') + '</div>' +
      '<div class="card"><h3>Gambar kartu</h3><p class="muted small">Lambang tampil di kiri atas kartu depan dan di kartu belakang. Tanda tangan ditaruh di atas nama penandatangan. PNG transparan paling bagus.</p><div class="g2x" id="aset"></div></div>';
    kirimForm($('form', el), function (v) {
      return T('app.simpan', { s: v }).then(function (r) { INFO.simpan(r.s); toast('Pengaturan tersimpan'); });
    });
    function kartuAset(kunci, judul) {
      var box = document.createElement('div'); box.className = 'logo-kartu';
      box.innerHTML = '<img alt="" style="background:#eee;min-width:72px;min-height:72px"><div><b>' + judul + '</b><div class="row"><label class="btn emas kecil">Unggah<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label><button type="button" class="btn kecil">Hapus</button></div></div>';
      $('#aset', el).appendChild(box);
      var img = $('img', box);
      function segar() { ASET.ambil(kunci).then(function (u) { img.src = u || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; }); }
      segar();
      $('input', box).onchange = function () {
        var f = this.files[0]; if (!f) return;
        KOM.ubahLogo(f).then(function (p) { p.kunci = kunci; return T('aset.simpan', p); }).then(function () { return INFO.muat(); }).then(function () { toast(judul + ' tersimpan'); segar(); }, galatUmum);
      };
      $('button', box).onclick = function () { T('aset.hapus', { kunci: kunci }).then(function () { try { localStorage.removeItem('senkom_aset_' + kunci); } catch (e) { } return INFO.muat(); }).then(function () { toast('Dihapus'); segar(); }, galatUmum); };
    }
    kartuAset('lambang', 'Lambang kartu'); kartuAset('ttd', 'Tanda tangan');
    if (KOM.kartuLogo) KOM.kartuLogo(el);
  }
};

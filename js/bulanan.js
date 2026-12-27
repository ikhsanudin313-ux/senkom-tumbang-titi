/* Laporan Bulanan: materi bulanan berbentuk slide (sampul, agenda, instruksi, kegiatan, kejadian, penutup).
   Diisi otomatis dari Kegiatan + Dokumentasi bulan itu, lalu bisa disunting pengurus. Cetak ke PDF lewat dialog cetak peramban. */
'use strict';
var BULAN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var lbThumb = Promise.resolve();
function bulanIni() { return hariIni().slice(0, 7); }
function bulanSah(b) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(b || '')); }
function bulanPanjang(b) { var m = String(b).match(/^(\d{4})-(\d\d)$/); return m ? BULAN_P[m[2] - 1] + ' ' + m[1] : String(b); }
function tglPanjang(s) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)/); return m ? (+m[3]) + ' ' + BULAN_P[m[2] - 1] + ' ' + m[1] : String(s || ''); }
function baris(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }

function butirDariKegiatan(k) {
  return { b: 2, kid: k.id, nf: 3, judul: k.nama, tgl: tglPanjang(k.tanggal) + (k.jam ? ', ' + k.jam + ' WIB' : ''), uraian: String(k.deskripsi || '').trim().slice(0, 600) };
}
function laporanBawaan(d) {
  var bln = d.daftar.filter(function (k) { return String(k.tanggal).slice(0, 7) === d.bulan; });
  return {
    judul: 'LAPORAN KEGIATAN', subjudul: 'SENKOM MITRA POLRI', wilayah: INFO.s('nama1').replace(/^SENKOM\s*/i, '') + ' ' + INFO.s('nama2'),
    bagian: ['Instruksi & Himbauan', 'Kegiatan Pengurus', 'Kegiatan Regu'], instruksi: '',
    item: bln.map(butirDariKegiatan), kejadian: {},
    penutup: 'Pengurus Senkom Mitra Polri ' + INFO.judul().replace(/^Senkom\s*/i, '') + '\nTerima Kasih\nالحمد لله جزاكم الله خيرا\nوالسلام عليكم ورحمة الله وبركاته'
  };
}
function susunLaporan(d) {
  var b = laporanBawaan(d), l = d.lap;
  if (!l) return b;
  return {
    judul: (l.judul && l.judul !== 'MATERI') ? l.judul : b.judul, subjudul: l.subjudul || b.subjudul, wilayah: l.wilayah || b.wilayah,
    bagian: [0, 1, 2].map(function (i) { return (l.bagian || [])[i] || b.bagian[i]; }),
    instruksi: l.instruksi || '', item: l.item || [], kejadian: l.kejadian || {}, penutup: l.penutup != null ? l.penutup : b.penutup
  };
}

/* ---------- slide ---------- */
function slide(kelas, isi) {
  return '<section class="slide ' + kelas + '"><div class="logo"><img data-logo src="' + LOGO.src() + '" alt=""><svg class="lt" viewBox="0 0 220 100" aria-label="SENKOM MITRA POLRI TUMBANG TITI"><text x="0" y="40" font-size="46" textLength="220" lengthAdjust="spacingAndGlyphs">SENKOM</text><text x="0" y="68" font-size="27" textLength="220" lengthAdjust="spacingAndGlyphs">MITRA POLRI</text><text x="0" y="94" font-size="19" textLength="220" lengthAdjust="spacing">' + h(INFO.s('nama2')) + '</text></svg></div><div class="k">' + isi + '</div></section>';
}
function hex(n) { return '<span class="hex">MATERI<b>' + n + '</b></span>'; }
function paragraf(t) { return baris(t).map(function (x) { return '<p>' + h(x) + '</p>'; }).join(''); }
function slideKejadian(L, bulan) {
  var k = L.kejadian || {}, bl = [];
  if (k.kb_jumlah) bl.push('Kebencanaan sebanyak ' + k.kb_jumlah + ' kejadian' + (k.kb_jenis ? ', meliputi ' + k.kb_jenis : '') + (k.kb_lokasi ? ' yang terjadi di ' + k.kb_lokasi : '') + '.');
  if (k.lk_jumlah) bl.push('Kecelakaan lalu lintas sebanyak ' + k.lk_jumlah + ' kejadian' + (k.lk_meninggal && k.lk_meninggal !== '0' ? ', dengan ' + k.lk_meninggal + ' warga meninggal dunia' : '') + (k.lk_lokasi ? ' yang terjadi di ' + k.lk_lokasi : '') + '.');
  if (!bl.length && !k.penanganan && !k.himbauan) return '';
  return slide('kjd', '<h2>LAPORAN KEBENCANAAN DAN KEJADIAN</h2>' +
    (bl.length ? '<p>Pada bulan ' + h(bulanPanjang(bulan).split(' ')[0]) + ' data yang kami terima yaitu:</p><ul>' + bl.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul>' : '') +
    (k.penanganan ? '<p>' + h(k.penanganan) + '</p>' : '') + (k.himbauan ? '<p class="him"><b>Himbauan:</b> ' + h(k.himbauan) + '</p>' : ''));
}
function slideButir(x, d) {
  var ids = x.kid && x.nf > 0 ? (d.foto[x.kid] || []).slice(0, x.nf) : [], uraian = baris(x.uraian).filter(function (t) { return !/^(Lokasi|Penanggung jawab|Peserta)\s*:/i.test(t); }).join('\n');
  return slide('butir' + (uraian.length > 400 ? ' pj' : ''), '<h2>' + h(x.judul) + '</h2>' + (x.tgl ? '<div class="tg">' + h(x.tgl) + '</div>' : '') +
    '<div class="ur">' + paragraf(uraian) + '</div>' +
    (ids.length ? '<div class="fotos n' + ids.length + '">' + ids.map(function (i) { return '<div class="ph" data-th="' + h(i) + '"></div>'; }).join('') + '</div>' : ''));
}
function bangunSlide(d) {
  var L = susunLaporan(d), s = [], tutup = baris(L.penutup);
  var lines = baris(L.instruksi), b2 = L.item.filter(function (x) { return x.b !== 3; }), b3 = L.item.filter(function (x) { return x.b === 3; });
  var kj = slideKejadian(L, d.bulan);
  var bagian = [];
  if (lines.length) bagian.push([L.bagian[0], 'ins']);
  if (b2.length || kj) bagian.push([L.bagian[1], 'peng']);
  if (b3.length) bagian.push([L.bagian[2], 'regu']);
  s.push(slide('sampul', '<img class="lg" data-logo src="' + LOGO.src() + '" alt=""><h1>' + h(L.judul) + '</h1><h2>' + h(L.subjudul) + '</h2><div class="gar"></div><p class="wil">' + h(L.wilayah) + '</p><p class="bln">' + h(bulanPanjang(d.bulan)) + '</p>'));
  bagian.forEach(function (b) {
    if (b[1] === 'ins') {
      for (var i = 0; i < lines.length; i += 7) s.push(slide('ins', '<h2>' + h(b[0]) + '</h2><ul>' + lines.slice(i, i + 7).map(function (x) { return '<li>' + h(x.replace(/^[-•*]\s*/, '')) + '</li>'; }).join('') + '</ul>'));
    } else if (b[1] === 'peng') { b2.forEach(function (x) { s.push(slideButir(x, d)); }); if (kj) s.push(kj); }
    else b3.forEach(function (x) { s.push(slideButir(x, d)); });
  });
  s.push(slide('penutup', '<img class="lg" data-logo src="' + LOGO.src() + '" alt="">' + (tutup[0] ? '<p class="nm">' + h(tutup[0]) + '</p>' : '') + (tutup[1] ? '<h2>' + h(tutup[1]) + '</h2>' : '') + tutup.slice(2).map(function (x) { return '<p class="ar" dir="auto">' + h(x) + '</p>'; }).join('')));
  return s;
}

/* ---------- halaman ---------- */
function bulanQ(q) { return bulanSah(q.bulan) ? q.bulan : bulanIni(); }
HAL.bulanan = {
  muat: function (q) { return [['lapbul.data', { bulan: bulanQ(q) }]]; },
  gambar: function (el, d, q) {
    d = d[0]; var p = Sesi.pengurus(), tampil = p || d.ada;
    el.classList.add('lb');
    var tag = d.ada ? '<span class="tag ' + (d.status === 'Final' ? 'ok' : 'warn') + '">' + h(d.status) + '</span>' : '<span class="tag off">Belum disimpan</span>';
    var s = tampil ? bangunSlide(d) : [];
    el.innerHTML = '<style>@page{size:338.67mm 190.5mm;margin:0}</style><div class="cetak-hilang stack"><div class="row between"><div class="row"><input class="in" type="month" id="bln" value="' + h(d.bulan) + '" style="width:auto" aria-label="Bulan laporan">' + (p ? tag : '') + '</div>' +
      '<div class="row">' + (p ? '<button class="btn" data-a="ubah">Ubah isi</button>' : '') + (tampil ? '<button class="btn utama" data-a="cetak">' + ik('file') + ' Cetak / PDF</button>' : '') + '</div></div>' +
      (p && !d.ada ? '<div class="card small muted">Ini pratinjau otomatis dari kegiatan bulan ' + h(bulanPanjang(d.bulan)) + '. Ketuk <b>Ubah isi</b> untuk melengkapi (instruksi, kejadian, penutup) lalu simpan.</div>' : '') +
      (d.ada && d.diubah ? '<div class="muted small">Terakhir disimpan oleh ' + h(d.oleh) + ' · ' + tgl(d.diubah) + '</div>' : '') +
      (tampil ? '<div class="muted small">Untuk PDF: ketuk Cetak, pilih "Simpan sebagai PDF", dan matikan opsi header/footer.</div>' : '') + '</div>' +
      (tampil ? '<div class="deck">' + s.join('') + '</div>' : '<div class="card">' + kosong('Laporan bulan ' + bulanPanjang(d.bulan) + ' belum diterbitkan oleh pengurus.') + '</div>');
    $('#bln', el).onchange = function () { if (bulanSah(this.value)) location.hash = '#/bulanan?bulan=' + this.value; };
    aksiKlik(el, {
      cetak: function (id, b) { var t = b.innerHTML; b.disabled = true; b.textContent = 'Menyiapkan foto…'; lbThumb.then(function () { b.disabled = false; b.innerHTML = t; window.print(); }); },
      ubah: function () { formLaporan(d); }
    });
  },
  setelah: function (el) {
    var kotak = $$('.ph[data-th]', el);
    lbThumb = muatThumb(el, kotak.map(function (x) { return x.getAttribute('data-th'); })).then(function () { return fotoPenuh(el, kotak); });
  }
};

/* Ganti thumbnail dengan foto resolusi penuh (HD), 3 sekaligus. Foto disimpan di cache selama sesi. */
function fotoPenuh(el, kotak, prog) {
  var antre = kotak.slice(), selesai = 0, jalan = [0, 1, 2].map(function () {
    return (function lanjut() {
      var x = antre.shift(); if (!x || !el.isConnected) return Promise.resolve();
      return ambilBerkas('dok', x.getAttribute('data-th')).then(function (f) {
        return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = f.url; }).then(function () { if (x.isConnected) x.innerHTML = '<img alt="" src="' + f.url + '">'; if (prog) prog(++selesai, kotak.length); });
      }, function () { if (prog) prog(++selesai, kotak.length); }).then(lanjut);
    })();
  });
  return Promise.all(jalan);
}

/* ---------- laporan tahunan (Januari - Desember) ---------- */
var BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function bangunTahun(d, foto) {
  var keg = d.kegiatan.slice().sort(function (a, b) { return String(a.tanggal) < String(b.tanggal) ? -1 : 1; }), s = [], per = BLN3.map(function () { return 0; });
  keg.forEach(function (k) { per[+String(k.tanggal).slice(5, 7) - 1]++; });
  var mx = Math.max.apply(null, per.concat([1])), tutup = baris('Pengurus Senkom Mitra Polri ' + INFO.judul().replace(/^Senkom\s*/i, '') + '\nTerima Kasih\nالحمد لله جزاكم الله خيرا\nوالسلام عليكم ورحمة الله وبركاته');
  s.push(slide('sampul', '<img class="lg" data-logo src="' + LOGO.src() + '" alt=""><h1>LAPORAN TAHUNAN</h1><h2>SENKOM MITRA POLRI</h2><div class="gar"></div><p class="wil">REG. TUMBANG TITI</p><p class="bln">Tahun ' + h(d.tahun) + '</p>'));
  s.push(slide('rks', '<h2>RINGKASAN KEGIATAN ' + h(d.tahun) + '</h2><div class="rg"><div><b>' + keg.length + '</b><span>Total kegiatan</span></div><div><b>' + d.anggota + '</b><span>Anggota aktif</span></div><div><b>' + d.peserta + '</b><span>Total kehadiran</span></div><div><b>' + d.dokumentasi + '</b><span>Berkas dokumentasi</span></div></div>' +
    '<div class="b12">' + per.map(function (n, i) { return '<div><s>' + (n || '') + '</s><i style="height:' + Math.round(n / mx * 70) + '%"></i><span>' + BLN3[i] + '</span></div>'; }).join('') + '</div>'));
  keg.forEach(function (k) { s.push(slideButir(butirDariKegiatan(k), { foto: foto })); });
  s.push(slide('penutup', '<img class="lg" data-logo src="' + LOGO.src() + '" alt="">' + '<p class="nm">' + h(tutup[0]) + '</p><h2>' + h(tutup[1]) + '</h2>' + tutup.slice(2).map(function (x) { return '<p class="ar" dir="auto">' + h(x) + '</p>'; }).join('')));
  return s;
}
HAL.laporan = {
  muat: function (q) { var t = /^\d{4}$/.test(q.tahun || '') ? q.tahun : ''; return [['laporan.data', t ? { tahun: t } : {}], ['lapbul.data', { bulan: (t || hariIni().slice(0, 4)) + '-01' }]]; },
  gambar: function (el, d) {
    var foto = d[1].foto; d = d[0]; el.classList.add('lb');
    el.innerHTML = '<style>@page{size:338.67mm 190.5mm;margin:0}</style><div class="cetak-hilang stack"><div class="row between"><select class="in" id="th" style="width:auto" aria-label="Tahun">' + d.daftarTahun.map(function (t) { return '<option' + (t === d.tahun ? ' selected' : '') + '>' + h(t) + '</option>'; }).join('') + '</select><div class="row"><button class="btn" data-a="excel">' + ik('down') + ' Ekspor Excel</button><button class="btn utama" data-a="cetak">' + ik('file') + ' Cetak / PDF</button></div></div>' +
      '<div class="muted small">Slide tersusun otomatis dari Januari sampai Desember. Untuk PDF: ketuk Cetak, pilih "Simpan sebagai PDF", dan matikan opsi header/footer.</div></div><div class="deck">' + bangunTahun(d, foto).join('') + '</div>';
    $('#th', el).onchange = function () { location.hash = '#/laporan?tahun=' + this.value; };
    aksiKlik(el, {
      cetak: function (id, b) {
        var t = b.innerHTML; b.disabled = true; b.textContent = 'Menyiapkan foto…';
        lbThumb.then(function () { return fotoPenuh(el, $$('.ph[data-th]', el), function (n, total) { b.textContent = 'Menyiapkan foto ' + n + '/' + total; }); }).then(function () { b.disabled = false; b.innerHTML = t; window.print(); });
      },
      excel: function () {
        unduh(xlsx('Laporan ' + d.tahun, [['LAPORAN TAHUNAN ' + d.tahun + ' - ' + INFO.nama() + ''], ['Total kegiatan', d.kegiatan.length], ['Anggota aktif', d.anggota], ['Total kehadiran', d.peserta], [], ['Tanggal', 'Nama kegiatan', 'Jenis', 'Lokasi', 'Penanggung jawab', 'Peserta', 'Dokumentasi']].concat(d.kegiatan.map(function (k) { return [k.tanggal, k.nama, k.jenis, k.lokasi, k.pj, +k.peserta || 0, k.dok]; }))), 'Laporan-Senkom-' + d.tahun + '.xlsx');
      }
    });
  },
  setelah: function (el) { lbThumb = muatThumb(el, $$('[data-th]', el).map(function (x) { return x.getAttribute('data-th'); })); }
};

/* ---------- editor ---------- */
function opsi(daftar, pilih) { return daftar.map(function (o) { var x = Array.isArray(o) ? o : [o, o]; return '<option value="' + h(x[0]) + '"' + (String(x[0]) === String(pilih) ? ' selected' : '') + '>' + h(x[1]) + '</option>'; }).join(''); }
function isian(label, nama, nilaiAwal, panjang) { return '<label class="f">' + h(label) + '<input class="in" name="' + nama + '" value="' + h(nilaiAwal) + '" maxlength="' + (panjang || 500) + '"></label>'; }
function kartuButir(x, L, d) {
  var kg = [['', '(tanpa kegiatan tertaut)']].concat(d.daftar.map(function (k) { return [k.id, tglPanjang(k.tanggal).slice(0, -5) + ' · ' + k.nama]; }));
  return '<div class="card kbutir stack"><div class="row between"><b>Butir kegiatan</b><button type="button" class="ikon" data-a="hapus" aria-label="Hapus butir">' + ik('x') + '</button></div>' +
    '<div class="g2x"><label class="f">Bagian<select class="in" data-f="b">' + opsi([[2, L.bagian[1]], [3, L.bagian[2]]], x.b) + '</select></label>' +
    '<label class="f">Jumlah foto<select class="in" data-f="nf">' + opsi([0, 1, 2, 3], x.nf) + '</select></label></div>' +
    '<label class="f">Ambil dari kegiatan<select class="in" data-f="kid">' + opsi(kg, x.kid) + '</select></label>' +
    '<label class="f">Judul<input class="in" data-f="judul" maxlength="120" value="' + h(x.judul) + '"></label>' +
    '<label class="f">Tanggal / waktu (teks bebas)<input class="in" data-f="tgl" maxlength="60" value="' + h(x.tgl) + '"></label>' +
    '<label class="f">Uraian<textarea class="in" data-f="uraian" rows="4" maxlength="600">' + h(x.uraian) + '</textarea></label></div>';
}
function formLaporan(d) {
  var L = susunLaporan(d), k = L.kejadian || {};
  var el = lapis('Ubah isi laporan ' + bulanPanjang(d.bulan),
    '<form class="stack">' + isian('Judul sampul', 'judul', L.judul, 80) + isian('Subjudul', 'subjudul', L.subjudul, 120) + isian('Wilayah', 'wilayah', L.wilayah, 120) +
    '<div class="card stack"><b>Nama bagian</b>' + isian('Bagian 1', 'b0', L.bagian[0], 80) + isian('Bagian 2', 'b1', L.bagian[1], 80) + isian('Bagian 3', 'b2', L.bagian[2], 80) + '</div>' +
    '<label class="f">Instruksi &amp; himbauan (satu butir per baris)<textarea class="in" name="instruksi" rows="6" maxlength="4000">' + h(L.instruksi) + '</textarea></label>' +
    '<h4>Kegiatan</h4><div class="stack" id="bt">' + L.item.map(function (x) { return kartuButir(x, L, d); }).join('') + '</div>' +
    '<div class="row"><button type="button" class="btn" data-a="tambah">+ Tambah butir</button><button type="button" class="btn" data-a="bulanini">+ Kegiatan bulan ini yang belum ada</button></div>' +
    '<h4>Laporan kejadian</h4><div class="g2x">' + isian('Jumlah kejadian bencana', 'kb_jumlah', k.kb_jumlah || '', 20) + isian('Jenis (banjir, longsor, dll.)', 'kb_jenis', k.kb_jenis || '') + '</div>' + isian('Lokasi kejadian bencana', 'kb_lokasi', k.kb_lokasi || '') +
    '<div class="g2x">' + isian('Jumlah kecelakaan lalu lintas', 'lk_jumlah', k.lk_jumlah || '', 20) + isian('Korban meninggal dunia', 'lk_meninggal', k.lk_meninggal || '', 20) + '</div>' + isian('Lokasi kecelakaan', 'lk_lokasi', k.lk_lokasi || '') +
    '<label class="f">Penanganan<textarea class="in" name="penanganan" rows="2" maxlength="500">' + h(k.penanganan || '') + '</textarea></label>' +
    '<label class="f">Himbauan<textarea class="in" name="himbauan" rows="3" maxlength="500">' + h(k.himbauan || '') + '</textarea></label>' +
    '<label class="f">Penutup (baris 1 instansi, baris 2 ucapan, baris berikutnya salam)<textarea class="in" name="penutup" rows="4" maxlength="600">' + h(L.penutup) + '</textarea></label>' +
    '<label class="f">Status<select class="in" name="status">' + opsi([['Draf', 'Draf (hanya pengurus)'], ['Final', 'Final (terlihat oleh semua anggota)']], d.status === 'Final' ? 'Final' : 'Draf') + '</select></label>' +
    '<div class="galat" role="alert"></div><button class="btn utama blok" type="submit">Simpan laporan</button></form>', true);
  el.classList.add('lebar');
  var form = $('form', el), bt = $('#bt', el);
  function jumlah() { return $$('.kbutir', bt).length; }
  function tambah(x) { if (jumlah() >= 40) { toast('Maksimal 40 butir.', true); return; } bt.insertAdjacentHTML('beforeend', kartuButir(x, L, d)); form.dataset.kotor = '1'; }
  aksiKlik(form, {
    tambah: function () { tambah({ b: 2, kid: '', nf: 0, judul: '', tgl: '', uraian: '' }); },
    bulanini: function () {
      var ada = $$('[data-f=kid]', bt).map(function (s) { return s.value; }), n = 0;
      d.daftar.forEach(function (kg) { if (ada.indexOf(kg.id) < 0) { tambah(butirDariKegiatan(kg)); n++; } });
      toast(n ? n + ' kegiatan ditambahkan.' : 'Semua kegiatan bulan ini sudah ada.');
    },
    hapus: function (id, b) { b.closest('.kbutir').remove(); }
  });
  bt.addEventListener('change', function (e) {
    if (!e.target.matches('[data-f=kid]')) return;
    var kg = d.daftar.filter(function (x) { return x.id === e.target.value; })[0], c = e.target.closest('.kbutir'); if (!kg) return;
    var x = butirDariKegiatan(kg);
    ['judul', 'tgl', 'uraian'].forEach(function (f) { var i = $('[data-f=' + f + ']', c); if (!i.value.trim()) i.value = x[f]; });
  });
  kirimForm(form, function (v) {
    var item = $$('.kbutir', bt).map(function (c) {
      function g(f) { return $('[data-f=' + f + ']', c).value; }
      return { b: +g('b'), kid: g('kid'), nf: +g('nf'), judul: g('judul').trim(), tgl: g('tgl').trim(), uraian: g('uraian').trim() };
    }).filter(function (x) { return x.judul || x.uraian; });
    var data = { judul: v.judul, subjudul: v.subjudul, wilayah: v.wilayah, bagian: [v.b0, v.b1, v.b2], instruksi: v.instruksi, item: item, penutup: v.penutup, kejadian: {} };
    ['kb_jumlah', 'kb_jenis', 'kb_lokasi', 'lk_jumlah', 'lk_meninggal', 'lk_lokasi', 'penanganan', 'himbauan'].forEach(function (n) { data.kejadian[n] = v[n]; });
    return T('lapbul.simpan', { bulan: d.bulan, status: v.status, data: data }).then(function () { tutupLapis(); toast('Laporan tersimpan'); Router.render(true); });
  });
}

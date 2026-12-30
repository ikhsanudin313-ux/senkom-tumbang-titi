/* Halaman-halaman aplikasi. Setiap halaman: muat(q) → data yang dibutuhkan, gambar(el, data, q). */
'use strict';
var SATUAN = ['Tumbang Titi', 'Sungai Melayu Rayak', 'Pemahan', 'Nanga Tayap'];
var WARNA = ['#1e3a5f', '#ffc641', '#455f87', '#adc8f5', '#795900', '#74777f'];
function tagStatus(s) { return '<span class="tag ' + (s === 'Aktif' ? 'ok' : s === 'Menunggu' ? 'warn' : 'off') + '">' + h(s) + '</span>'; }
function kosong(t) { return '<div class="kosong">' + h(t) + '</div>'; }
function stat(label, angka, ikon, tautan) { return '<' + (tautan ? 'a href="' + tautan + '"' : 'div') + ' class="card stat"><div class="row"><span>' + h(label) + '</span>' + ik(ikon) + '</div><b>' + h(angka) + '</b></' + (tautan ? 'a' : 'div') + '>'; }
function chips(daftar, aktif) { return '<div class="row" data-chips>' + daftar.map(function (c) { return '<button type="button" class="chip' + (c[0] === aktif ? ' on' : '') + '" data-v="' + h(c[0]) + '">' + h(c[1]) + '</button>'; }).join('') + '</div>'; }
function saatChip(el, fn) { var w = $('[data-chips]', el); w.onclick = function (e) { var b = e.target.closest('[data-v]'); if (!b) return; $$('.chip', w).forEach(function (c) { c.classList.toggle('on', c === b); }); fn(b.getAttribute('data-v')); }; }
function aksiKlik(el, peta) { el.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (b && el.contains(b) && peta[b.getAttribute('data-a')]) { e.preventDefault(); peta[b.getAttribute('data-a')](b.getAttribute('data-id'), b); } }); }
function cari(daftar, id) { return daftar.filter(function (x) { return x.id === id; })[0]; }
function grafikBulan(per, sorot) {
  var maks = Math.max.apply(null, per.concat(1));
  return '<div class="batang" role="img" aria-label="Jumlah kegiatan per bulan: ' + per.map(function (n, i) { return BULAN[i] + ' ' + n; }).join(', ') + '">' + per.map(function (n, i) { return '<div class="' + (sorot && n === maks && n ? 'puncak' : '') + '"><span>' + (n || '') + '</span><i style="height:' + Math.round(n / maks * 80) + '%"></i><span>' + BULAN[i] + '</span></div>'; }).join('') + '</div>';
}
function barisKegiatan(k) { return '<a class="row" style="display:flex;flex-wrap:nowrap" href="#/dokumentasi?id=' + h(k.id) + '"><span class="av">' + h(k.tanggal.slice(8)) + '</span><span class="grow"><b>' + h(k.nama) + '</b><br><span class="muted small">' + tgl(k.tanggal) + (k.jam ? ' · ' + h(k.jam) + ' WIB' : '') + ' · ' + h(k.lokasi) + '</span></span></a>'; }
/* form dalam laci/modal yang menyimpan lewat T() */
function formSimpan(judul, daftar, data, aksi, laci, tambahan) {
  var el = lapis(judul, formHtml(daftar, data, 'Simpan', tambahan), laci);
  kirimForm($('form', el), function (v) {
    if (data && data.id) v.id = data.id;
    return T(aksi, v).then(function () { tutupLapis(); toast('Tersimpan'); Router.render(true); });
  });
  return el;
}
function yakin(judul, teks, tombol, fn) {
  var el = lapis(judul, '<p>' + h(teks) + '</p><div class="galat"></div><button class="btn bahaya" id="ya">' + h(tombol) + '</button><button class="btn" data-tutup>Batal</button>');
  $('#ya', el).onclick = function () { var b = this; b.disabled = true; b.textContent = 'Memproses…'; fn().then(function () { tutupLapis(); Router.render(true); }, function (e) { $('.galat', el).textContent = e.message; b.disabled = false; b.textContent = tombol; }); };
}

/* ---------- berkas ---------- */
function keB64(blob) { return new Promise(function (ok, gagal) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = gagal; r.readAsDataURL(blob); }); }
function dariB64(b64, mime) { var s = atob(b64), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: mime }); }
function unduh(blob, nama) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
function kecilkan(file, maks, mutu) {
  return new Promise(function (ok, gagal) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = Math.min(1, maks / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob(function (b) { b ? ok(b) : gagal(new Error('Gambar tidak bisa diproses.')); }, 'image/jpeg', mutu);
    };
    img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Berkas gambar rusak: ' + file.name)); };
    img.src = url;
  });
}
var urlBerkas = {};
function ambilBerkas(jenis, id) {
  var k = jenis + id;
  if (!urlBerkas[k]) urlBerkas[k] = API.panggil('berkas.ambil', { jenis: jenis, id: id }).then(function (f) { var b = dariB64(f.b64, f.mime); return { blob: b, url: URL.createObjectURL(b), nama: f.nama }; }, function (e) { delete urlBerkas[k]; throw e; });
  return urlBerkas[k];
}
function putarAudio(jenis, id, tombol, sesudah) {
  tombol.disabled = true; tombol.textContent = 'Memuat audio…';
  ambilBerkas(jenis, id).then(function (f) {
    var a = document.createElement('audio'); a.controls = true; a.src = f.url; tombol.replaceWith(a); a.play().catch(function () { }); if (sesudah) sesudah();
  }, function (e) { tombol.disabled = false; tombol.textContent = 'Putar audio'; galatUmum(e); });
}
/* perekam suara: maks. 2 menit */
function Perekam(el, selesai) {
  var rec, stream, t0, timer, self = this;
  el.innerHTML = '<div class="row" style="justify-content:center"><button type="button" class="btn emas" data-rek>' + ik('mic') + 'Mulai rekam</button><b data-jam>0:00</b><span class="muted small">maks. 2:00</span></div><div data-hasil></div>';
  var tombol = $('[data-rek]', el), jam = $('[data-jam]', el);
  function hentikan() { if (rec && rec.state === 'recording') rec.stop(); clearInterval(timer); if (stream) stream.getTracks().forEach(function (x) { x.stop(); }); }
  this.hentikan = function () { if (rec) rec.onstop = null; hentikan(); };
  tombol.onclick = function () {
    if (rec && rec.state === 'recording') return hentikan();
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Perangkat ini tidak mendukung perekaman.', true);
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s;
      var tipe = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].filter(function (m) { return MediaRecorder.isTypeSupported(m); })[0];
      rec = new MediaRecorder(s, tipe ? { mimeType: tipe, audioBitsPerSecond: 32000 } : {});
      var potong = [];
      rec.ondataavailable = function (e) { potong.push(e.data); };
      rec.onstop = function () {
        var durasi = Math.max(1, Math.round((Date.now() - t0) / 1000)), mime = (rec.mimeType || 'audio/webm').split(';')[0], blob = new Blob(potong, { type: mime });
        tombol.innerHTML = ik('mic') + 'Rekam ulang';
        $('[data-hasil]', el).innerHTML = '<audio controls src="' + URL.createObjectURL(blob) + '"></audio>';
        selesai({ blob: blob, mime: mime, durasi: durasi });
      };
      rec.start(); t0 = Date.now(); selesai(null); $('[data-hasil]', el).innerHTML = '';
      tombol.innerHTML = ik('stop') + 'Berhenti';
      timer = setInterval(function () { var d = Math.floor((Date.now() - t0) / 1000); jam.textContent = Math.floor(d / 60) + ':' + ('0' + d % 60).slice(-2); if (d >= 120) hentikan(); }, 250);
    }, function () { toast('Izin mikrofon ditolak. Izinkan lewat pengaturan browser.', true); });
  };
}

/* ---------- ZIP (tanpa kompresi) & XLSX ---------- */
var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function zip(berkas, mime) {
  var enc = new TextEncoder(), bagian = [], pusat = [], offset = 0;
  function kepala(n) { var b = new DataView(new ArrayBuffer(n)), i = 0; return { d: b, u2: function (v) { b.setUint16(i, v, true); i += 2; return this; }, u4: function (v) { b.setUint32(i, v, true); i += 4; return this; } }; }
  berkas.forEach(function (f) {
    var nama = enc.encode(f[0]), isi = typeof f[1] === 'string' ? enc.encode(f[1]) : f[1], c = 0xffffffff;
    for (var i = 0; i < isi.length; i++) c = CRC[(c ^ isi[i]) & 255] ^ (c >>> 8);
    c = (c ^ 0xffffffff) >>> 0;
    var l = kepala(30).u4(0x04034b50).u2(20).u2(0x800).u2(0).u4(0x00210000).u4(c).u4(isi.length).u4(isi.length).u2(nama.length).u2(0);
    pusat.push(kepala(46).u4(0x02014b50).u2(20).u2(20).u2(0x800).u2(0).u4(0x00210000).u4(c).u4(isi.length).u4(isi.length).u2(nama.length).u2(0).u2(0).u2(0).u2(0).u4(0).u4(offset).d, nama);
    bagian.push(l.d, nama, isi); offset += 30 + nama.length + isi.length;
  });
  var besar = pusat.reduce(function (n, x) { return n + x.byteLength; }, 0);
  return new Blob(bagian.concat(pusat, [kepala(22).u4(0x06054b50).u2(0).u2(0).u2(berkas.length).u2(berkas.length).u4(besar).u4(offset).u2(0).d]), { type: mime || 'application/zip' });
}
function xlsx(namaLembar, baris) {
  var x = function (v) { return h(String(v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')); };
  var sel = function (v) { return typeof v === 'number' ? '<c><v>' + v + '</v></c>' : '<c t="inlineStr"><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; };
  var NS = 'http://schemas.openxmlformats.org/', kepala = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return zip([
    ['[Content_Types].xml', kepala + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels', kepala + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', kepala + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships"><sheets><sheet name="' + x(namaLembar) + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels', kepala + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + NS + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml', kepala + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><cols><col min="1" max="1" width="14" customWidth="1"/><col min="2" max="6" width="28" customWidth="1"/></cols><sheetData>' + baris.map(function (r) { return '<row>' + r.map(sel).join('') + '</row>'; }).join('') + '</sheetData></worksheet>']
  ], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}

/* ================= DASHBOARD ================= */
HAL.dashboard = {
  muat: function () { return [['dash.data', {}]]; },
  gambar: function (el, d) {
    d = d[0];
    el.innerHTML = (Sesi.boot && Sesi.boot.akunMenunggu ? '<a class="card" href="#/akun" style="display:block;border-left:4px solid var(--gold)"><b>' + Sesi.boot.akunMenunggu + ' pendaftaran akun menunggu persetujuan</b><br><span class="muted small">Ketuk untuk meninjau di Manajemen Akun.</span></a>' : '') + '<div class="hero"><div><small>Pusat Komando Operasional</small><h1>Selamat datang, ' + h(Sesi.me.nama) + '</h1><p>' + tgl(hariIni()) + '</p></div><div class="row">' +
      (Sesi.pengurus() ? '<a class="btn emas" href="#/kegiatan">' + ik('plus') + 'Catat Kegiatan</a>' : '') + '<a class="btn" href="#/suara">' + ik('mic') + 'Pesan Suara</a></div></div>' +
      '<div class="g4">' + stat('Anggota aktif', d.anggota, 'users', '#/anggota') + stat('Kegiatan ' + d.tahun, d.kegiatan, 'cal', '#/kegiatan') + stat('Informasi terbaru', d.info.length, 'mega', '#/informasi') + stat('Suara belum didengar', d.belumDibaca, 'mic', '#/suara') + '</div>' +
      '<div class="dua"><div class="stack"><div class="card"><h3>Kegiatan per bulan · ' + d.tahun + '</h3>' + grafikBulan(d.perBulan) + '</div>' +
      '<div class="card stack"><h3>Jenis kegiatan</h3>' + (d.perJenis.length ? d.perJenis.map(function (j) { var p = Math.round(j.jumlah / d.kegiatan * 100); return '<div><div class="row between"><span>' + h(j.jenis) + '</span><span class="muted">' + j.jumlah + ' · ' + p + '%</span></div><div class="prog"><i style="width:' + p + '%"></i></div></div>'; }).join('') : kosong('Belum ada kegiatan tahun ini.')) + '</div></div>' +
      '<div class="stack"><div class="card"><h3>Kegiatan mendatang</h3><div class="daftar">' + (d.mendatang.map(barisKegiatan).join('') || kosong('Tidak ada agenda.')) + '</div></div>' +
      '<div class="card"><h3>Informasi terbaru</h3><div class="daftar">' + (d.info.map(function (i) { return '<a href="#/informasi" style="display:block"><b>' + h(i.judul) + '</b><br><span class="muted small">' + tgl(i.tgl) + '</span></a>'; }).join('') || kosong('Belum ada informasi.')) + '</div></div></div></div>';
  }
};

/* ================= KEPENGURUSAN ================= */
var JABATAN = ['Ketua', 'Wakil Ketua', 'Sekretaris', 'Wakil Sekretaris', 'Bendahara', 'Koordinator Operasional', 'Koordinator Komunikasi', 'Koordinator Humas'];
function formPengurus(data) {
  formSimpan(data ? 'Ubah pengurus' : 'Tambah pengurus', [['nama', 'Nama lengkap', 'text', 0, 1], ['jabatan', 'Jabatan', 'text', JABATAN, 1], ['periode', 'Periode (mis. 2026-2030)', 'text', 0, 1], ['no_hp', 'No. HP', 'tel'], ['email', 'Email', 'email'], ['alamat', 'Alamat', 'textarea'], ['status', 'Status', 'select', ['Aktif', 'Demisioner']]], data, 'pengurus.simpan', true);
}
HAL.pengurus = {
  muat: function () { return [['pengurus.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], periode = semua.map(function (x) { return x.periode; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var pilih = periode.indexOf(Router.ingat.periode) > -1 ? Router.ingat.periode : periode[0];
    function urutan(x) { var i = JABATAN.indexOf(x.jabatan); return i < 0 ? 99 : i; }
    el.innerHTML = '<div class="row between"><div class="row">' + (periode.length ? '<select class="in" id="periode" style="width:auto" aria-label="Periode">' + periode.map(function (p) { return '<option' + (p === pilih ? ' selected' : '') + '>' + h(p) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
      (Sesi.pengatur() ? '<button class="btn emas" data-a="tambah">' + ik('plus') + 'Tambah Pengurus</button>' : '') + '</div><div id="grup" class="stack"></div>';
    function gambarGrup() {
      var r = semua.filter(function (x) { return x.periode === pilih; }).sort(function (a, b) { return urutan(a) - urutan(b); });
      var grup = [['Pimpinan', /^(Wakil )?Ketua/], ['Sekretariat & Keuangan', /Sekretaris|Bendahara/], ['Koordinator & Bidang', /./]], sisa = r;
      $('#grup', el).innerHTML = r.length ? grup.map(function (g) {
        var a = sisa.filter(function (x) { return g[1].test(x.jabatan); }); sisa = sisa.filter(function (x) { return a.indexOf(x) < 0; });
        return a.length ? '<h3>' + g[0] + '</h3><div class="g3">' + a.map(function (x) { return '<button class="card orang" data-a="lihat" data-id="' + h(x.id) + '" style="text-align:left;cursor:pointer"><span class="av">' + inisial(x.nama) + '</span><span class="grow"><b>' + h(x.nama) + '</b><br><span class="muted">' + h(x.jabatan) + '</span></span></button>'; }).join('') + '</div>' : '';
      }).join('') : '<div class="card">' + kosong('Belum ada data pengurus.') + '</div>';
    }
    gambarGrup();
    if ($('#periode', el)) $('#periode', el).onchange = function () { pilih = Router.ingat.periode = this.value; gambarGrup(); };
    aksiKlik(el, {
      tambah: function () { formPengurus(); },
      lihat: function (id) {
        var x = cari(semua, id);
        var p = lapis('Detail pengurus', '<div class="orang"><span class="av">' + inisial(x.nama) + '</span><div><b>' + h(x.nama) + '</b><br><span class="muted">' + h(x.jabatan) + '</span></div></div><div class="daftar">' + [['Periode', x.periode], ['No. HP', x.no_hp], ['Email', x.email], ['Alamat', x.alamat], ['Status', x.status]].filter(function (f) { return f[1] !== undefined; }).map(function (f) { return '<div><span class="muted small">' + f[0] + '</span><br>' + h(f[1] || '-') + '</div>'; }).join('') + '</div>' + (Sesi.pengatur() ? '<button class="btn utama" id="ubah">' + ik('edit') + 'Ubah</button>' : ''), true);
        if ($('#ubah', p)) $('#ubah', p).onclick = function () { formPengurus(x); };
      }
    });
  }
};

/* ================= ANGGOTA ================= */
function formAnggota(data) {
  formSimpan(data ? 'Ubah anggota' : 'Tambah anggota', [['nama', 'Nama lengkap', 'text', 0, 1], ['nrp_nik', 'No. KTA / NIK', 'text', 0, 1], ['satuan', 'Kecamatan', 'text', SATUAN, 1], ['no_hp', 'No. HP', 'tel'], ['email', 'Email', 'email'], ['alamat', 'Alamat', 'textarea'], ['tgl_gabung', 'Tanggal bergabung', 'date'], ['status', 'Status', 'select', ['Aktif', 'Menunggu', 'Nonaktif']]], data || { tgl_gabung: hariIni() }, 'anggota.simpan', true);
}
function uraiCsv(t) {
  var pisah = (t.split('\n')[0].match(/;/g) || []).length > (t.split('\n')[0].match(/,/g) || []).length ? ';' : ',', baris = [], r = [], s = '', kutip = false;
  for (var i = 0; i < t.length; i++) {
    var c = t[i];
    if (kutip) { if (c === '"') { if (t[i + 1] === '"') { s += '"'; i++; } else kutip = false; } else s += c; }
    else if (c === '"') kutip = true;
    else if (c === pisah) { r.push(s); s = ''; }
    else if (c === '\n') { r.push(s.replace(/\r$/, '')); baris.push(r); r = []; s = ''; }
    else s += c;
  }
  if (s || r.length) { r.push(s.replace(/\r$/, '')); baris.push(r); }
  return baris.filter(function (x) { return x.join('').trim(); });
}
function imporAnggota() {
  var el = lapis('Impor anggota', '<p class="muted">Pilih berkas CSV (dari Excel: Simpan sebagai → CSV) dengan kolom <b>nama</b> dan <b>no_kta_nik</b>. Kolom lain: kecamatan, alamat, no_hp, email, tgl_gabung (tahun-bulan-hari), status.</p><button class="btn kecil" id="contoh">' + ik('down') + 'Unduh contoh CSV</button><label class="f">Berkas CSV<input class="in" type="file" id="csv" accept=".csv,text/csv"></label><label class="f">…atau tautan Google Spreadsheet lama (hanya dibaca)<input class="in" id="sumber" placeholder="https://docs.google.com/spreadsheets/d/…"></label><label class="row"><input type="checkbox" id="timpa"> Timpa data yang sudah ada</label><button class="btn" id="pindai">Pindai dulu (tanpa menyimpan)</button><div id="hasil"></div><div class="galat"></div><button class="btn utama" id="jalan" disabled>Jalankan impor</button>', true);
  var siap = null;
  $('#contoh', el).onclick = function () { unduh(new Blob(['\ufeffnama;no_kta_nik;kecamatan;no_hp;tgl_gabung\nBudi Santoso;610001;Tumbang Titi;081234567890;2026-01-15\n'], { type: 'text/csv' }), 'contoh-anggota.csv'); };
  el.addEventListener('change', function () { siap = null; $('#jalan', el).disabled = true; $('#hasil', el).innerHTML = ''; });
  function kirim(uji, tombol) {
    var f = $('#csv', el).files[0], sumber = $('#sumber', el).value.trim(), teks = tombol.textContent;
    $('.galat', el).textContent = '';
    if (!f && !sumber) { $('.galat', el).textContent = 'Pilih berkas atau tempel tautan.'; return; }
    tombol.disabled = true; tombol.textContent = 'Memproses…';
    (siap && !uji ? Promise.resolve(siap) : f ? f.text().then(function (t) { return { tabel: uraiCsv(t) }; }) : Promise.resolve({ sumber: sumber })).then(function (p) {
      p.uji = uji; p.timpa = $('#timpa', el).checked;
      return T('impor.anggota', p, uji ? { senyap: true, sesudah: [] } : {}).then(function (r) {
        siap = p; tombol.textContent = teks; tombol.disabled = false;
        if (!uji) { tutupLapis(); toast(r.ditambah + ' ditambahkan, ' + r.diperbarui + ' diperbarui'); return Router.render(true); }
        $('#hasil', el).innerHTML = '<div class="card"><b>Hasil pindai</b><br>Di sumber: ' + r.sumber + ' · Ditambah: ' + r.ditambah + ' · Diperbarui: ' + r.diperbarui + ' · Dilewati: ' + r.dilewati + '<div class="small muted">' + r.peringatan.map(h).join('<br>') + '</div></div>';
        $('#jalan', el).disabled = !(r.ditambah + r.diperbarui);
      });
    }).catch(function (e) { $('.galat', el).textContent = e.message; tombol.textContent = teks; tombol.disabled = false; });
  }
  $('#pindai', el).onclick = function () { kirim(true, this); };
  $('#jalan', el).onclick = function () { kirim(false, this); };
}
HAL.anggota = {
  muat: function () { return [['anggota.list', {}]]; },
  gambar: function (el, d, q) {
    var semua = d[0], p = Sesi.pengurus(), f = Router.ingat.anggota = Router.ingat.anggota || { q: '', s: '', hal: 0 };
    if (q.q !== undefined) { f.q = q.q; f.hal = 0; delete q.q; }
    var satuan = SATUAN;
    el.innerHTML = '<div class="row between"><div class="row"><span class="tag">Total ' + semua.length + '</span><span class="tag warn">Menunggu ' + semua.filter(function (x) { return x.status === 'Menunggu'; }).length + '</span></div>' +
      (p ? '<div class="row"><button class="btn" data-a="impor">' + ik('up') + 'Impor</button><button class="btn emas" data-a="tambah">' + ik('plus') + 'Tambah Anggota</button></div>' : '') + '</div>' +
      '<div class="row"><input class="in grow" id="fq" type="search" placeholder="' + (p ? 'Cari nama, No. KTA/NIK, kecamatan…' : 'Cari nama, kecamatan…') + '" value="' + h(f.q) + '" style="min-width:180px;width:auto" aria-label="Cari"><select class="in" id="fs" style="width:auto" aria-label="Kecamatan"><option value="">Semua kecamatan</option>' + satuan.map(function (s) { return '<option' + (s === f.s ? ' selected' : '') + '>' + h(s) + '</option>'; }).join('') + '</select></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tabel"><table class="kartu"><thead><tr><th>Nama</th>' + (p ? '<th>No. KTA / NIK</th>' : '') + '<th>Kecamatan</th>' + (p ? '<th>Bergabung</th>' : '') + '<th>Status</th>' + (p ? '<th>Aksi</th>' : '') + '</tr></thead><tbody></tbody></table></div><div class="row between" style="padding:10px 14px" id="hlm"></div></div>';
    function isi() {
      var k = f.q.toLowerCase(), r = semua.filter(function (x) { return (!f.s || x.satuan === f.s) && (!k || (x.nama + ' ' + (x.nrp_nik || '') + ' ' + x.satuan).toLowerCase().indexOf(k) > -1); });
      var n = Math.max(1, Math.ceil(r.length / 25)); f.hal = Math.min(f.hal, n - 1);
      $('tbody', el).innerHTML = r.slice(f.hal * 25, f.hal * 25 + 25).map(function (x) {
        return '<tr><td><div class="orang"><span class="av">' + inisial(x.nama) + '</span><b>' + h(x.nama) + '</b></div></td>' + (p ? '<td>' + h(x.nrp_nik) + '</td>' : '') + '<td>' + h(x.satuan) + '</td>' + (p ? '<td>' + tgl(x.tgl_gabung) + '</td>' : '') + '<td>' + tagStatus(x.status) + '</td>' +
          (p ? '<td><button class="ikon" data-a="ubah" data-id="' + h(x.id) + '" aria-label="Ubah ' + h(x.nama) + '">' + ik('edit') + '</button>' + (Sesi.pengatur() ? '<button class="ikon" data-a="hapus" data-id="' + h(x.id) + '" aria-label="Hapus ' + h(x.nama) + '">' + ik('trash') + '</button>' : '') + '<button class="ikon" data-a="aktif" data-id="' + h(x.id) + '" aria-label="' + (x.status === 'Nonaktif' ? 'Aktifkan ' : 'Nonaktifkan ') + h(x.nama) + '">' + ik(x.status === 'Nonaktif' ? 'on' : 'off') + '</button></td>' : '') + '</tr>';
      }).join('') || '<tr><td colspan="6">' + kosong('Tidak ada anggota yang cocok.') + '</td></tr>';
      $('#hlm', el).innerHTML = '<span class="muted">' + r.length + ' anggota · halaman ' + (f.hal + 1) + ' dari ' + n + '</span><span class="row"><button class="btn kecil" data-a="mundur"' + (f.hal ? '' : ' disabled') + '>Sebelumnya</button><button class="btn kecil" data-a="maju"' + (f.hal < n - 1 ? '' : ' disabled') + '>Berikutnya</button></span>';
    }
    isi();
    $('#fq', el).oninput = function () { f.q = this.value; f.hal = 0; isi(); };
    $('#fs', el).onchange = function () { f.s = this.value; f.hal = 0; isi(); };
    aksiKlik(el, {
      tambah: function () { formAnggota(); }, impor: imporAnggota, ubah: function (id) { formAnggota(cari(semua, id)); },
      mundur: function () { f.hal--; isi(); }, maju: function () { f.hal++; isi(); },
      hapus: function (id) { var x = cari(semua, id); yakin('Hapus anggota?', x.nama + ' beserta foto dan datanya akan dihapus permanen. Tidak bisa dibatalkan.', 'Ya, hapus', function () { return T('anggota.hapus', { id: id }).then(function () { Router.render(true); toast('Anggota dihapus'); }); }); },
      aktif: function (id) { var x = cari(semua, id), s = x.status === 'Nonaktif' ? 'Aktif' : 'Nonaktif'; yakin(s === 'Aktif' ? 'Aktifkan anggota' : 'Nonaktifkan anggota', x.nama + ' akan berstatus ' + s + '. Data tidak dihapus.', 'Ya, ubah status', function () { return T('anggota.status', { id: id, status: s }); }); }
    });
  }
};

/* ================= KEGIATAN ================= */
function kolomKegiatan() { return [['nama', 'Nama kegiatan', 'text', 0, 1], ['jenis', 'Jenis', 'select', Sesi.boot.jenis, 1], ['tanggal', 'Tanggal', 'date', 0, 1], ['jam', 'Jam (WIB)', 'time'], ['lokasi', 'Lokasi', 'text', 0, 1], ['pj', 'Penanggung jawab', 'text', 0, 1], ['peserta', 'Jumlah peserta', 'number'], ['deskripsi', 'Deskripsi', 'textarea']]; }
HAL.kegiatan = {
  muat: function () { return [['kegiatan.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], p = Sesi.pengurus(), hari = hariIni(), tab = Router.ingat.kegiatan || 'semua';
    el.innerHTML = '<div class="row between">' + chips([['semua', 'Semua'], ['datang', 'Akan datang'], ['selesai', 'Selesai']], tab) + (p ? '<button class="btn emas" data-a="baru">' + ik('plus') + 'Catat Kegiatan</button>' : '') + '</div><div class="g3" id="daftar"></div>';
    function isi() {
      var r = semua.filter(function (k) { return tab === 'semua' || (tab === 'datang') === (k.tanggal >= hari); });
      $('#daftar', el).innerHTML = r.map(function (k) {
        return '<article class="card stack"><div class="row between"><span class="tag">' + h(k.jenis) + '</span><span class="tag ' + (k.tanggal >= hari ? 'warn' : 'ok') + '">' + (k.tanggal >= hari ? 'Akan datang' : 'Selesai') + '</span></div><h3>' + h(k.nama) + '</h3><div class="muted">' + tgl(k.tanggal) + (k.jam ? ' · ' + h(k.jam) + ' WIB' : '') + '<br>' + h(k.lokasi) + '<br>PJ: ' + h(k.pj) + (+k.peserta ? ' · ' + h(k.peserta) + ' peserta' : '') + '</div>' + (k.deskripsi ? '<p class="small">' + h(k.deskripsi.slice(0, 140)) + '</p>' : '') +
          '<div class="row"><a class="btn kecil utama" href="#/dokumentasi?id=' + h(k.id) + '">' + ik('img') + 'Dokumentasi (' + k.dok + ')</a>' + (p ? '<button class="btn kecil" data-a="ubah" data-id="' + h(k.id) + '">' + ik('edit') + 'Ubah</button>' : '') + '</div></article>';
      }).join('') || '<div class="card">' + kosong('Belum ada kegiatan.') + '</div>';
    }
    isi();
    saatChip(el, function (v) { tab = Router.ingat.kegiatan = v; isi(); });
    aksiKlik(el, {
      baru: function () {
        var fotoHtml = '<div class="f">Foto kegiatan (opsional)<label class="drop">' + ik('up') + '<br><b>Ketuk untuk memilih foto</b><br><span class="muted small" id="fotoNama">JPG, PNG, WEBP · bisa lebih dari satu · foto dikecilkan otomatis</span><input type="file" name="foto" multiple hidden accept="image/jpeg,image/png,image/webp"></label></div>';
        var el = lapis('Catat kegiatan', formHtml(kolomKegiatan(), { tanggal: hariIni() }, 'Simpan', fotoHtml), true);
        var fi = $('input[name=foto]', el);
        fi.onchange = function () { $('#fotoNama', el).textContent = fi.files.length ? fi.files.length + ' foto dipilih' : 'JPG, PNG, WEBP · bisa lebih dari satu'; };
        kirimForm($('form', el), function (v) {
          var files = fi.files, kabar = document.createElement('span');
          return T('kegiatan.simpan', v).then(function (r) {
            tutupLapis(); toast('Kegiatan tersimpan');
            if (!files.length) { Router.render(true); return; }
            return unggahBerkas(r.id, files, kabar).then(function (n) { if (n) toast(n + ' foto terunggah'); Router.render(true); });
          });
        });
      },
      ubah: function (id) { formSimpan('Ubah kegiatan', kolomKegiatan(), cari(semua, id), 'kegiatan.simpan', true); }
    });
  }
};

/* ================= DOKUMENTASI ================= */
var thumb = {};
function muatThumb(el, ids) {
  var pasang = function () { $$('[data-th]', el).forEach(function (x) { var s = thumb[x.getAttribute('data-th')]; if (s) x.innerHTML = '<img alt="" src="data:image/jpeg;base64,' + s + '">'; }); };
  pasang();
  var kurang = ids.filter(function (i, n) { return i && !thumb[i] && ids.indexOf(i) === n; });
  return new Promise(function (selesai) {
    (function lanjut() {
      if (!kurang.length || !el.isConnected) return selesai();
      API.panggil('berkas.thumbs', { ids: kurang.splice(0, 8) }, { diam: true }).then(function (r) { Object.keys(r).forEach(function (k) { thumb[k] = r[k]; }); pasang(); lanjut(); }).catch(function () { selesai(); });
    })();
  });
}
function unggahBerkas(kid, files, status) {
  var daftar = Array.prototype.slice.call(files), gagal = [], n = 0;
  function satu() {
    var f = daftar.shift(); if (!f) return Promise.resolve();
    status.textContent = 'Mengunggah ' + (++n) + ' dari ' + (n + daftar.length) + ': ' + f.name;
    var gambar = /^image\/(jpeg|png|webp)$/.test(f.type);
    return Promise.resolve().then(function () {
      if (!gambar && !/^(application\/pdf|video\/mp4)$/.test(f.type)) throw new Error('Jenis berkas tidak didukung (JPG, PNG, WEBP, PDF, MP4).');
      if (!gambar && f.size > 10485760) throw new Error('Ukuran maksimal 10 MB.');
      return (gambar ? Promise.all([kecilkan(f, 1600, 0.82), kecilkan(f, 640, 0.75)]) : Promise.resolve([f]))
        .then(function (b) { return Promise.all(b.map(keB64)); })
        .then(function (b) { return API.panggil('dok.unggah', { kegiatan_id: kid, nama: gambar ? f.name.replace(/\.\w+$/, '.jpg') : f.name, mime: gambar ? 'image/jpeg' : f.type, b64: b[0], thumb: b[1] || '' }); });
    }).catch(function (e) { gagal.push(f.name + ': ' + e.message); }).then(satu);
  }
  return satu().then(function () { if (gagal.length) toast(gagal.join(' · '), true); return n - gagal.length; });
}
HAL.dokumentasi = {
  muat: function (q) { return q.id ? [['kegiatan.detail', { id: q.id }]] : [['kegiatan.list', {}]]; },
  gambar: function (el, d, q) {
    if (!q.id) {
      el.innerHTML = '<p class="muted">Pilih kegiatan untuk melihat atau mengunggah dokumentasi.</p><div class="card daftar">' + (d[0].map(function (k) { return '<a href="#/dokumentasi?id=' + h(k.id) + '" class="row between" style="display:flex"><span><b>' + h(k.nama) + '</b><br><span class="muted small">' + tgl(k.tanggal) + ' · ' + h(k.lokasi) + '</span></span><span class="tag">' + k.dok + ' berkas</span></a>'; }).join('') || kosong('Belum ada kegiatan. Catat kegiatan terlebih dahulu.')) + '</div>';
      return;
    }
    var k = d[0].kegiatan, dok = d[0].dok, p = Sesi.pengurus();
    el.innerHTML = '<div class="small"><a href="#/dokumentasi">Dokumentasi</a> / <b>' + h(k.nama) + '</b></div><div class="card row between"><div><h3>' + h(k.nama) + '</h3><span class="muted">' + tgl(k.tanggal) + ' · ' + h(k.lokasi) + ' · PJ: ' + h(k.pj) + '</span></div>' + (dok.length ? '<button class="btn" data-a="arsip">' + ik('down') + 'Unduh arsip (ZIP)</button>' : '') + '</div>' +
      (p ? '<label class="drop">' + ik('up') + '<br><b>Seret berkas ke sini atau ketuk untuk memilih</b><br><span class="muted small">JPG, PNG, WEBP, PDF, MP4 · maks. 10 MB (foto dikecilkan otomatis)</span><input type="file" multiple hidden accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4"></label><div class="muted" id="st" role="status"></div>' : '') +
      '<div class="galeri">' + dok.map(function (x) {
        return '<figure class="foto"><div class="gbr" data-a="lihat" data-id="' + h(x.id) + '"' + (x.adaThumb ? ' data-th="' + h(x.id) + '"' : '') + '>' + ik(x.adaThumb ? 'img' : 'file') + '</div><figcaption class="kaki"><span title="' + h(x.nama) + '">' + h(x.nama) + '</span><button class="ikon" data-a="unduh" data-id="' + h(x.id) + '" aria-label="Unduh">' + ik('down') + '</button>' + (p ? '<button class="ikon" data-a="hapus" data-id="' + h(x.id) + '" aria-label="Hapus">' + ik('trash') + '</button>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' + (dok.length ? '' : '<div class="card">' + kosong('Belum ada dokumentasi.') + '</div>');
    var drop = $('.drop', el);
    if (drop) {
      var proses = function (files) {
        if (!files.length || drop.dataset.sibuk) return; drop.dataset.sibuk = '1';
        unggahBerkas(k.id, files, $('#st', el)).then(function (n) { if (n) toast(n + ' berkas terunggah'); if (el.isConnected) Router.render(true); });
      };
      $('input', drop).onchange = function () { proses(this.files); };
      drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('on'); };
      drop.ondragleave = function () { drop.classList.remove('on'); };
      drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('on'); proses(e.dataTransfer.files); };
    }
    setTimeout(function () { muatThumb(el, dok.filter(function (x) { return x.adaThumb; }).map(function (x) { return x.id; })); }, 0);   // setelah el terpasang
    aksiKlik(el, {
      lihat: function (id) { var x = cari(dok, id); ambilBerkas('dok', id).then(function (f) { if (/^image/.test(x.mime)) lapis(x.nama, '<img class="penuh" alt="' + h(x.nama) + '" src="' + f.url + '">'); else unduh(f.blob, x.nama); }, galatUmum); },
      unduh: function (id) { ambilBerkas('dok', id).then(function (f) { unduh(f.blob, cari(dok, id).nama); }, galatUmum); },
      hapus: function (id) { yakin('Hapus berkas', cari(dok, id).nama + ' akan dipindahkan ke Sampah Drive.', 'Hapus', function () { return T('dok.hapus', { id: id }); }); },
      arsip: function (_, b) {
        var isi = [], i = 0; b.disabled = true;
        (function satu() {
          if (i >= dok.length) { unduh(zip(isi), (k.tanggal + ' ' + k.nama).replace(/[^\w\- ]+/g, ' ') + '.zip'); b.disabled = false; b.innerHTML = ik('down') + 'Unduh arsip (ZIP)'; return; }
          var x = dok[i++]; b.textContent = 'Menyiapkan ' + i + '/' + dok.length + '…';
          ambilBerkas('dok', x.id).then(function (f) { return f.blob.arrayBuffer(); }).then(function (a) { isi.push([i + '-' + x.nama.replace(/[\\\/]/g, ' '), new Uint8Array(a)]); satu(); }).catch(function (e) { b.disabled = false; b.textContent = 'Unduh arsip (ZIP)'; galatUmum(e); });
        })();
      }
    });
  }
};

/* ================= INFORMASI ================= */
function formInfo(data) {
  var audio = null, rek = null;
  var el = lapis(data ? 'Ubah informasi' : 'Buat informasi', formHtml([['judul', 'Judul', 'text', 0, 1], ['isi', 'Isi', 'textarea', 0, 1]], data, 'Simpan',
    '<label class="row"><input type="checkbox" name="tampil"' + (!data || data.tampil ? ' checked' : '') + '> Terbitkan (terlihat oleh anggota)</label><div class="f"><b>Pengumuman suara (opsional)</b><div id="rek"></div></div>' + (data && data.adaAudio ? '<label class="row"><input type="checkbox" name="hapusAudio"> Hapus audio lama</label>' : '')), true);
  rek = new Perekam($('#rek', el), function (a) { audio = a; });
  lapisBersih = function () { rek.hentikan(); };
  kirimForm($('form', el), function (v) {
    if (data) v.id = data.id;
    return (audio ? keB64(audio.blob).then(function (b) { v.audio = { b64: b, mime: audio.mime }; }) : Promise.resolve()).then(function () { return T('info.simpan', v); }).then(function () { tutupLapis(); toast('Tersimpan'); Router.render(true); });
  });
}
HAL.informasi = {
  muat: function () { return [['info.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], p = Sesi.pengurus(), tab = Router.ingat.info || 'semua';
    el.innerHTML = '<div class="row between">' + (p ? chips([['semua', 'Semua'], ['terbit', 'Terbit'], ['draf', 'Draf']], tab) + '<button class="btn emas" data-a="baru">' + ik('plus') + 'Buat Informasi</button>' : '<span></span>') + '</div><div class="stack" id="daftar"></div>';
    function isi() {
      var r = semua.filter(function (i) { return !p || tab === 'semua' || (tab === 'terbit') === i.tampil; });
      $('#daftar', el).innerHTML = r.map(function (i) {
        return '<article class="card stack"><div class="row between"><h3>' + h(i.judul) + '</h3>' + (p ? '<span class="tag ' + (i.tampil ? 'ok' : 'warn') + '">' + (i.tampil ? 'Terbit' : 'Draf') + '</span>' : '') + '</div><span class="muted small">' + tgl(i.tgl) + ' · ' + h(i.oleh) + '</span><p style="white-space:pre-line">' + h(i.isi) + '</p>' +
          (i.adaAudio ? '<div><button class="btn kecil" data-a="putar" data-id="' + h(i.id) + '">' + ik('mic') + 'Putar audio</button></div>' : '') +
          (p ? '<div class="row"><button class="btn kecil" data-a="ubah" data-id="' + h(i.id) + '">' + ik('edit') + 'Ubah</button><button class="btn kecil" data-a="tampil" data-id="' + h(i.id) + '">' + (i.tampil ? 'Sembunyikan' : 'Terbitkan') + '</button></div>' : '') + '</article>';
      }).join('') || '<div class="card">' + kosong('Belum ada informasi.') + '</div>';
    }
    isi();
    if (p) saatChip(el, function (v) { tab = Router.ingat.info = v; isi(); });
    aksiKlik(el, {
      baru: function () { formInfo(); }, ubah: function (id) { formInfo(cari(semua, id)); },
      putar: function (id, b) { putarAudio('info', id, b); },
      tampil: function (id, b) { b.disabled = true; T('info.tampil', { id: id, tampil: !cari(semua, id).tampil }).then(function () { Router.render(true); }, function (e) { b.disabled = false; galatUmum(e); }); }
    });
  }
};

/* ================= PESAN SUARA ================= */
function formSuara() {
  var me = Sesi.me, audio = null;
  var tujuan = me.peran === 'Anggota' ? [['pengurus', 'Pengurus']] : [['semua', 'Semua anggota'], ['pengurus', 'Pengurus']].concat((Sesi.boot.tujuan || []).map(function (t) { return [t.id, t.nama + ' (' + t.peran + ')']; }));
  var el = lapis('Rekam pesan suara', formHtml([['tujuan', 'Kirim ke', 'select', tujuan, 1], ['subjek', 'Judul singkat', 'text', 0, 1]], {}, 'Kirim pesan', '<div id="rek"></div>'));
  var rek = new Perekam($('#rek', el), function (a) { audio = a; });
  lapisBersih = function () { rek.hentikan(); };
  kirimForm($('form', el), function (v) {
    if (!audio) throw new Error('Rekam pesan terlebih dahulu, lalu tekan Berhenti.');
    return keB64(audio.blob).then(function (b) { v.audio = { b64: b, mime: audio.mime }; v.durasi = audio.durasi; return T('suara.kirim', v); }).then(function () { tutupLapis(); toast('Pesan terkirim'); Router.render(true); });
  });
}
HAL.suara = {
  muat: function () { return [['suara.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], tab = Router.ingat.suara || 'semua';
    el.innerHTML = '<div class="row between">' + chips([['semua', 'Semua'], ['baru', 'Belum didengar'], ['saya', 'Terkirim']], tab) + '<button class="btn emas" data-a="rekam">' + ik('mic') + 'Rekam Pesan</button></div><div class="stack" id="daftar"></div><p class="muted small">Ini pesan suara (bukan panggilan langsung).</p>';
    function isi() {
      var r = semua.filter(function (m) { return tab === 'semua' || (tab === 'baru' ? m.baru : m.saya); });
      $('#daftar', el).innerHTML = r.map(function (m) {
        return '<article class="card stack"><div class="row"><span class="av">' + inisial(m.pengirim) + '</span><div class="grow"><b>' + h(m.pengirim) + '</b><br><span class="muted small">' + tgl(m.tgl) + ' · ' + Math.floor(m.durasi / 60) + ':' + ('0' + m.durasi % 60).slice(-2) + '</span></div>' + (m.baru ? '<span class="tag gold">Baru</span>' : '') + '<span class="tag">→ ' + h(m.tujuan) + '</span></div><b>' + h(m.subjek) + '</b><div><button class="btn kecil" data-a="putar" data-id="' + h(m.id) + '">Putar audio</button></div></article>';
      }).join('') || '<div class="card">' + kosong('Tidak ada pesan suara.') + '</div>';
    }
    isi();
    Sesi.boot.belumDibaca = semua.filter(function (m) { return m.baru; }).length; lencana();
    saatChip(el, function (v) { tab = Router.ingat.suara = v; isi(); });
    aksiKlik(el, {
      rekam: formSuara,
      putar: function (id, b) {
        putarAudio('suara', id, b, function () {
          var m = cari(semua, id); if (!m.baru) return;
          m.baru = false; Sesi.boot.belumDibaca--; lencana();
          API.panggil('suara.dibaca', { id: id }, { diam: true, senyap: true }).catch(function () { });
          delete Data.c[Data.kunci('dash.data', {})];
        });
      }
    });
  }
};

/* ================= LAPORAN KEGIATAN TAHUN ================= */
function donat(per) {
  var total = per.reduce(function (n, x) { return n + x.jumlah; }, 0), geser = 25;
  if (!total) return kosong('Belum ada kegiatan.');
  return '<div class="row" style="justify-content:center"><svg width="150" height="150" viewBox="0 0 42 42" role="img" aria-label="Komposisi jenis kegiatan">' + per.map(function (x, i) { var p = x.jumlah / total * 100, c = '<circle cx="21" cy="21" r="15.915" fill="none" stroke="' + WARNA[i % 6] + '" stroke-width="6" stroke-dasharray="' + p + ' ' + (100 - p) + '" stroke-dashoffset="' + geser + '"/>'; geser -= p; return c; }).join('') + '<text x="21" y="23.500" text-anchor="middle" font-size="7" font-weight="700" fill="#0b1c30">' + total + '</text></svg><div>' + per.map(function (x, i) { return '<div class="row small"><span style="width:10px;height:10px;border-radius:3px;background:' + WARNA[i % 6] + '"></span>' + h(x.jenis) + ' (' + x.jumlah + ')</div>'; }).join('') + '</div></div>';
}
HAL.laporan = {
  muat: function (q) { return [['laporan.data', q.tahun ? { tahun: q.tahun } : {}]]; },
  gambar: function (el, d) {
    d = d[0];
    el.innerHTML = '<div class="cetak-saja"><h1>Laporan Kegiatan ' + h(d.tahun) + '</h1><p>' + INFO.nama() + '</p></div><div class="row between cetak-hilang"><select class="in" id="th" style="width:auto" aria-label="Tahun">' + d.daftarTahun.map(function (t) { return '<option' + (t === d.tahun ? ' selected' : '') + '>' + h(t) + '</option>'; }).join('') + '</select><div class="row"><button class="btn" data-a="excel">' + ik('down') + 'Ekspor Excel</button><button class="btn utama" data-a="pdf">' + ik('file') + 'Cetak / PDF</button></div></div>' +
      '<div class="g3">' + stat('Total kegiatan', d.kegiatan.length, 'cal') + stat('Anggota aktif saat ini', d.anggota, 'users') + stat('Berkas dokumentasi', d.dokumentasi, 'img') + '</div>' +
      '<div class="dua"><div class="card"><h3>Kegiatan per bulan</h3>' + grafikBulan(d.perBulan, true) + '</div><div class="card stack"><h3>Jenis kegiatan</h3>' + donat(d.perJenis) + '</div></div>' +
      '<div class="card" style="padding:0;overflow:hidden"><div class="tabel"><table><thead><tr><th>Tanggal</th><th>Kegiatan</th><th>Lokasi</th><th>PJ</th><th>Peserta</th><th>Dok.</th></tr></thead><tbody>' + (d.kegiatan.map(function (k) { return '<tr><td>' + tgl(k.tanggal) + '</td><td><b>' + h(k.nama) + '</b><br><span class="muted small">' + h(k.jenis) + '</span></td><td>' + h(k.lokasi) + '</td><td>' + h(k.pj) + '</td><td>' + h(k.peserta) + '</td><td>' + k.dok + '</td></tr>'; }).join('') || '<tr><td colspan="6">' + kosong('Belum ada kegiatan pada tahun ini.') + '</td></tr>') + '</tbody></table></div></div>';
    $('#th', el).onchange = function () { location.hash = '#/laporan?tahun=' + this.value; };
    aksiKlik(el, {
      pdf: function () { window.print(); },
      excel: function () {
        unduh(xlsx('Laporan ' + d.tahun, [['LAPORAN KEGIATAN TAHUN ' + d.tahun + ' - ' + INFO.nama() + ''], ['Total kegiatan', d.kegiatan.length], ['Anggota aktif', d.anggota], [], ['Tanggal', 'Nama kegiatan', 'Jenis', 'Lokasi', 'Penanggung jawab', 'Peserta', 'Dokumentasi']].concat(d.kegiatan.map(function (k) { return [k.tanggal, k.nama, k.jenis, k.lokasi, k.pj, +k.peserta || 0, k.dok]; }))), 'Laporan-Senkom-' + d.tahun + '.xlsx');
      }
    });
  }
};

/* ================= MANAJEMEN AKUN (Ketua) ================= */
function tampilSandi(r) {
  var el = lapis('Catat kata sandi sementara', '<p>Berikan kepada pemilik akun. <b>Hanya ditampilkan sekali</b> dan wajib diganti saat pertama masuk.</p><div class="card"><div>Username: <b>' + h(r.username) + '</b></div><div>Kata sandi: <b style="font-family:monospace;font-size:18px">' + h(r.sandi) + '</b></div></div><button class="btn utama" id="salin">Salin</button>');
  $('#salin', el).onclick = function () { navigator.clipboard.writeText('Username: ' + r.username + '\nKata sandi: ' + r.sandi).then(function () { toast('Tersalin'); }, function () { toast('Salin manual dari layar.', true); }); };
}
var JABATAN_AKUN = ['Ketua Kecamatan', 'Sekretaris Kecamatan', 'Bendahara', 'Wakil Ketua', 'Wakil Sekretaris', 'Humas', 'Koordinator Bidang', 'Operator'];
function peranTag(p) { return p === 'Admin' ? 'merah' : p === 'Ketua' ? 'gold' : p === 'Sekretaris' ? 'navy' : p === 'Pengurus' ? 'hijau' : ''; }
function daftarPeran() { var l = ['Anggota', 'Pengurus', 'Sekretaris', 'Ketua']; if (Sesi.me.peran === 'Admin') l.push('Admin'); return l; }
function formAkun(x) {
  var d = x || {}, peran = daftarPeran();
  var f = [['nama', 'Nama lengkap', 'text', 0, 1]];
  if (!x) f.push(['username', 'Username', 'text', 0, 1]);
  f.push(['peran', 'Peran (hak akses)', 'select', peran, 1], ['jabatan', 'Jabatan (bebas, ketik sendiri)', 'text', JABATAN_AKUN], ['kecamatan', 'Kecamatan (bila pengurus kecamatan)', 'text', typeof SATUAN !== 'undefined' ? SATUAN : null]);
  return formHtml(f, d, x ? 'Simpan perubahan' : 'Buat akun', '<p class="muted small">Admin, Ketua, Sekretaris: boleh mengubah data & pengaturan. Pengurus: input data & membuat laporan. Anggota: hanya melihat.</p>');
}
HAL.akun = {
  muat: function () { return [['akun.list', {}]]; },
  gambar: function (el, d) {
    var semua = d[0], f = Router.ingat.akun || '';
    var aktif = semua.filter(function (x) { return x.status === 'Aktif'; }).length;
    el.innerHTML = '<div class="g3">' + stat('Total akun', semua.length, 'users') + stat('Aktif', aktif, 'on') + stat('Menunggu persetujuan', semua.filter(function (x) { return x.status === 'Menunggu'; }).length, 'bell') + '</div><div class="row between"><select class="in" id="fp" style="width:auto" aria-label="Peran"><option value="">Semua peran</option>' + ['Admin', 'Ketua', 'Sekretaris', 'Pengurus', 'Anggota'].map(function (p) { return '<option' + (f === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select><button class="btn emas" data-a="baru">' + ik('plus') + 'Buat akun</button></div><div class="card tabel"><table><thead><tr><th>Akun</th><th>Peran</th><th>Terakhir masuk</th><th>Status</th><th></th></tr></thead><tbody></tbody></table></div>';
    function isi() {
      $('tbody', el).innerHTML = semua.filter(function (x) { return !f || x.peran === f; }).map(function (x) {
        var saya = x.id === Sesi.me.id, kunciAdmin = x.peran === 'Admin' && Sesi.me.peran !== 'Admin';
        var ket = [x.jabatan, x.kecamatan].filter(Boolean).join(' · ');
        return '<tr><td><div class="orang"><span class="av">' + inisial(x.nama) + '</span><div><b>' + h(x.nama) + '</b><br><span class="muted small">' + h(x.username) + (ket ? ' · ' + h(ket) : '') + (x.no_hp ? ' · ' + h(x.no_hp) : '') + '</span></div></div></td><td><span class="tag ' + peranTag(x.peran) + '">' + h(x.peran) + '</span></td><td>' + (x.login ? tgl(x.login) : 'Belum pernah') + '</td><td>' + tagStatus(x.status) + '</td><td>' + (saya ? '<span class="muted small">Akun Anda</span>' : kunciAdmin ? '<span class="muted small">Hanya Admin</span>' : (x.status === 'Menunggu' ? '<button class="btn kecil emas" data-a="setuju" data-id="' + h(x.id) + '">Setujui</button> <button class="btn kecil" data-a="tolak" data-id="' + h(x.id) + '">Tolak</button> ' : '') + '<button class="btn kecil" data-a="ubah" data-id="' + h(x.id) + '">Ubah</button> <button class="btn kecil" data-a="status" data-id="' + h(x.id) + '">' + (x.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan') + '</button> <button class="btn kecil" data-a="reset" data-id="' + h(x.id) + '">Reset sandi</button>') + '</td></tr>';
      }).join('');
    }
    isi();
    $('#fp', el).onchange = function () { f = Router.ingat.akun = this.value; isi(); };
    aksiKlik(el, {
      baru: function () {
        var p = lapis('Buat akun', formAkun());
        kirimForm($('form', p), function (v) { return T('akun.buat', v).then(function (r) { Router.render(true); tampilSandi(r); }); });
      },
      ubah: function (id) {
        var x = cari(semua, id), p = lapis('Ubah akun · ' + x.username, formAkun(x));
        kirimForm($('form', p), function (v) { v.id = id; return T('akun.ubah', v).then(function () { tutupLapis(p); Router.render(true); toast('Akun diperbarui'); }); });
      },
      setuju: function (id) { var x = cari(semua, id); yakin('Setujui pendaftaran', 'Akun ' + x.username + ' (' + x.nama + ') akan bisa masuk sebagai Anggota.', 'Setujui', function () { return T('akun.status', { id: id, aktif: true }); }); },
      tolak: function (id) { var x = cari(semua, id); yakin('Tolak pendaftaran', 'Pendaftaran ' + x.username + ' (' + x.nama + ') akan dihapus.', 'Tolak', function () { return T('akun.tolak', { id: id }); }); },
      status: function (id) { var x = cari(semua, id), a = x.status !== 'Aktif'; yakin(a ? 'Aktifkan akun' : 'Nonaktifkan akun', 'Akun ' + x.username + (a ? ' bisa masuk kembali.' : ' tidak bisa masuk lagi.'), 'Ya', function () { return T('akun.status', { id: id, aktif: a }); }); },
      reset: function (id) {
        var x = cari(semua, id), p = lapis('Reset kata sandi', '<p>Buat kata sandi sementara baru untuk <b>' + h(x.username) + '</b>?</p><div class="galat"></div><button class="btn bahaya" id="ya">Reset sandi</button>');
        $('#ya', p).onclick = function () { var b = this; b.disabled = true; T('akun.reset', { id: id }).then(function (r) { Router.render(true); tampilSandi(r); }, function (e) { b.disabled = false; $('.galat', p).textContent = e.message; }); };
      }
    });
  }
};

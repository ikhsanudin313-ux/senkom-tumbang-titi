/* Materi pelatihan: unggah berpotongan (>10 MB) dan penampil di dalam aplikasi.
   Pustaka penampil (pdf.js, mammoth, SheetJS) dimuat hanya saat dibutuhkan. */
(function () {
  'use strict';
  BACA['materi.baca'] = 1; BACA['materi.potong'] = 1; BACA['materi.pdf'] = 1;
  var POTONG = 3 * 1048576, MAKS = 100 * 1048576, simpan = {}, urut = [], lib = {};

  function acak() { var s = '', k = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < 12; i++) s += k[Math.floor(Math.random() * k.length)]; return s; }
  function ekstensi(n) { var m = /\.([a-z0-9]+)$/i.exec(n || ''); return m ? m[1].toLowerCase() : ''; }
  function muatSkrip(src, kunci) {
    if (lib[kunci]) return lib[kunci];
    return lib[kunci] = new Promise(function (ok, gagal) {
      var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { delete lib[kunci]; gagal(new Error('Gagal memuat pustaka penampil. Periksa koneksi.')); };
      document.head.appendChild(s);
    });
  }

  var MATERI = window.MATERI = {
    POTONG: POTONG, MAKS: MAKS, ekstensi: ekstensi,
    /* Unggah berkas besar: potong, kirim satu per satu, kembalikan {nama,mime,parts}. */
    unggah: function (file, prog) {
      if (file.size > MAKS) return Promise.reject(new Error('Ukuran berkas maksimal ' + Math.round(MAKS / 1048576) + ' MB.'));
      var u = acak(), n = Math.max(1, Math.ceil(file.size / POTONG)), parts = [], i = 0;
      function satu() {
        if (i >= n) return Promise.resolve({ nama: file.name, mime: file.type || 'application/octet-stream', parts: parts });
        var no = i;
        return keB64(file.slice(no * POTONG, (no + 1) * POTONG)).then(function (b64) {
          return API.panggil('materi.potong', { u: u, no: no, b64: b64 }, { diam: true });
        }).then(function (r) { parts.push(r.id); i++; if (prog) prog(i, n); return satu(); });
      }
      return satu();
    },
    /* Ambil seluruh berkas materi (semua potongan) sebagai Blob. */
    ambil: function (id, prog) {
      if (simpan[id]) return simpan[id];
      var p = new Promise(function (ok, gagal) {
        var bag = [], info = null;
        function baca(no) {
          API.panggil('materi.baca', { id: id, no: no }, { diam: true }).then(function (r) {
            info = r; bag.push(dariB64(r.b64, r.mime)); if (prog) prog(no + 1, r.n);
            if (no + 1 < r.n) baca(no + 1);
            else ok({ blob: bag.length === 1 ? bag[0] : new Blob(bag, { type: r.mime }), nama: info.nama, mime: info.mime });
          }, gagal);
        }
        baca(0);
      });
      simpan[id] = p; urut.push(id);
      p.then(function (r) { if (r.blob.size > 40 * 1048576) { delete simpan[id]; } }, function () { delete simpan[id]; });
      while (urut.length > 3) delete simpan[urut.shift()];
      return p;
    },
    unduh: function (m, b) {
      var t = b.innerHTML; b.disabled = true;
      return MATERI.ambil(m.id, function (i, n) { b.textContent = n > 1 ? 'Mengunduh ' + i + '/' + n : 'Mengunduh…'; }).then(function (r) { unduh(r.blob, r.nama); }, galatUmum).then(function () { b.disabled = false; b.innerHTML = t; });
    },
    bisaLihat: function (nama) { return ['pdf', 'png', 'jpg', 'jpeg', 'mp3', 'mp4', 'docx', 'xlsx', 'xls', 'csv', 'txt', 'pptx', 'ppt', 'doc', 'rtf', 'odt', 'odp', 'ods'].indexOf(ekstensi(nama)) >= 0; },
    lihat: function (m) {
      var el = lapis(m.judul || m.nama, '<div class="lihat"><div class="lihat-st muted">Memuat…</div><div class="lihat-isi"></div></div><div class="row" style="margin-top:8px"><button type="button" class="btn kecil emas" data-unduh>' + ik('down') + 'Unduh</button></div>');
      el.classList.add('lebar', 'lihat-modal');
      var st = $('.lihat-st', el), isi = $('.lihat-isi', el), ext = ekstensi(m.nama), mati = false, url = null;
      var cek = setInterval(function () { if (!document.body.contains(el)) { mati = true; clearInterval(cek); if (url) URL.revokeObjectURL(url); } }, 800);
      $('[data-unduh]', el).onclick = function () { MATERI.unduh(m, this); };
      function ket(i, n) { st.textContent = n > 1 ? 'Memuat bagian ' + i + ' dari ' + n + '…' : 'Memuat…'; }
      function selesai() { st.style.display = 'none'; }
      function tanpaPratinjau() { st.className = 'lihat-st'; st.innerHTML = 'Jenis berkas <b>.' + h(ext) + '</b> belum bisa dibuka di dalam aplikasi. Silakan unduh lalu buka dengan aplikasi di HP/komputer Anda.'; }
      function bingkai(html) { var f = document.createElement('iframe'); f.setAttribute('sandbox', ''); f.className = 'lihat-bingkai'; f.srcdoc = '<meta charset="utf-8"><style>body{font:15px/1.55 system-ui,sans-serif;padding:14px;color:#222}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #bbb;padding:4px 8px}h2.sh{font-size:15px;margin:18px 0 6px}</style>' + html; isi.appendChild(f); }
      if (!MATERI.bisaLihat(m.nama)) { tanpaPratinjau(); return; }
      if (['pptx', 'ppt', 'doc', 'rtf', 'odt', 'odp', 'ods'].indexOf(ext) >= 0) {
        st.textContent = 'Menyiapkan pratinjau… (bisa beberapa detik)';
        return API.panggil('materi.pdf', { id: m.id }, { diam: true }).then(function (r) {
          if (mati) return;
          return MATERI.pdf(dariB64(r.b64, 'application/pdf'), isi, function () { return mati; }, selesai);
        }).catch(function (e) { if (!mati) { st.className = 'lihat-st galat'; st.textContent = (e && e.message) || 'Gagal menyiapkan pratinjau.'; } });
      }
      MATERI.ambil(m.id, ket).then(function (r) {
        if (mati) return;
        var blob = r.blob;
        if (ext === 'png' || ext === 'jpg' || ext === 'jpeg') { url = URL.createObjectURL(blob); isi.innerHTML = '<img class="lihat-img" alt="" src="' + url + '">'; return selesai(); }
        if (ext === 'mp3') { url = URL.createObjectURL(blob); isi.innerHTML = '<audio controls style="width:100%" src="' + url + '"></audio>'; return selesai(); }
        if (ext === 'mp4') { url = URL.createObjectURL(blob); isi.innerHTML = '<video controls playsinline style="width:100%;max-height:70vh" src="' + url + '"></video>'; return selesai(); }
        if (ext === 'txt') { return blob.text().then(function (t) { var pre = document.createElement('pre'); pre.className = 'lihat-txt'; pre.textContent = t.slice(0, 400000); isi.appendChild(pre); selesai(); }); }
        if (ext === 'pdf') { st.textContent = 'Menyiapkan PDF…'; return MATERI.pdf(blob, isi, function () { return mati; }, selesai); }
        if (ext === 'docx') {
          st.textContent = 'Menyiapkan dokumen…';
          return muatSkrip('./js/lib/mammoth.min.js', 'mammoth').then(function () { return blob.arrayBuffer(); }).then(function (ab) { return mammoth.convertToHtml({ arrayBuffer: ab }); }).then(function (x) { if (mati) return; bingkai(x.value || '<p>(Dokumen kosong)</p>'); selesai(); });
        }
        if (ext === 'xlsx' || ext === 'xls' || ext === 'csv') {
          st.textContent = 'Menyiapkan tabel…';
          return muatSkrip('./js/lib/xlsx.mini.min.js', 'xlsx').then(function () { return blob.arrayBuffer(); }).then(function (ab) {
            if (mati) return; var wb = XLSX.read(ab, { type: 'array' }), out = '';
            wb.SheetNames.slice(0, 12).forEach(function (n) { out += (wb.SheetNames.length > 1 ? '<h2 class="sh">' + h(n) + '</h2>' : '') + XLSX.utils.sheet_to_html(wb.Sheets[n]); });
            bingkai(out); selesai();
          });
        }
      }).catch(function (e) { if (!mati) { st.className = 'lihat-st galat'; st.textContent = (e && e.message) || 'Gagal membuka berkas.'; } });
    },
    pdf: function (blob, isi, mati, awal) {
      return muatSkrip('./js/lib/pdf.min.js', 'pdf').then(function () { return blob.arrayBuffer(); }).then(function (ab) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = './js/lib/pdf.worker.min.js';
        return pdfjsLib.getDocument({ data: new Uint8Array(ab) }).promise;
      }).then(function (doc) {
        var lebar = Math.max(280, Math.min(isi.clientWidth || 600, 900)), dpr = Math.min(window.devicePixelRatio || 1, 2), n = doc.numPages;
        var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); e.target.__r(); } }); }, { root: null, rootMargin: '600px' }) : null;
        var info = document.createElement('div'); info.className = 'lihat-hal muted small'; info.textContent = n + ' halaman'; isi.appendChild(info);
        function siap(no) {
          return doc.getPage(no).then(function (pg) {
            var v0 = pg.getViewport({ scale: 1 }), sk = lebar / v0.width, v = pg.getViewport({ scale: sk * dpr });
            var c = document.createElement('canvas'); c.className = 'lihat-pdf'; c.width = v.width; c.height = v.height; c.style.width = lebar + 'px'; c.style.maxWidth = '100%'; c.style.height = 'auto';
            c.__r = function () { if (mati()) return; pg.render({ canvasContext: c.getContext('2d'), viewport: v }); };
            isi.appendChild(c); if (io) io.observe(c); else c.__r(); if (no === 1 && awal) awal();
          });
        }
        var seri = Promise.resolve(); for (var i = 1; i <= n; i++) (function (no) { seri = seri.then(function () { return mati() ? null : siap(no); }); })(i);
        return seri;
      });
    }
  };
})();

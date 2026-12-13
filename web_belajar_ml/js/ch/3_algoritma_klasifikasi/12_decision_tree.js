/* Bab 12 — Decision Tree (pohon keputusan & Gini Impurity) */
ML.chapter({
  id: 'decision-tree',
  num: 12,
  group: 'Algoritma Klasifikasi',
  title: 'Decision Tree',
  lead: 'Memecah data menggunakan serangkaian pertanyaan <b>ya/tidak (if–else)</b> layaknya diagram alir, tanpa perlu feature scaling.',
  render(el) {
    const { h, box, steps, fmt } = ML;

    // ---------- analogi ----------
    el.append(box('analogi', null, `
      Bayangkan dokter mendiagnosis pasien: <i>"Apakah demam?"</i> → jika Ya, tanya lagi <i>"Apakah batuk?"</i>.<br>
      Decision Tree bekerja persis seperti itu: memilih <b>pertanyaan terbaik</b> di setiap langkah agar kelompok data
      yang terbentuk se-<b>murni</b> mungkin (tidak tercampur kelas 0 dan kelas 1).`));

    // ---------- bagian pohon ----------
    el.append(h('h2', {}, 'Struktur Pohon Keputusan'));
    el.append(ML.html(`<div class="grid2">
      <div class="stat"><div class="k">ROOT &amp; INTERNAL NODE</div>
        <div style="font-size:15px;margin-top:4px">Titik yang mengajukan pertanyaan pemisah, misalnya <code>x₁ ≤ 3.5?</code></div>
        <div class="d">Root Node adalah pertanyaan paling awal (paling baik memisahkan data)</div></div>
      <div class="stat"><div class="k">BRANCH &amp; LEAF NODE</div>
        <div style="font-size:15px;margin-top:4px"><b>Branch</b> = arah jawaban (Ya / Tidak). <b>Leaf Node</b> = keputusan akhir (kelas 0 atau 1).</div>
        <div class="d">Cabang berhenti saat isi daun sudah murni atau batas kedalaman tercapai</div></div>
    </div>`));

    // ---------- rumus gini ----------
    el.append(h('h2', {}, 'Gini Parent &amp; Weighted Gini'));
    el.append(h('p', { html: `Bagaimana pohon tahu pertanyaan mana yang paling bagus? Dengan mengukur <b>ketidakmurnian (Gini Impurity)</b>.
      <b>Gini Parent</b> adalah nilai Gini sebelum node dipecah — dipakai sebagai patokan awal.` }));

    el.append(box('rumus', 'Rumus Gini Impurity & Weighted Gini', ML.formula(
      `Gini = 1 − Σ <span class="var">p</span><sub>k</sub><sup>2</sup> &nbsp;&nbsp;|&nbsp;&nbsp; Weighted Gini = ${ML.frac('n<sub>kiri</sub>', 'N')}·Gini(kiri) + ${ML.frac('n<sub>kanan</sub>', 'N')}·Gini(kanan)`,
      [
        ['p<sub>k</sub>', 'proporsi kelas ke-k di dalam node (jumlah data kelas k ÷ total data di node)'],
        ['Gini = 0', '<b>100% murni</b> (semua data satu kelas saja, tidak perlu dipecah lagi)'],
        ['Gini = 0.5', '<b>paling tercampur</b> (untuk 2 kelas dengan jumlah 50:50)'],
        ['Weighted Gini', 'rata-rata Gini cabang kiri & kanan ditimbang jumlah datanya. <b>Pilih yang paling kecil!</b>'],
      ])));

    // ---------- simulasi interaktif (data papan tulis) ----------
    el.append(h('h2', {}, 'Simulasi: Cari Root Node (Data Papan Tulis)'));
    el.append(h('p', { html: `Berikut 8 data dengan fitur <code>x₁</code>, <code>x₂</code>, dan label <code>y</code> (4 kelas <b class="c2">0</b>, 4 kelas <b class="c1">1</b>).
      Gini Parent-nya = <b>1 − (4/8)² − (4/8)² = 0.5</b>. Coba pilih kandidat pemisah di bawah untuk melihat mana yang menghasilkan <b>Weighted Gini terkecil</b>.` }));

    const DATA = [
      { id: 'A', x1: 1, x2: 2, y: 0 },
      { id: 'B', x1: 2, x2: 3, y: 0 },
      { id: 'C', x1: 3, x2: 6, y: 0 },
      { id: 'D', x1: 4, x2: 7, y: 1 },
      { id: 'E', x1: 6, x2: 2, y: 1 },
      { id: 'F', x1: 7, x2: 3, y: 1 },
      { id: 'G', x1: 8, x2: 6, y: 1 },
      { id: 'H', x1: 9, x2: 7, y: 0 },
    ];
    const CANDS = [
      { feat: 'x1', t: 1.5 }, { feat: 'x1', t: 2.5 }, { feat: 'x1', t: 3.5 },
      { feat: 'x1', t: 5 }, { feat: 'x1', t: 6.5 }, { feat: 'x1', t: 7.5 }, { feat: 'x1', t: 8.5 },
      { feat: 'x2', t: 2.5 }, { feat: 'x2', t: 4.5 }, { feat: 'x2', t: 6.5 },
    ];
    const giniOf = (arr) => {
      if (!arr.length) return 0;
      const c0 = arr.filter((d) => d.y === 0).length;
      const c1 = arr.length - c0;
      return 1 - Math.pow(c0 / arr.length, 2) - Math.pow(c1 / arr.length, 2);
    };
    const evalCand = (c) => {
      const left = DATA.filter((d) => d[c.feat] <= c.t);
      const right = DATA.filter((d) => d[c.feat] > c.t);
      const gl = giniOf(left), gr = giniOf(right);
      const wg = (left.length / DATA.length) * gl + (right.length / DATA.length) * gr;
      return { left, right, gl, gr, wg };
    };

    let selIdx = 2; // default: x1 <= 3.5 (terbaik)
    const pills = h('div', { class: 'pill-group' });
    const pillBtns = CANDS.map((c, idx) => {
      const label = `${c.feat === 'x1' ? 'x₁' : 'x₂'} ≤ ${c.t}`;
      const b = h('button', {
        class: 'pill' + (idx === selIdx ? ' active' : ''),
        onclick: () => { selIdx = idx; update(); },
      }, label);
      pills.append(b);
      return b;
    });
    el.append(pills);

    const grid = h('div', { class: 'grid2' });
    const plotWrap = h('div', {});
    const stepWrap = h('div', {});
    grid.append(plotWrap, stepWrap);
    el.append(grid);

    const plot = ML.plot(plotWrap, {
      height: 290, x: [0, 10], y: [1, 8],
      xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      yTicks: [2, 3, 4, 5, 6, 7],
      xLabel: 'x₁', yLabel: 'x₂',
      legend: [
        { color: 'c2', label: 'Kelas y = 0' },
        { color: 'c1', label: 'Kelas y = 1' },
        { color: 'c3', type: 'line', label: 'Garis split' },
      ],
      caption: 'Titik di kiri/bawah garis masuk cabang Kiri (≤ t), sisanya cabang Kanan (> t).',
    });

    plot.draw((p) => {
      p.clear();
      const c = CANDS[selIdx];
      // arsir area kiri vs kanan
      if (c.feat === 'x1') {
        p.path([[0, 1], [c.t, 1], [c.t, 8], [0, 8]], { fill: 'c2', alpha: 0.06, width: 0 });
        p.path([[c.t, 1], [10, 1], [10, 8], [c.t, 8]], { fill: 'c1', alpha: 0.06, width: 0 });
      } else {
        p.path([[0, 1], [10, 1], [10, c.t], [0, c.t]], { fill: 'c2', alpha: 0.06, width: 0 });
        p.path([[0, c.t], [10, c.t], [10, 8], [0, 8]], { fill: 'c1', alpha: 0.06, width: 0 });
      }
      p.grid(); p.axes({ zero: false });
      if (c.feat === 'x1') p.vline(c.t, { color: 'c3', width: 2.5, dash: [6, 4] });
      else p.hline(c.t, { color: 'c3', width: 2.5, dash: [6, 4] });

      for (const d of DATA) {
        p.point(d.x1, d.x2, {
          color: d.y === 1 ? 'c1' : 'c2',
          r: 7,
          label: d.id,
          labelPos: 'top',
        });
      }
    });

    const tblWrap = h('div', {});
    el.append(h('h3', {}, 'Rekap Semua Kandidat pada Root'), tblWrap);

    function update() {
      pillBtns.forEach((b, i) => b.classList.toggle('active', i === selIdx));
      const c = CANDS[selIdx];
      const r = evalCand(c);
      const l0 = r.left.filter((d) => d.y === 0).length, l1 = r.left.length - l0;
      const r0 = r.right.filter((d) => d.y === 0).length, r1 = r.right.length - r0;
      const gain = 0.5 - r.wg;
      const isBest = Math.abs(r.wg - 0.2) < 1e-6;

      stepWrap.innerHTML = '';
      stepWrap.append(steps([
        {
          title: `Cabang Kiri (${c.feat === 'x1' ? 'x₁' : 'x₂'} ≤ ${c.t}) → ${r.left.map((d) => d.id).join(', ') || '−'}`,
          calc: `Gini(kiri)\n= 1 − (${l0}/${r.left.length})² − (${l1}/${r.left.length})²\n= ${fmt(r.gl, 4)}`,
        },
        {
          title: `Cabang Kanan (${c.feat === 'x1' ? 'x₁' : 'x₂'} > ${c.t}) → ${r.right.map((d) => d.id).join(', ') || '−'}`,
          calc: `Gini(kanan)\n= 1 − (${r0}/${r.right.length})² − (${r1}/${r.right.length})²\n= ${fmt(r.gr, 4)}`,
        },
        {
          title: 'Weighted Gini & Penurunan dari Parent',
          calc: `Weighted Gini\n= (${r.left.length}/8)×${fmt(r.gl, 4)} + (${r.right.length}/8)×${fmt(r.gr, 4)}\n= ${fmt(r.wg, 4)}   (Gini Gain = 0.5 − ${fmt(r.wg, 4)} = ${fmt(gain, 4)})`,
          result: isBest ? '✓ Kandidat terbaik untuk Root Node!' : 'Bukan yang terkecil — coba kandidat lain.',
        },
      ]));

      tblWrap.innerHTML = '';
      const rows = CANDS.map((cand, idx) => {
        const res = evalCand(cand);
        const name = `${cand.feat === 'x1' ? 'x₁' : 'x₂'} ≤ ${cand.t}`;
        const best = Math.abs(res.wg - 0.2) < 1e-6;
        return [
          best ? `<b>${name}</b>` : name,
          `${res.left.length} data`,
          fmt(res.gl, 4),
          `${res.right.length} data`,
          fmt(res.gr, 4),
          best ? `<b>${fmt(res.wg, 4)}</b> <span class="badge good">terkecil</span>` : fmt(res.wg, 4),
        ];
      });
      tblWrap.append(ML.table(['Kandidat', 'Kiri', 'Gini Kiri', 'Kanan', 'Gini Kanan', 'Weighted Gini'], rows, { highlight: selIdx }));
      plot.redraw();
    }
    update();

    // ---------- overfitting & pruning ----------
    el.append(h('h2', {}, 'Overfitting &amp; Pemangkasan (Pruning)'));
    el.append(h('p', { html: `Jika dibiarkan tumbuh tanpa batas, Decision Tree akan membuat pertanyaan sangat spesifik sampai setiap daun hanya berisi 1 data — artinya model <b>menghafal data latih (overfitting)</b>. Untuk mencegahnya:` }));
    el.append(ML.table(['Parameter', 'Fungsi'], [
      ['<code>max_depth</code>', 'Membatasi kedalaman maksimal pohon (misalnya <code>max_depth=3</code>)'],
      ['<code>min_samples_split</code>', 'Jumlah data minimal agar sebuah node boleh dipecah lagi'],
      ['<code>min_samples_leaf</code>', 'Jumlah data minimal yang harus ada di tiap leaf node'],
    ]));

    el.append(box('info', 'Tidak Perlu Feature Scaling', `
      Berbeda dengan <b>SVM</b> dan <b>Logistic Regression</b>, Decision Tree <b>tidak sensitif terhadap skala fitur</b>
      (tidak butuh <code>StandardScaler</code>), karena pohon hanya membandingkan nilai ambang satu fitur pada satu waktu.`));

    // ---------- kuis ----------
    el.append(h('h2', {}, 'Kuis Singkat'));
    el.append(ML.quiz([
      {
        q: 'Jika sebuah node berisi 5 data kelas 1 dan 0 data kelas 0, berapa nilai Gini Impurity-nya?',
        options: ['0.5', '1.0', '0'],
        answer: 2,
        explain: '1 − (5/5)² − (0/5)² = 0. Node ini sudah 100% murni sehingga menjadi Leaf Node.',
      },
      {
        q: 'Saat memilih Root Node terbaik dari beberapa kandidat split, kandidat mana yang dipilih?',
        options: ['Yang memiliki Weighted Gini paling besar', 'Yang memiliki Weighted Gini paling kecil', 'Yang membagi data menjadi 50:50 tepat'],
        answer: 1,
        explain: 'Weighted Gini paling kecil berarti cabang-cabang hasilnya paling murni (penurunan ketidakmurnian paling besar).',
      },
      {
        q: 'Apakah Decision Tree wajib menggunakan StandardScaler sebelum training?',
        options: ['Ya, karena menggunakan jarak Euclidean', 'Tidak, karena hanya membandingkan ambang batas tiap fitur secara terpisah', 'Ya, jika jumlah kelas lebih dari 2'],
        answer: 1,
        explain: 'Decision Tree membandingkan nilai fitur terhadap threshold (misalnya x₁ ≤ 3.5), sehingga penskalaan tidak mengubah urutan pemisahan.',
      },
    ]));
  },
});

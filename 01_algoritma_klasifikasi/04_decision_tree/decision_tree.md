# Decision Tree

Decision Tree adalah algoritma **supervised learning** yang bekerja seperti **diagram alir (flowchart)** berisi serangkaian pertanyaan ya/tidak untuk mengambil keputusan. Algoritma ini bisa dipakai untuk **klasifikasi** (menentukan kelas) maupun **regresi** (memprediksi angka).

## Ide Utama

Alih-alih mencari rumus garis pemisah seperti SVM atau Logistic Regression, Decision Tree **memecah data secara bertahap** berdasarkan fitur yang paling membedakan kelasnya, sampai terbentuk aturan **if–else** yang jelas.

```
                    ┌──────────────────────┐
                    │   Belajar ≥ 4 jam?   │  ◄── Root Node (pertanyaan pertama)
                    └──────────┬───────────┘
                        Ya     │     Tidak
                   ┌───────────┴───────────┐
                   ▼                       ▼
           ┌───────────────┐      ┌─────────────────┐
           │     LULUS     │      │  Hadir ≥ 70%?   │  ◄── Internal / Decision Node
           └───────────────┘      └────────┬────────┘
           ▲                       Ya      │      Tidak
        Leaf Node                     ┌────┴────┐
        (keputusan akhir)             ▼         ▼
                               ┌─────────┐ ┌─────────────┐
                               │  LULUS  │ │ TIDAK LULUS │  ◄── Leaf Nodes
                               └─────────┘ └─────────────┘
```

Istilah bagian-bagian pohon:
- **Root Node**: titik awal (pertanyaan paling penting yang paling baik memisahkan data).
- **Internal / Decision Node**: titik cabang berikutnya yang mengajukan pertanyaan lanjutan.
- **Branch (Cabang)**: arah jawaban dari suatu pertanyaan (misalnya Ya/Tidak atau `≤ 4` / `> 4`).
- **Leaf Node (Daun)**: ujung pohon yang berisi keputusan akhir (kelas atau nilai prediksi).

## Konsep Penting

### 1. Bagaimana Pohon Memilih Pertanyaan Terbaik?

Di setiap langkah, Decision Tree menguji semua fitur dan memilih fitur yang menghasilkan kelompok paling **"murni"** (paling homogen, tidak tercampur antara kelas Ya dan Tidak).

Ada dua ukuran ketidakmurnian (*impurity*) yang paling sering dipakai:

| Ukuran | Rumus | Nilai 0 artinya | Nilai Maksimal (2 kelas) |
|--------|-------|-----------------|--------------------------|
| **Gini Impurity** (default scikit-learn) | $G = 1 - \sum p_i^2$ | 100% murni (satu kelas saja) | $0.5$ (campur rata 50:50) |
| **Entropy** | $H = -\sum p_i \log_2(p_i)$ | 100% murni (satu kelas saja) | $1.0$ (campur rata 50:50) |

Semakin **kecil** nilai Gini atau Entropy setelah dipecah, semakin bagus pertanyaan tersebut. Pada Entropy, selisih penurunan ketidakmurniannya disebut **Information Gain**.

```
  CAMPUR RATA (tidak murni)              MURNI (satu kelas saja)
  ● ● ● ○ ○ ○                            ● ● ● ● ● ●
  Gini = 0.50  |  Entropy = 1.00         Gini = 0.00  |  Entropy = 0.00
```

### 2. Overfitting dan Pruning (Pemangkasan)

Kalau pohon dibiarkan tumbuh terus tanpa batas, ia akan membuat pertanyaan super spesifik untuk setiap titik data — artinya pohon **menghafal data latih** (**overfitting**) dan gagal memprediksi data baru.

```
  POHON TERLALU DALAM (Overfitting)       POHON TERBATAS (General ✓)
  max_depth = tidak terbatas              max_depth = 3

         [x1 ≤ 5?]                              [x1 ≤ 5?]
         /       \                              /       \
     [x2 ≤ 2?]   ...                        [x2 ≤ 2?]   [LULUS]
      /     \                                /     \
   [x1 ≤ 3?] ...                         [TIDAK]  [LULUS]
    /     \
  ...     ... (sampai 1 daun = 1 data)
```

Cara mencegah overfitting pada Decision Tree (disebut **pre-pruning**):
- `max_depth`: batas maksimal kedalaman pohon.
- `min_samples_split`: jumlah data minimal agar sebuah node boleh dipecah lagi.
- `min_samples_leaf`: jumlah data minimal yang harus ada di setiap leaf node.

## Contoh Hitung Manual

Kita pakai contoh **Prediksi Lulus Ujian** dengan 7 mahasiswa:

| No | Belajar ≥ 4 jam | Hadir ≥ 70% | Lulus? |
|----|-----------------|-------------|--------|
| 1 | Ya | Ya | **Ya** |
| 2 | Ya | Ya | **Ya** |
| 3 | Ya | Tidak | **Ya** |
| 4 | Ya | Tidak | **Ya** |
| 5 | Tidak | Ya | **Ya** |
| 6 | Tidak | Tidak | **Tidak** |
| 7 | Tidak | Tidak | **Tidak** |

Total awal: **5 Ya**, **2 Tidak** (7 data).

### Langkah 1: Hitung Gini Awal (Root)

$$G_{\text{awal}} = 1 - \left(\frac{5}{7}\right)^2 - \left(\frac{2}{7}\right)^2 = 1 - \frac{25}{49} - \frac{4}{49} = \frac{20}{49} \approx 0.408$$

### Langkah 2: Uji Kandidat Root Node

**Kandidat A: Pecah berdasarkan `Belajar ≥ 4 jam`**
- Cabang **Ya** (data 1, 2, 3, 4 → 4 Ya, 0 Tidak):
  $$G_{\text{Ya}} = 1 - \left(\frac{4}{4}\right)^2 - \left(\frac{0}{4}\right)^2 = 0 \quad \text{(sudah murni!)}$$
- Cabang **Tidak** (data 5, 6, 7 → 1 Ya, 2 Tidak):
  $$G_{\text{Tidak}} = 1 - \left(\frac{1}{3}\right)^2 - \left(\frac{2}{3}\right)^2 = 1 - \frac{1}{9} - \frac{4}{9} = \frac{4}{9} \approx 0.444$$
- Rata-rata Gini berbobot:
  $$G_{\text{Belajar}} = \frac{4}{7}(0) + \frac{3}{7}(0.444) \approx 0.190$$

**Kandidat B: Pecah berdasarkan `Hadir ≥ 70%`**
- Cabang **Ya** (data 1, 2, 5 → 3 Ya, 0 Tidak):
  $$G_{\text{Ya}} = 1 - \left(\frac{3}{3}\right)^2 - 0 = 0$$
- Cabang **Tidak** (data 3, 4, 6, 7 → 2 Ya, 2 Tidak):
  $$G_{\text{Tidak}} = 1 - \left(\frac{2}{4}\right)^2 - \left(\frac{2}{4}\right)^2 = 1 - 0.25 - 0.25 = 0.500$$
- Rata-rata Gini berbobot:
  $$G_{\text{Hadir}} = \frac{3}{7}(0) + \frac{4}{7}(0.500) \approx 0.286$$

```
  Perbandingan Gini setelah dipecah:
  • Belajar ≥ 4 jam  : 0.190  ████         ◄── LEBIH KECIL (lebih murni) → PILIH JADI ROOT!
  • Hadir ≥ 70%      : 0.286  ██████
```

### Langkah 3: Pecah Cabang yang Belum Murni

- Cabang `Belajar = Ya` sudah murni (4 Ya, 0 Tidak, Gini = 0) → langsung jadi Leaf Node **LULUS**.
- Cabang `Belajar = Tidak` masih tercampur (data 5, 6, 7 → 1 Ya, 2 Tidak), jadi dipecah lagi dengan fitur yang tersisa (`Hadir ≥ 70%`):
  - `Hadir = Ya` (data 5 → 1 Ya, 0 Tidak, Gini = 0) → Leaf Node **LULUS**.
  - `Hadir = Tidak` (data 6, 7 → 0 Ya, 2 Tidak, Gini = 0) → Leaf Node **TIDAK LULUS**.

Semua daun sudah bernilai Gini = 0, sehingga pembentukan pohon selesai. Hasil akhirnya persis seperti diagram di bagian *Ide Utama*.

## Contoh di Python (scikit-learn)

```python
from sklearn.tree import DecisionTreeClassifier, export_text

# Fitur: [Belajar_>=4 (1/0), Hadir_>=70% (1/0)]
X = [
    [1, 1], [1, 1], [1, 0], [1, 0],
    [0, 1], [0, 0], [0, 0],
]
y = [1, 1, 1, 1, 1, 0, 0]  # 1 = Lulus, 0 = Tidak Lulus

model = DecisionTreeClassifier(criterion='gini', max_depth=3, random_state=42)
model.fit(X, y)

print(export_text(model, feature_names=['Belajar>=4', 'Hadir>=70%']))
print("Prediksi [0, 1]:", model.predict([[0, 1]]))  # Output: [1] (Lulus)
```

> **Penting:** Berbeda dengan SVM dan Logistic Regression, Decision Tree **tidak memerlukan feature scaling** (`StandardScaler` atau `MinMaxScaler`) karena pohon hanya membandingkan nilai ambang (*threshold*) tiap fitur satu per satu.

## Kelebihan dan Kekurangan

| Kelebihan | Kekurangan |
|-----------|------------|
| Sangat mudah dipahami dan divisualisasikan (berupa aturan if–else) | Mudah **overfitting** jika kedalaman pohon tidak dibatasi |
| Tidak perlu feature scaling (`StandardScaler`) | Tidak stabil: perubahan kecil pada data latih bisa mengubah struktur pohon secara drastis |
| Bisa menangani data numerik maupun kategorikal | Batas keputusannya berbentuk kotak-kotak (tegak lurus sumbu), kurang mulus untuk pola diagonal |

> **Catatan:** Karena satu Decision Tree rawan overfitting dan tidak stabil, di praktik nyata algoritma ini sering digabung menjadi banyak pohon sekaligus — misalnya **Random Forest** atau **XGBoost** (ensemble learning).

## Dibandingkan dengan SVM dan Logistic Regression

| | Decision Tree | Logistic Regression | SVM |
|---|---|---|---|
| Cara kerja | Memecah data dengan aturan if–else | Kombinasi linear + fungsi sigmoid | Mencari hyperplane dengan margin terbesar |
| Bentuk batas | Kotak-kotak (sejajar sumbu fitur) | Garis lurus (linear) | Garis lurus atau lengkung (kernel) |
| Perlu scaling? | **Tidak perlu** | Perlu | Sangat perlu |
| Interpretasi | **Sangat mudah** (bisa dibaca sebagai aturan) | Mudah (lihat bobot fitur) | Sulit (terutama jika pakai kernel RBF) |

Lihat juga: [SVM](../02_svm/svm.md) dan [Logistic Regression](../01_logistic_regression/logistic_regression.md).

## Kaitan dengan Proyek BISINDO

Untuk klasifikasi gestur BISINDO dari 63 koordinat landmark tangan MediaPipe (`21 titik × x, y, z`), satu Decision Tree tunggal cenderung mudah **overfitting** karena jumlah fiturnya cukup banyak dan koordinat tangan bisa sedikit bergeser antar pengguna. Namun, Decision Tree berguna untuk melihat fitur landmark mana yang paling berpengaruh (*feature importance*), dan menjadi fondasi utama jika ingin memakai **Random Forest** sebagai pembanding SVM.

# K-Nearest Neighbors (KNN)

KNN adalah algoritma **supervised learning** yang paling sederhana: untuk menebak kelas data baru, cari **K data latih yang paling dekat**, lalu ambil **suara terbanyak** (voting) dari kelas tetangga-tetangga itu. KNN bisa dipakai untuk **klasifikasi** (voting kelas) maupun **regresi** (rata-rata nilai tetangga).

## Ide Utama

> "Kamu adalah rata-rata dari orang-orang terdekatmu."

KNN tidak mencari rumus garis (seperti Logistic Regression / SVM) dan tidak membangun pohon (seperti Decision Tree). KNN hanya **menyimpan semua data latih**, lalu saat ada data baru ia **mengukur jarak** ke semua data dan melihat siapa tetangga terdekatnya.

```
   x₂
    8 ┤
    7 ┤              ■ D                 ○ H
    6 ┤          ○ C                 ■ G
    5 ┤
    4 ┤
    3 ┤      ○ B                 ■ F
    2 ┤  ○ A         ★ ?     ■ E
    1 ┤
      └──┬───┬───┬───┬───┬───┬───┬───┬───┬──► x₁
         1   2   3   4   5   6   7   8   9

   ○ = kelas 0     ■ = kelas 1     ★ = data baru (4, 2), kelasnya apa?

   Langkah KNN:  1) hitung jarak ★ ke SEMUA titik
                 2) urutkan dari yang paling dekat
                 3) ambil K teratas
                 4) voting: kelas terbanyak = tebakan
```

### Alur Kerja

```
  ┌─────────────┐    ┌──────────────────┐    ┌────────────────┐    ┌─────────────┐
  │ Data baru ★ │───►│ Hitung jarak ke  │───►│ Urutkan, ambil │───►│ Voting kelas│
  │             │    │ semua data latih │    │ K terdekat     │    │ terbanyak   │
  └─────────────┘    └──────────────────┘    └────────────────┘    └─────────────┘
```

### "Lazy Learner": Tidak Ada Training

```
  ALGORITMA LAIN (eager)                      KNN (lazy)
  ┌──────────────────────────┐                ┌──────────────────────────┐
  │ fit()  : BERAT           │                │ fit()  : RINGAN          │
  │  cari bobot / pohon      │                │  cuma menyimpan data     │
  ├──────────────────────────┤                ├──────────────────────────┤
  │ predict(): RINGAN        │                │ predict(): BERAT         │
  │  tinggal pakai rumus     │                │  hitung jarak ke SEMUA   │
  └──────────────────────────┘                └──────────────────────────┘
```

Karena itu KNN cepat "dilatih", tetapi **lambat saat memprediksi** kalau datanya banyak.

## Konsep Penting

### 1. Ukuran Jarak

| Nama | Rumus (2 fitur) | Bayangan |
|------|-----------------|----------|
| **Euclidean** (default scikit-learn) | $d = \sqrt{(x_1 - a_1)^2 + (x_2 - a_2)^2}$ | Jarak garis lurus (terbang seperti burung) |
| **Manhattan** | $d = \|x_1 - a_1\| + \|x_2 - a_2\|$ | Jarak jalan kaki di kota berbentuk kotak-kotak |

```
  Dari ★ (4,2) ke B (2,3):

   x₂                                Euclidean = √(2² + 1²) = √5 ≈ 2.236  (garis miring)
    3 ┤ B ●                          Manhattan = 2 + 1          = 3      (jalan siku)
      │   │╲
      │   │  ╲
    2 ┤   └───★
      └───┬───┬──► x₁
          2   4
```

Di scikit-learn: `metric='minkowski'` dengan `p=2` (Euclidean, default) atau `p=1` (Manhattan).

### 2. Memilih Nilai K

```
  K terlalu KECIL (K=1)                 K terlalu BESAR (K = semua data)
  ┌────────────────────────────┐        ┌────────────────────────────┐
  │ ikut 1 tetangga saja       │        │ selalu menebak kelas yang  │
  │ → mudah tertipu noise      │        │ paling banyak di dataset   │
  │ → OVERFITTING              │        │ → UNDERFITTING             │
  │ batas kelas bergerigi      │        │ batas kelas terlalu halus  │
  └────────────────────────────┘        └────────────────────────────┘
                ▲                                     ▲
                └─────────── K pas di tengah ─────────┘
                          (cari dengan cross-validation)
```

Tips memilih K:
- Untuk 2 kelas, pakai K **ganjil** (3, 5, 7, ...) supaya voting tidak seri.
- Titik awal yang sering dipakai: $K \approx \sqrt{N}$ (N = jumlah data latih).
- Cara paling benar: coba beberapa K, pilih yang akurasi **validasi**-nya tertinggi (`GridSearchCV`).

### 3. Feature Scaling WAJIB

KNN menghitung jarak, jadi fitur yang angkanya besar akan **mendominasi** jarak. Lihat contoh hitung bagian B di bawah.

### 4. Weighted KNN (Opsional)

Secara default setiap tetangga punya suara sama (`weights='uniform'`). Dengan `weights='distance'`, suara tetangga = $\frac{1}{d}$, jadi tetangga yang lebih dekat suaranya lebih kuat.

## Contoh Hitung Manual

### A. Klasifikasi Titik Baru

Kita pakai **data papan tulis** yang sama dengan [Decision Tree](../04_decision_tree/contoh_hitung_papan.md):

| Titik | x₁ | x₂ | y |
|-------|----|----|---|
| A | 1 | 2 | 0 |
| B | 2 | 3 | 0 |
| C | 3 | 6 | 0 |
| D | 4 | 7 | 1 |
| E | 6 | 2 | 1 |
| F | 7 | 3 | 1 |
| G | 8 | 6 | 1 |
| H | 9 | 7 | 0 |

Data baru: **★ = (4, 2)**. Kelasnya 0 atau 1?

#### Langkah 1: Hitung Jarak Euclidean ke Semua Titik

$$d(★, A) = \sqrt{(4-1)^2 + (2-2)^2} = \sqrt{9 + 0} = \sqrt{9} = 3$$

Lakukan hal yang sama untuk semua titik:

| Titik | Selisih x₁ | Selisih x₂ | Δx₁² + Δx₂² | Jarak d | y |
|-------|-----------|-----------|-------------|---------|---|
| A | 4−1 = 3 | 2−2 = 0 | 9 + 0 = 9 | 3.000 | 0 |
| B | 4−2 = 2 | 2−3 = −1 | 4 + 1 = 5 | 2.236 | 0 |
| C | 4−3 = 1 | 2−6 = −4 | 1 + 16 = 17 | 4.123 | 0 |
| D | 4−4 = 0 | 2−7 = −5 | 0 + 25 = 25 | 5.000 | 1 |
| E | 4−6 = −2 | 2−2 = 0 | 4 + 0 = 4 | 2.000 | 1 |
| F | 4−7 = −3 | 2−3 = −1 | 9 + 1 = 10 | 3.162 | 1 |
| G | 4−8 = −4 | 2−6 = −4 | 16 + 16 = 32 | 5.657 | 1 |
| H | 4−9 = −5 | 2−7 = −5 | 25 + 25 = 50 | 7.071 | 0 |

> **Trik:** untuk *mengurutkan* jarak, akar tidak perlu dihitung. Urutan $d^2$ sama dengan urutan $d$.

#### Langkah 2: Urutkan dari yang Terdekat

```
  Peringkat  Titik  Jarak   Kelas
  ─────────  ─────  ─────   ─────
      1        E    2.000     1    ████
      2        B    2.236     0    ████▌
      3        A    3.000     0    ██████
      4        F    3.162     1    ██████▎
      5        C    4.123     0    ████████▏
      6        D    5.000     1    ██████████
      7        G    5.657     1    ███████████▎
      8        H    7.071     0    ██████████████▏
```

#### Langkah 3: Voting untuk Beberapa Nilai K

| K | Tetangga | Suara kelas 0 | Suara kelas 1 | Tebakan |
|---|----------|---------------|---------------|---------|
| 1 | E | 0 | 1 | **1** |
| 3 | E, B, A | 2 | 1 | **0** |
| 5 | E, B, A, F, C | 3 | 2 | **0** |

```
  K = 1                          K = 3
  ┌─────────────────────┐        ┌─────────────────────┐
  │ E(1)                │        │ E(1)  B(0)  A(0)    │
  │ → kelas 1           │        │ 0 : 2 suara         │
  │                     │        │ 1 : 1 suara         │
  │                     │        │ → kelas 0           │
  └─────────────────────┘        └─────────────────────┘
```

**Pelajaran:** hasil KNN bisa **berubah tergantung K**. Dengan K=1, model ikut satu tetangga terdekat (E). Dengan K=3, dua tetangga kelas 0 (B, A) mengalahkan E.

#### Langkah 4 (Bonus): Weighted KNN dengan K=3

Suara = $\frac{1}{d}$:

| Tetangga | Jarak | Suara = 1/d | Kelas |
|----------|-------|-------------|-------|
| E | 2.000 | 0.500 | 1 |
| B | 2.236 | 0.447 | 0 |
| A | 3.000 | 0.333 | 0 |

- Total kelas 1 = **0.500**
- Total kelas 0 = 0.447 + 0.333 = **0.780**

Kelas 0 tetap menang, tapi selisihnya lebih tipis daripada voting biasa (2 lawan 1).

### B. Kenapa Harus Scaling?

Fitur: **jam belajar** (rentang 0–10) dan **kehadiran %** (rentang 0–100).
Data baru N = (2 jam, 80%). Tetangga calon: Q = (8 jam, 82%) dan R = (2.5 jam, 70%).

**Tanpa scaling:**

| | Δbelajar² | Δhadir² | Jarak |
|---|-----------|---------|-------|
| N→Q | (2−8)² = 36 | (80−82)² = 4 | √40 ≈ **6.32** (lebih dekat) |
| N→R | (2−2.5)² = 0.25 | (80−70)² = 100 | √100.25 ≈ 10.01 |

Kehadiran (angkanya puluhan) menguasai jarak. Q dianggap mirip padahal jam belajarnya beda jauh (2 vs 8).

**Dengan Min-Max scaling** (belajar ÷ 10, hadir ÷ 100): N = (0.2, 0.80), Q = (0.8, 0.82), R = (0.25, 0.70)

| | Δbelajar² | Δhadir² | Jarak |
|---|-----------|---------|-------|
| N→Q | 0.36 | 0.0004 | ≈ 0.600 |
| N→R | 0.0025 | 0.01 | ≈ **0.112** (lebih dekat) |

```
  Tanpa scaling   : tetangga terdekat = Q   (salah kaprah, hadir mendominasi)
  Dengan scaling  : tetangga terdekat = R   (dua fitur dihitung adil)
```

### Cek dengan Python

```python
import math
data = {'A': (1, 2, 0), 'B': (2, 3, 0), 'C': (3, 6, 0), 'D': (4, 7, 1),
        'E': (6, 2, 1), 'F': (7, 3, 1), 'G': (8, 6, 1), 'H': (9, 7, 0)}
baru = (4, 2)

urut = sorted(data.items(), key=lambda kv: math.dist(baru, kv[1][:2]))
for nama, (x1, x2, y) in urut:
    print(nama, round(math.dist(baru, (x1, x2)), 3), y)

for k in (1, 3, 5):
    suara = [y for _, (_, _, y) in urut[:k]]
    print(f"K={k}: tetangga={[n for n, _ in urut[:k]]} -> kelas {max(set(suara), key=suara.count)}")
# K=1 -> kelas 1, K=3 -> kelas 0, K=5 -> kelas 0
```

## Contoh di Python (scikit-learn)

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X = [[1, 2], [2, 3], [3, 6], [4, 7], [6, 2], [7, 3], [8, 6], [9, 7]]
y = [0, 0, 0, 1, 1, 1, 1, 0]

# Tanpa scaling (fitur di sini sudah satu skala, jadi aman)
for k in (1, 3, 5):
    model = KNeighborsClassifier(n_neighbors=k)   # metric Euclidean default
    model.fit(X, y)                               # cuma menyimpan data
    print(k, model.predict([[4, 2]]))             # 1 -> [1], 3 -> [0], 5 -> [0]

# Untuk data nyata: SELALU pakai scaler di dalam pipeline
model = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5, weights='distance'))
```

Mencari K terbaik:

```python
from sklearn.model_selection import GridSearchCV
grid = GridSearchCV(
    make_pipeline(StandardScaler(), KNeighborsClassifier()),
    {'kneighborsclassifier__n_neighbors': [1, 3, 5, 7, 9, 11]},
    cv=5,
)
# grid.fit(X_train, y_train); print(grid.best_params_)
```

## Kelebihan dan Kekurangan

| Kelebihan | Kekurangan |
|-----------|------------|
| Sangat mudah dipahami, tanpa rumus training | **Lambat saat prediksi**: harus hitung jarak ke semua data latih |
| Tidak ada asumsi bentuk data, batas kelas bisa berbentuk apa saja | Boros memori: semua data latih harus disimpan |
| Data baru tinggal ditambahkan, tanpa melatih ulang | **Wajib feature scaling** |
| Bisa untuk banyak kelas langsung | Lemah di data berdimensi tinggi (*curse of dimensionality*): semua titik jadi "sama jauhnya" |

## Dibandingkan dengan Algoritma Lain

| | KNN | Decision Tree | Logistic Regression | SVM |
|---|---|---|---|---|
| Cara kerja | Voting K tetangga terdekat | Aturan if–else | Garis + sigmoid | Garis dengan margin terbesar |
| Training | **Tidak ada** (simpan data) | Bangun pohon | Cari bobot | Cari hyperplane |
| Prediksi | Lambat (hitung semua jarak) | Cepat | Cepat | Cepat |
| Bentuk batas | Bebas, mengikuti data | Kotak-kotak | Lurus | Lurus / lengkung (kernel) |
| Perlu scaling? | **Sangat perlu** | Tidak perlu | Perlu | Sangat perlu |
| Hyperparameter utama | K, metric, weights | max_depth | C | C, gamma |

Lihat juga: [Decision Tree](../04_decision_tree/decision_tree.md), [SVM](../02_svm/svm.md), [Logistic Regression](../01_logistic_regression/logistic_regression.md).

## Kaitan dengan Proyek BISINDO

Untuk 63 fitur landmark MediaPipe (`21 titik × x, y, z`), KNN adalah **baseline** yang bagus: gestur yang mirip pasti koordinat landmark-nya berdekatan. Yang perlu diperhatikan:
- Normalisasi dulu posisi tangan (misal relatif terhadap pergelangan) lalu `StandardScaler`, supaya jarak tidak dipengaruhi posisi/ukuran tangan di kamera.
- Kalau datasetnya ribuan frame, prediksi real-time bisa terasa lambat. SVM biasanya lebih cepat saat prediksi.
- Bandingkan akurasinya dengan SVM sebagai model utama.

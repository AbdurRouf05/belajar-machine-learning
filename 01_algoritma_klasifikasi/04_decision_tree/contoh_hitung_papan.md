# Decision Tree

## 1. Dataset

| data | x1 | x2 | y |
|------|----|----|---|
| A | 1 | 2 | 0 |
| B | 2 | 3 | 0 |
| C | 3 | 6 | 0 |
| D | 4 | 7 | 1 |
| E | 6 | 2 | 1 |
| F | 7 | 3 | 1 |
| G | 8 | 6 | 1 |
| H | 9 | 7 | 0 |

### Gini Parent (Gini Awal)

**Gini Parent** adalah nilai ketidakmurnian (*impurity*) dari sebuah node **sebelum dipecah** (disebut *parent* karena akan menjadi induk bagi cabang kiri dan kanan). Nilainya berada di rentang `0` (100% murni, satu kelas saja) sampai `0.5` (paling tercampur, 50:50), dan dipakai sebagai patokan awal untuk melihat apakah suatu pemisahan (*split*) berhasil menurunkan ketidakmurnian.

Total data = 8 (kelas `0` = 4, kelas `1` = 4).

$$\text{Gini}(\text{parent}) = 1 - \sum_{k} p_k^2$$

$$= 1 - \left(\frac{4}{8}\right)^2 - \left(\frac{4}{8}\right)^2$$

$$= 1 - 0.25 - 0.25 = 0.5$$

---

## 2. Sort Fitur dan Generate Candidate Threshold

Ambil nilai unik yang sudah diurutkan (*sorted*), lalu hitung titik tengah (*midpoint*) di antara dua nilai yang bersebelahan:

- **Fitur `x1`** (sorted): `[1, 2, 3, 4, 6, 7, 8, 9]`
  - Kandidat threshold:
    - $(1+2)/2 = 1.5$
    - $(2+3)/2 = 2.5$
    - $(3+4)/2 = 3.5$
    - $(4+6)/2 = 5$
    - $(6+7)/2 = 6.5$
    - $(7+8)/2 = 7.5$
    - $(8+9)/2 = 8.5$
  - `x1_candidates = [1.5, 2.5, 3.5, 5, 6.5, 7.5, 8.5]`

- **Fitur `x2`** (sorted): `[2, 2, 3, 3, 6, 6, 7, 7]` → unik: `[2, 3, 6, 7]`
  - Kandidat threshold:
    - $(2+3)/2 = 2.5$
    - $(3+6)/2 = 4.5$
    - $(6+7)/2 = 6.5$
  - `x2_candidates = [2.5, 4.5, 6.5]`

---

## 3. Menghitung Weighted Gini Seluruh Kandidat pada Root

Rumus:

$$\text{Weighted Gini} = \frac{n_{\text{kiri}}}{8}\cdot\text{Gini}(\text{kiri}) + \frac{n_{\text{kanan}}}{8}\cdot\text{Gini}(\text{kanan})$$

Contoh hitung untuk `x1 <= 3.5`:

- **Kiri** (A, B, C → `y = [0, 0, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{3}{3}\right)^2 - \left(\frac{0}{3}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (D–H → `y = [1, 1, 1, 1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{4}{5}\right)^2 - \left(\frac{1}{5}\right)^2 \\
  &= 1 - 0.64 - 0.04 \\
  &= 0.32
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{3}{8}(0) + \frac{5}{8}(0.32) \\
  &= 0 + 0.20 \\
  &= \mathbf{0.20}
  \end{aligned}$$

Rekap seluruh kandidat:

| Kandidat | Kiri ($\le t$) | Gini Kiri | Kanan ($> t$) | Gini Kanan | Weighted Gini |
|---|---|---|---|---|---|
| `x1 <= 1.5` | 1 (0:1, 1:0) | 0 | 7 (0:3, 1:4) | 0.4898 | 0.4286 |
| `x1 <= 2.5` | 2 (0:2, 1:0) | 0 | 6 (0:2, 1:4) | 0.4444 | 0.3333 |
| **`x1 <= 3.5`** | **3 (0:3, 1:0)** | **0** | **5 (0:1, 1:4)** | **0.3200** | **0.2000 ← terkecil** |
| `x1 <= 5` | 4 (0:3, 1:1) | 0.3750 | 4 (0:1, 1:3) | 0.3750 | 0.3750 |
| `x1 <= 6.5` | 5 (0:3, 1:2) | 0.4800 | 3 (0:1, 1:2) | 0.4444 | 0.4667 |
| `x1 <= 7.5` | 6 (0:3, 1:3) | 0.5000 | 2 (0:1, 1:1) | 0.5000 | 0.5000 |
| `x1 <= 8.5` | 7 (0:3, 1:4) | 0.4898 | 1 (0:1, 1:0) | 0 | 0.4286 |
| `x2 <= 2.5` | 2 (0:1, 1:1) | 0.5000 | 6 (0:3, 1:3) | 0.5000 | 0.5000 |
| `x2 <= 4.5` | 4 (0:2, 1:2) | 0.5000 | 4 (0:2, 1:2) | 0.5000 | 0.5000 |
| `x2 <= 6.5` | 6 (0:3, 1:3) | 0.5000 | 2 (0:1, 1:1) | 0.5000 | 0.5000 |

---

## 4. Keputusan Root Node

Kandidat dengan **Weighted Gini terkecil** adalah **`x1 <= 3.5`** dengan nilai **0.2000** (penurunan impurity / Gini Gain = $0.5 - 0.2 = 0.3$).

- Cabang kiri (`x1 <= 3.5`, data A, B, C) sudah murni (`y = 0`, Gini = 0) → menjadi **Leaf Node `y = 0`**.
- Cabang kanan (`x1 > 3.5`, data D, E, F, G, H) masih tercampur (`y = [1,1,1,1,0]`, Gini = 0.32) → **harus dievaluasi lagi** (bagian 5).

```
                 ┌─────────────┐
                 │  x1 <= 3.5  │
                 └──────┬──────┘
               Ya       │       Tidak
             ┌──────────┴──────────┐
             ▼                     ▼
       ┌───────────┐        ┌─────────────────┐
       │   y = 0   │        │   D,E,F,G,H     │
       │  (A,B,C)  │        │  Gini = 0.32    │  ◄── belum murni, dipecah lagi
       └───────────┘        └─────────────────┘
```

---

## 5. Evaluasi Node Kanan (D, E, F, G, H)

Sekarang node kanan diperlakukan seperti "root baru": langkahnya **sama persis** dengan bagian 1–3, hanya datanya tinggal 5.

| data | x1 | x2 | y |
|------|----|----|---|
| D | 4 | 7 | 1 |
| E | 6 | 2 | 1 |
| F | 7 | 3 | 1 |
| G | 8 | 6 | 1 |
| H | 9 | 7 | 0 |

### 5.1 Gini Parent (Weighted Gini Awal)

Total data = 5 (kelas `1` = 4, kelas `0` = 1).

$$\text{Gini}(\text{parent}) = 1 - \sum_{k} p_k^2$$

$$= 1 - \left(\frac{4}{5}\right)^2 - \left(\frac{1}{5}\right)^2$$

$$= 1 - 0.64 - 0.04$$

$$= \mathbf{0.32}$$

### 5.2 Sort Fitur dan Generate Kandidat

- **Fitur `x1`** (sorted): `[4, 6, 7, 8, 9]`
  - $(4+6)/2 = 5$
  - $(6+7)/2 = 6.5$
  - $(7+8)/2 = 7.5$
  - $(8+9)/2 = 8.5$
  - `x1_candidates = [5, 6.5, 7.5, 8.5]`

- **Fitur `x2`** (sorted): `[2, 3, 6, 7, 7]` → unik: `[2, 3, 6, 7]`
  - $(2+3)/2 = 2.5$
  - $(3+6)/2 = 4.5$
  - $(6+7)/2 = 6.5$
  - `x2_candidates = [2.5, 4.5, 6.5]`

```
  x1 :   4     6     7     8     9         x2 :   2     3     6     7
         D     E     F     G     H                E     F     G    D,H
         1     1     1     1     0                1     1     1    1,0
            ▲     ▲     ▲     ▲                      ▲     ▲     ▲
            5    6.5   7.5   8.5                    2.5   4.5   6.5
```

### 5.3 Menghitung Weighted Gini Seluruh Kandidat

Rumus (N = 5):

$$\text{Gini} = 1 - \sum_k p_k^2 \qquad \text{Weighted Gini} = \frac{n_{\text{kiri}}}{5}\cdot\text{Gini}(\text{kiri}) + \frac{n_{\text{kanan}}}{5}\cdot\text{Gini}(\text{kanan})$$

Kemudian **split** data untuk setiap kandidat dan **uji satu per satu**.

**Contoh: `x1 <= 8.5`**

- **Kiri** (D, E, F, G → `y = [1, 1, 1, 1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{4}{4}\right)^2 - \left(\frac{0}{4}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (H → `y = [0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{0}{1}\right)^2 - \left(\frac{1}{1}\right)^2 \\
  &= 1 - 0 - 1 \\
  &= 0
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{4}{5}(0) + \frac{1}{5}(0) \\
  &= \mathbf{0}
  \end{aligned}$$

Kandidat lain dihitung dengan cara yang sama:

**`x1 <= 5`**

- **Kiri** (D → `y = [1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{1}{1}\right)^2 - \left(\frac{0}{1}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (E, F, G, H → `y = [1, 1, 1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{3}{4}\right)^2 - \left(\frac{1}{4}\right)^2 \\
  &= 1 - 0.5625 - 0.0625 \\
  &= 0.375
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{1}{5}(0) + \frac{4}{5}(0.375) \\
  &= 0 + 0.3 \\
  &= \mathbf{0.3000}
  \end{aligned}$$

**`x1 <= 6.5`**

- **Kiri** (D, E → `y = [1, 1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{2}{2}\right)^2 - \left(\frac{0}{2}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (F, G, H → `y = [1, 1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{2}{3}\right)^2 - \left(\frac{1}{3}\right)^2 \\
  &= 1 - 0.4444 - 0.1111 \\
  &= 0.4444
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{2}{5}(0) + \frac{3}{5}(0.4444) \\
  &= 0 + 0.2667 \\
  &= \mathbf{0.2667}
  \end{aligned}$$

**`x1 <= 7.5`**

- **Kiri** (D, E, F → `y = [1, 1, 1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{3}{3}\right)^2 - \left(\frac{0}{3}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (G, H → `y = [1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{1}{2}\right)^2 - \left(\frac{1}{2}\right)^2 \\
  &= 1 - 0.25 - 0.25 \\
  &= 0.5
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{3}{5}(0) + \frac{2}{5}(0.5) \\
  &= 0 + 0.2 \\
  &= \mathbf{0.2000}
  \end{aligned}$$

**`x2 <= 2.5`**

- **Kiri** (E → `y = [1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{1}{1}\right)^2 - \left(\frac{0}{1}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (D, F, G, H → `y = [1, 1, 1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{3}{4}\right)^2 - \left(\frac{1}{4}\right)^2 \\
  &= 1 - 0.5625 - 0.0625 \\
  &= 0.375
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{1}{5}(0) + \frac{4}{5}(0.375) \\
  &= 0 + 0.3 \\
  &= \mathbf{0.3000}
  \end{aligned}$$

**`x2 <= 4.5`**

- **Kiri** (E, F → `y = [1, 1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{2}{2}\right)^2 - \left(\frac{0}{2}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (D, G, H → `y = [1, 1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{2}{3}\right)^2 - \left(\frac{1}{3}\right)^2 \\
  &= 1 - 0.4444 - 0.1111 \\
  &= 0.4444
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{2}{5}(0) + \frac{3}{5}(0.4444) \\
  &= 0 + 0.2667 \\
  &= \mathbf{0.2667}
  \end{aligned}$$

**`x2 <= 6.5`**

- **Kiri** (E, F, G → `y = [1, 1, 1]`):

  $$\begin{aligned}
  \text{Gini}(\text{kiri}) &= 1 - \left(\frac{3}{3}\right)^2 - \left(\frac{0}{3}\right)^2 \\
  &= 1 - 1 - 0 \\
  &= 0
  \end{aligned}$$

- **Kanan** (D, H → `y = [1, 0]`):

  $$\begin{aligned}
  \text{Gini}(\text{kanan}) &= 1 - \left(\frac{1}{2}\right)^2 - \left(\frac{1}{2}\right)^2 \\
  &= 1 - 0.25 - 0.25 \\
  &= 0.5
  \end{aligned}$$

- **Weighted Gini**:

  $$\begin{aligned}
  \text{Weighted Gini} &= \frac{3}{5}(0) + \frac{2}{5}(0.5) \\
  &= 0 + 0.2 \\
  &= \mathbf{0.2000}
  \end{aligned}$$

Rekap seluruh kandidat di node kanan:

| Kandidat | Kiri ($\le t$) | Gini Kiri | Kanan ($> t$) | Gini Kanan | Weighted Gini |
|---|---|---|---|---|---|
| `x1 <= 5` | D (0:0, 1:1) | 0 | E,F,G,H (0:1, 1:3) | 0.3750 | 0.3000 |
| `x1 <= 6.5` | D,E (0:0, 1:2) | 0 | F,G,H (0:1, 1:2) | 0.4444 | 0.2667 |
| `x1 <= 7.5` | D,E,F (0:0, 1:3) | 0 | G,H (0:1, 1:1) | 0.5000 | 0.2000 |
| **`x1 <= 8.5`** | **D,E,F,G (0:0, 1:4)** | **0** | **H (0:1, 1:0)** | **0** | **0.0000 ← terkecil** |
| `x2 <= 2.5` | E (0:0, 1:1) | 0 | D,F,G,H (0:1, 1:3) | 0.3750 | 0.3000 |
| `x2 <= 4.5` | E,F (0:0, 1:2) | 0 | D,G,H (0:1, 1:2) | 0.4444 | 0.2667 |
| `x2 <= 6.5` | E,F,G (0:0, 1:3) | 0 | D,H (0:1, 1:1) | 0.5000 | 0.2000 |

```
  Weighted Gini node kanan (makin pendek makin bagus):
  x1 <= 5    0.3000  ██████████████████████████████
  x1 <= 6.5  0.2667  ███████████████████████████
  x1 <= 7.5  0.2000  ████████████████████
  x1 <= 8.5  0.0000                                ◄── PILIH
  x2 <= 2.5  0.3000  ██████████████████████████████
  x2 <= 4.5  0.2667  ███████████████████████████
  x2 <= 6.5  0.2000  ████████████████████
```

### 5.4 Keputusan Node Kanan

Split terbaik adalah **`x1 <= 8.5`** dengan Weighted Gini **0** (Gini Gain = $0.32 - 0 = 0.32$).

- Kiri (D, E, F, G) murni `y = 1` → **Leaf Node `y = 1`**.
- Kanan (H) murni `y = 0` → **Leaf Node `y = 0`**.

Semua daun sudah Gini = 0, jadi pembentukan pohon **selesai**.

---

## 6. Pohon Akhir

```
                 ┌─────────────┐
                 │  x1 <= 3.5  │  (Weighted Gini = 0.2000)
                 └──────┬──────┘
               Ya       │       Tidak
             ┌──────────┴──────────┐
             ▼                     ▼
       ┌───────────┐        ┌─────────────┐
       │   y = 0   │        │  x1 <= 8.5  │
       │  (A,B,C)  │        └──────┬──────┘
       └───────────┘        Ya     │     Tidak
                          ┌────────┴────────┐
                          ▼                 ▼
                    ┌───────────┐     ┌───────────┐
                    │   y = 1   │     │   y = 0   │
                    │ (D,E,F,G) │     │    (H)    │
                    └───────────┘     └───────────┘
```

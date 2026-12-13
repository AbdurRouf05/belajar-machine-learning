# TF-IDF (Term Frequency – Inverse Document Frequency)

TF-IDF adalah metode **feature extraction** untuk mengubah kumpulan teks menjadi **vektor angka**, dengan cara memberi bobot lebih tinggi pada kata yang **sering muncul di suatu dokumen** namun **jarang muncul di dokumen lain**.

## Ide Utama

Model Machine Learning tidak bisa membaca teks mentah secara langsung — teks harus diubah menjadi angka. Kalau kita hanya menghitung jumlah kemunculan kata (**Bag of Words / CountVectorizer**), kata umum seperti `"yang"`, `"dan"`, atau `"adalah"` akan mendominasi karena sering muncul di mana-mana, padahal tidak membedakan isi dokumen.

TF-IDF menyelesaikan masalah ini dengan mengalikan dua hal:

```
  TF  (Term Frequency)          = seberapa SERING kata muncul di dokumen INI
  IDF (Inverse Doc Frequency)   = seberapa LANGKA kata di SELURUH dokumen
  ──────────────────────────────────────────────────────────────────────────
  TF-IDF = TF × IDF             → tinggi jika kata khas untuk dokumen ini
```

```
  Kata umum ("dan", "di")   : TF tinggi, IDF rendah  → TF-IDF KECIL
  Kata khas ("skripsi")     : TF tinggi, IDF tinggi  → TF-IDF BESAR  ✓
```

## Rumus

1. **Term Frequency (TF)**: jumlah kemunculan kata $t$ di dokumen $d$ (atau proporsinya terhadap panjang dokumen):

   $$\text{TF}(t, d) = \text{jumlah kemunculan kata } t \text{ di dokumen } d$$

2. **Inverse Document Frequency (IDF)**: mengukur kelangkaan kata di antara $N$ total dokumen ($df(t)$ = jumlah dokumen yang mengandung kata $t$):

   - Rumus umum (buku teks):
     $$\text{IDF}(t) = \log\left(\frac{N}{df(t)}\right)$$

   - Rumus default `scikit-learn` (ditambah 1 agar tidak pernah nol atau dibagi nol):
     $$\text{IDF}(t) = \ln\left(\frac{1 + N}{1 + df(t)}\right) + 1$$

3. **TF-IDF**:

   $$\text{TF-IDF}(t, d) = \text{TF}(t, d) \times \text{IDF}(t)$$

Biasanya hasil vektor tiap dokumen juga dinormalisasi dengan **L2 normalization** (dibagi panjang vektornya) agar dokumen panjang dan dokumen pendek bisa dibandingkan secara adil.

## Contoh Hitung Manual

Misalkan ada 3 dokumen ($N = 3$):
- **Dok 1**: `"kucing lucu"`
- **Dok 2**: `"kucing tidur"`
- **Dok 3**: `"anjing lucu"`

Hitung TF-IDF untuk **Dok 2 (`"kucing tidur"`)** memakai rumus `scikit-learn`:

1. **TF di Dok 2**: `kucing = 1`, `tidur = 1`.
2. **IDF**:
   - `kucing` muncul di 2 dokumen (Dok 1, Dok 2) → $\ln\left(\frac{1+3}{1+2}\right) + 1 = \ln(4/3) + 1 = 1.288$
   - `tidur` hanya muncul di 1 dokumen (Dok 2) → $\ln\left(\frac{1+3}{1+1}\right) + 1 = \ln(2) + 1 = 1.693$
3. **TF × IDF**:
   - `kucing` $= 1 \times 1.288 = 1.288$
   - `tidur` $= 1 \times 1.693 = 1.693$
4. **L2 Normalisasi** (panjang vektor $= \sqrt{1.288^2 + 1.693^2} = 2.127$):
   - `kucing` $= 1.288 / 2.127 = \mathbf{0.61}$
   - `tidur` $= 1.693 / 2.127 = \mathbf{0.80}$

Terlihat bahwa `"tidur"` mendapat bobot lebih besar (`0.80` > `0.61`) karena kata itu paling menjadi ciri khas Dok 2.

## Contoh di Python (scikit-learn)

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

dokumen = [
    "kucing lucu",
    "kucing tidur",
    "anjing lucu",
]

vectorizer = TfidfVectorizer()
tfidf_matrix = vectorizer.fit_transform(dokumen)

print(vectorizer.get_feature_names_out())  # ['anjing', 'kucing', 'lucu', 'tidur']
print(tfidf_matrix.toarray().round(2))

# Cari dokumen paling mirip dengan query
query_vec = vectorizer.transform(["kucing lucu"])
print(cosine_similarity(query_vec, tfidf_matrix).round(2))  # [[1.   0.43 0.43]]
```

Penjelasan detail tiap library di praktikum ini ada di [penjelasan_library.md](penjelasan_library.md).

## Kelebihan dan Kekurangan

| Kelebihan | Kekurangan |
|-----------|------------|
| Sederhana, cepat, dan mudah diinterpretasi | Tidak memahami makna/sinonim (`"mobil"` dan `"kendaraan"` dianggap berbeda total) |
| Efektif untuk klasifikasi teks (spam, sentimen) dan pencarian dokumen | Mengabaikan urutan kata (`"kucing kejar anjing"` = `"anjing kejar kucing"`) |
| Otomatis menekan bobot kata umum | Menghasilkan vektor besar dan banyak nol (*sparse*) jika kosakata sangat banyak |

## Dibandingkan dengan Word2Vec

| | TF-IDF | Word2Vec |
|---|---|---|
| Dasar bobot | Frekuensi & kelangkaan kata | Konteks kemunculan kata (makna semantik) |
| Bentuk vektor | *Sparse* (panjang = jumlah kosakata, banyak angka 0) | *Dense* (panjang tetap, misalnya 100–300 dimensi) |
| Paham sinonim? | Tidak | Ya (kata bermakna mirip punya vektor berdekatan) |

Lihat juga: [Word2Vec](../02_word2vec/word2vec.md) dan [Naive Bayes](../../01_algoritma_klasifikasi/03_naive_bayes/naive_bayes.md) (sering dipasangkan dengan TF-IDF untuk klasifikasi teks).

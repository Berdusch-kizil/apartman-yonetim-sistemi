# Koru Rezidans – Apartman Yönetim Sistemi

Rol bazlı gizlilik ve 3B/2B mimari dijital ikiz odaklı bir apartman yönetim sistemi arayüz prototipi. Sitedeki tüm kişi ve daire bilgileri demo verisidir.

🔗 **Canlı demo:** https://apartman-yonetim-sistemi-mauve.vercel.app

![Koru Rezidans ekran görüntüsü](docs/ekran-goruntusu.png)

## Özellikler

- **3B mimari maket:** A ve B Blok, 6 kat, 24 daire. Sürükleyerek döndürme, tekerlekle yakınlaştırma, daireye tıklayarak seçme
- **2B mimari cephe** görünümü, kat vurgusu ve teknik çizim modu
- Hazır kamera açıları: genel görünüm, giriş bariyeri, cam asansör
- Maketle eşzamanlı çalışan daire seçim paneli
- **Rol bazlı gizlilik:** Rol seçilmeden tüm daireler nötr görünür. Doluluk ve aile bilgisi yalnızca yetkili rollere açılır.
  - **Sakin:** misafir, arıza, aidat, deprem yoklaması ve mahalle
  - **Yönetici:** para özeti, bakım, yoklama ve taşınma
  - **Güvenlik:** kapı araması, içeridekiler ve usta girişi
- Sayfa geçişleri ve etkileşimli bileşenlerde Motion animasyonları

## Kullanılan Teknolojiler

- [Next.js](https://nextjs.org/) ve React
- TypeScript
- Three.js, React Three Fiber ve Drei (3B maket)
- Motion (animasyonlar)
- Tailwind CSS
- Lucide (ikonlar)

## Çalıştırma

[Node.js](https://nodejs.org/) gerekir.

```bash
npm install
npm run dev
```

Ardından tarayıcıda `http://localhost:3000` adresini açın.

---

Geliştiren: **Berdan Kızıl** · [LinkedIn](https://www.linkedin.com/in/berdankizil)

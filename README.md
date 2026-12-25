# Naak

8x8 tahtada sıra tabanlı hayvan savaşı oyunu. İki oyuncu ya da bilgisayara karşı, taraf başına 8 hayvan, toplam 46 hayvan. Çizgi roman tarzında, yalnız iPhone, dik ekran.

## Çalıştırma
Node 22 gerekir.

    npm install
    npm run dev      → http://localhost:3000
    npm run ios      → oyunu iPhone projesine (ios/) kopyalar

## Klasörler
| Yer | İçinde ne var |
|---|---|
| `oyun/` | Oyunun kodu. **Değişiklik burada yapılır.** |
| `www/*.glb` | 46 hayvanın 3D modeli ve animasyonları |
| `www/` geri kalanı | `npm run dev` ya da `npm run ios` ile otomatik oluşur, elle değiştirme |
| `ios/` | iPhone projesi (Capacitor 8, Swift Package Manager) |
| `arac/` | Hazırlama, deneme sunucusu ve model küçültme araçları |
| `codemagic.yaml` | Codemagic derlemeleri: `deneme` ve `testflight` |

## Kod
| Dosya | Görevi |
|---|---|
| `engine.js` | Kurallar ve hayvan listesi. Ekrandan bağımsız çalışır. |
| `matris.js` | Hayvan çiftlerine göre hasar, savunma, yetenek ve zehir hesabı |
| `ai.js` | Bilgisayar rakibi (kolay, orta, zor) |
| `game.js` | Arayüz, kamera, efektler, hamlelerin gösterimi, kayıt |
| `world.js` | Tahta ve taş avlu sahnesi |
| `figures.js` | Modelleri yükler; her hayvanın animasyon zamanlamaları |
| `comic.js` | Çizgi roman malzemesi ve siyah kontur |
| `yuz.js` | Hayvanların küçük resimleri |

Düz JavaScript ve three.js 0.128 kullanır. Dosyalar `index.html` içindeki sırayla yüklenir. React ya da TypeScript yok; three.js sürümü yükseltilirse malzeme kodu ve yükleyici bozulur.

## Oyun kuralları
- Takım 8 hayvan, en fazla 24 puan, aynı sınıftan en fazla 3.
- Her turda 2 farklı hayvan oynar; başlayan taraf ilk turda 1.
- Hayvan önce yürür, sonra saldırır, yeteneğini kullanır ya da savunur.
- Hasar eşleşmeye bağlıdır (ağırlık, silah, deri, çeviklik, doğadaki av ilişkisi).
- Zehirlilerin ısırığı hafiftir; zehir birkaç tur boyunca can götürür.
- Ölen hayvan maç boyunca dışarıda kalır. En fazla 30 tur.

## Korunması gereken kararlar
- Hayvan eklenmeyecek, tahtanın üstüne engel konmayacak.
- Yalnız çizgi roman tarzı. Modeller gerçek hayvan renginde, siyah çizgiler durur.
- Her hayvanın animasyonları ve özel saldırısı kendine özgü.
- Saldırı abartılı ama yükseğe çıkmaz (kutup ayısı ve at hariç). Savunma duruştan doğrudan alçak gardı alır.
- Darbeyi karşılamada sarı patlama yok. Hayvanlar dumanın içinden doğar.

## Sırada
Ses, seviyeler, online oyun (Firebase), gerçek iPhone testi, App Store.

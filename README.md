# Stalker AI - Derin Web Arama

Modern ve güçlü bir web arama uygulaması. Tavily Search API kullanarak internette kapsamlı isim araması yapar.

## Özellikler

- 🎨 Modern ve şık kullanıcı arayüzü
- 🔍 Tavily Search API ile derinlemesine web araması
- 📊 Maksimum 100 alakalı sonuç
- ⚡ Next.js 14 ile yüksek performans
- 🎯 Responsive tasarım
- 🆓 Ücretsiz API kullanımı (1000 istek/ay)
- 💰 Google AdSense entegrasyonu ile para kazanma
- 🔗 Affiliate/referral sistemi
- 📢 Başka sitelerde gösterilebilen embed reklam sistemi

## Kurulum

1. Bağımlılıkları yükleyin:
```bash
npm install
```

2. Environment değişkenlerini ayarlayın:
```bash
cp .env.example .env
```

`.env` dosyasına gerekli değişkenleri ekleyin:
```
# Tavily API Key (Zorunlu)
TAVILY_API_KEY=your_tavily_api_key_here

# Google AdSense (Opsiyonel - Para kazanmak için)
NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-xxxxxxxxxxxxx
NEXT_PUBLIC_ADSENSE_SLOT_INLINE=1234567890
NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR=0987654321

# Site URL (Embed sistemi için)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

3. Geliştirme sunucusunu başlatın:
```bash
npm run dev
```

4. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## Tavily API Key Alma

1. [Tavily.com](https://tavily.com) adresine gidin
2. Ücretsiz hesap oluşturun
3. Dashboard'dan API key'inizi kopyalayın
4. `.env` dosyasına ekleyin

**Ücretsiz Tier:**
- 1,000 arama isteği/ay
- Advanced search depth
- Tüm özellikler

## Kullanım

1. Ana sayfada isim ve soyisim girin
2. "Başlat" butonuna tıklayın
3. Arama sonuçlarını görüntüleyin

## Reklam Sistemi

### Google AdSense Entegrasyonu

1. [Google AdSense](https://www.google.com/adsense) hesabı oluşturun
2. Client ID'nizi alın (ca-pub-xxxxxxxxxxxxx formatında)
3. `.env` dosyasına `NEXT_PUBLIC_ADSENSE_CLIENT_ID` ekleyin
4. Reklamlar otomatik olarak sayfalarda görünecektir

### Referral/Affiliate Sistemi

- Ana sayfada referral linkinizi paylaşabilirsiniz
- Her kayıt için komisyon kazanabilirsiniz
- Link tıklamaları otomatik olarak takip edilir

### Embed Reklam Sistemi

Başka sitelerde kendi reklamınızı göstermek için:

1. Ana sayfadaki "Embed Kodu" bölümünden kodu alın
2. İstediğiniz temayı ve tipi seçin
3. Kodu başka sitelerde kullanın
4. Reklam tıklamaları ve görüntülemeleri otomatik takip edilir

**Embed API Endpoint:** `/api/embed?type=banner&theme=dark`

## Notlar

- Tavily API key'i olmadan demo modunda çalışır (mock sonuçlar gösterir)
- Gerçek arama için Tavily API key'i gereklidir
- Ücretsiz tier'da ayda 1000 istek hakkınız var
- Google AdSense olmadan da çalışır (placeholder gösterir)

## Teknolojiler

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Tavily Search API (Ücretsiz)


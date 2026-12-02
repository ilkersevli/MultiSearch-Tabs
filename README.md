# MultiSearch Tabs

Tek bir arama sorgusuyla seçili URL şablon gruplarında arka planda yeni tarayıcı sekmeleri açan hafif bir **Manifest V3** tarayıcı uzantısıdır.
<img width="435" height="588" alt="image" src="https://github.com/user-attachments/assets/f930a3df-1fd2-47f8-b5f5-14daa63b8dfb" />

## Öne Çıkan Özellikler

- **Grup Bazlı Sekme Açma:** Tanımlı şablonları 3 ayrı grupta yönetme; tek bir grubu veya tüm grupları yeni sekmelerde açma.
- **Çalışma Zamanı URL Yönetimi:** Popup içindeki ayarlar paneli üzerinden `chrome.storage.local` üzerinde kalıcı olarak URL ekleme ve silme.
- **Güvenli Parametre Enjeksiyonu:** `{model}` yer tutucusunun `encodeURIComponent` ile kodlanarak hedef URL'lere aktarılması.
- **Girdi ve Protokol Doğrulama:** Yalnızca `http://` ve `https://` şemalarına izin verilmesi ve geçersiz URL şablonlarının engellenmesi.
- **Klavye ve Pano Desteği:** Pano okuma (`clipboardRead`) butonu, `Enter` ile hızlı tetikleme ve JSON dışa aktarma.
- **Tema ve Erişilebilirlik:** `prefers-color-scheme` ile açık/koyu tema uyumu, `aria-label` ve `aria-expanded` nitelikleri.

## Teknik Mimari ve Kararlar

- **Manifest V3:** Background/service worker yükü olmadan doğrudan popup yaşam döngüsü ve `chrome.tabs` / `chrome.storage` API'leri ile çalışır.
- **DOM Güvenliği:** Liste render işlemlerinde `innerHTML` yerine `document.createElement` ve `textContent` kullanılarak olası HTML/script enjeksiyonları önlenmiştir.
- **Durum Yönetimi:** Grup verileri `chrome.storage.local` üzerinde saklanır; bozuk veya eksik depolama verileri `normalizeGroups` fonksiyonu ile güvenli biçimde normalize edilir.

## Kurulum ve Yerel Test

1. Depoyu klonlayın:
   ```bash
   git clone [https://github.com/KULLANICI_ADIN/multisearch-tabs.git](https://github.com/KULLANICI_ADIN/multisearch-tabs.git)
   ```

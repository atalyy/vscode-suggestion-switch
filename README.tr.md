<p align="center"><img src="icon.png" width="112" alt="Suggestion Switch"></p>

<h1 align="center">VS Code Suggestion Switch</h1>
<p align="center"><strong>Your code. Your choice. One key.</strong></p>

[![Release](https://img.shields.io/github/v/release/atalyy/vscode-suggestion-switch)](https://github.com/atalyy/vscode-suggestion-switch/releases/latest)
[![MIT](https://img.shields.io/github/license/atalyy/vscode-suggestion-switch)](LICENSE)
[![Downloads](https://img.shields.io/github/downloads/atalyy/vscode-suggestion-switch/total)](https://github.com/atalyy/vscode-suggestion-switch/releases)

[![Download VSIX](https://img.shields.io/badge/Download-VSIX-0969da?style=for-the-badge&logo=github)](https://github.com/atalyy/vscode-suggestion-switch/releases/latest/download/vscode-suggestion-switch.vsix)
[English](README.md)

Editörde **F8** ile otomatik önerileri ve parametre ipuçlarını kapatın. Eski ayarlarınızı geri yüklemek için tekrar basın. Sağ alttaki düğme de aynı işlevi görür.

| Özellik | Davranış |
| --- | --- |
| Öneriler KAPALI | Hızlı önerileri, tetikleyici karakterleri, satır içi önerileri, parametre ipuçlarını, kelime ve snippet önerilerini, Tab tamamlamayı duraklatır. |
| Öneriler AÇIK | Önceki tercihlerinize döner. Daha önce kapattığınız özellikler kapalı kalır. |
| Sınav Modu | Yedi ayarın tümünü kapatır. Süreli çalışmada kalan süreyi gösterir. |
| Düzenleyici | Sözdizimi renkleri, hata işaretleri, lint ve hata ayıklama ayarlarını korur. |

## Kurulum

1. Yukarıdaki düğmeyle son GitHub sürümünü indirin. VS Code 1.100 veya sonrası gerekir.
2. Eklentiler görünümündeki **…** menüsünden **Install from VSIX…** komutunu seçin ve dosyayı açın. Terminalde `code --install-extension vscode-suggestion-switch.vsix` komutunu da kullanabilirsiniz.
3. Bir kod dosyasında **F8** tuşuna basın. Önceden açık olan öneri penceresini **Esc** ile kapatabilirsiniz.

## Kısayollar ve komutlar

Editörde F8, VS Code'un sonraki soruna gitme kısayoluyla çakışır. Klavye Kısayolları ekranında `suggestionSwitch.toggle` aratıp atamayı örneğin **Ctrl+Alt+8** olarak değiştirin. Diğer atamaları kontrol edin.

Komut Paleti'nde **Suggestion Switch** aratın. Önerileri açıp kapatabilir, etkinleştirebilir, devre dışı bırakabilir, sınav modunu başlatıp durdurabilir, özgün ayarları geri yükleyebilir ve ayarları açabilirsiniz.

## Sınav Modu

**Sınav Modunu Başlat** komutuyla 30, 60, 90 dakika veya süresiz çalışmayı seçin. F8, düğme veya **Sınav Modunu Durdur** ile önceki moda dönün. Süre dolunca bu işlem otomatik yapılır. VS Code kapalıysa aynı çalışma alanı tekrar açıldığında süre kontrol edilir.

**Bu bir pratik aracıdır. Güvenli sınav denetimi sağlamaz.** GitHub Copilot dahil standart satır içi öneriler gizlenir. Ctrl+Space ile manuel tamamlama, sohbet, özel öneri arayüzleri ve diğer yapay zekâ araçları kullanılabilir.

## Ayarlar

| Ayar | Varsayılan | İşlev |
| --- | --- | --- |
| `suggestionSwitch.statusBar` | `true` | Düğmeyi gösterir. |
| `suggestionSwitch.notifications` | `true` | Mod değişikliklerini bildirir. |
| `suggestionSwitch.types` | Yedisi de | F8 ve otomatik mod için aşağıdaki adlardan bir liste seçin. |
| `suggestionSwitch.languages` | `[]` | Örneğin `["python","go"]` ile bu dillere geçince önerileri duraklatır, ayrılınca geri yükler. |
| `suggestionSwitch.language` | `auto` | Durum ve mesaj dili için `auto`, `tr` veya `en` seçin. Komut adları VS Code dilini izler. |

`quickSuggestions`, `suggestOnTriggerCharacters`, `inlineSuggest.enabled`, `parameterHints.enabled`, `wordBasedSuggestions`, `snippetSuggestions`, `tabCompletion`.

## Kaldırmadan önce

Otomatik dil listesini temizleyin. Kullandığınız her çalışma alanında **Suggestion Switch: Özgün Ayarları Geri Yükle** komutunu çalıştırın. Klasörsüz kullandıysanız boş bir pencerede de tekrarlayın. Hata olursa yazma izinlerini kontrol edip yeniden deneyin.

Eklenti VS Code ayar API'siyle çalışma alanı ve gerektiğinde klasör ve dil ayarlarını geçici olarak değiştirir. Klasörsüz pencerede kullanıcı ayarları kullanılır ve diğer pencereler etkilenebilir. Geçici ayarları Git'e eklemeyin. Önceden tanımsız değerler geri yüklemede silinir. Eklentinin yazdığından farklı olan güncel değerler korunur.

## Katkıda bulunma

Depoyu klonlayın. Node.js 24 ile aşağıdaki komutları çalıştırın. F5 ile geliştirme penceresini açın. Değişikliği ve test adımlarını içeren bir pull request gönderin.

```sh
npm ci
npm run compile
npm test
npm run test:host
npx @vscode/vsce package
```

## Lisans

[MIT](LICENSE) · atalyy

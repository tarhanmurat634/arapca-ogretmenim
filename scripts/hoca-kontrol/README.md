# Hoca kontrol formları

Uygulamadaki `reviewed: false` dini içerikleri, hocanın telefonda doldurabileceği PDF formlarına çevirir
ve doldurulup geri gelen formları okur. Uygulamanın kendisi bu klasörü kullanmaz.

Gerekenler: Python 3, `pip install pymupdf pypdf`, Playwright (Chromium).

```sh
cd scripts/hoca-kontrol
python3 gen.py        # www/data'dan cikti/html/*.html
node pdf.cjs          # cikti/pdf/*.pdf (yazdırılabilir)
python3 form.py       # cikti/form/*.pdf (doldurulabilir: Doğru / Düzeltme kutuları + not alanı)
python3 oku.py gelen.pdf ...   # kim kontrol etti, kaç satır doğru, düzeltmeler, boş kalanlar
```

Alan adları: `<satır no> dogru`, `<satır no> duzeltme`, `<satır no> not`, ayrıca `kontrol_eden` ve `tarih`.
Satır numaraları (D-12, H-10, S36:4 …) veri dosyalarındaki sıraya göredir; veri değişirse formları yeniden üretin
ve geri gelen formu, gönderilen sürümle karşılaştırarak işleyin.

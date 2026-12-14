"""Chromium PDF'lerine doldurulabilir alan ekler: her satıra Doğru/Düzeltme kutusu ve düzeltme yazı alanı."""
import pymupdf, sys, glob, os, re
os.makedirs('cikti/form', exist_ok=True)
for f in sorted(glob.glob('cikti/pdf/[01]*.pdf')):
    n = os.path.basename(f)
    doc = pymupdf.open(f); cnt = 0; seen = set()
    for page in doc:
        W = page.get_text('words')
        if page.number == 0:
            for lab, nm in (('eden:', 'kontrol_eden'), ('Tarih:', 'tarih')):
                hit = [v for v in W if v[4] == lab]
                if hit:
                    v = hit[0]; t = pymupdf.Widget(); t.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT; t.field_name = nm
                    t.rect = pymupdf.Rect(v[2] + 4, v[1] - 3, v[2] + 190, v[3] + 3); t.text_fontsize = 11
                    t.text_font = 'Helv'; t.border_color = (0.55, 0.7, 0.62); t.fill_color = (0.96, 0.99, 0.97); t.field_value = ''; page.add_widget(t)  # x0,y0,x1,y1,word,...
        # yatay tablo çizgileri (Kontrol sütununda)
        hl = []
        for d in page.get_drawings():
            for it in d['items']:
                if it[0] == 're':
                    r = it[1]
                    if r.height < 2.5 and r.width > 20: hl.append(r)
                elif it[0] == 'l':
                    p1, p2 = it[1], it[2]
                    if abs(p1.y - p2.y) < 1 and abs(p1.x - p2.x) > 20: hl.append(pymupdf.Rect(min(p1.x,p2.x), p1.y, max(p1.x,p2.x), p1.y + .5))
        for w in W:
            if w[4] != 'Doğru': continue
            x0, y0, x1, y1 = w[:4]
            # aynı kutudaki satır numarası (Doğru'nun hemen üstünde)
            no = ' '.join(v[4] for v in W if abs(v[0] - (x0 - 17)) < 8 and y0 - 16 < v[1] < y0 - 2).strip()
            dz = [v for v in W if v[4] == 'Düzeltme:' and abs(v[0] - x0) < 3 and 0 < v[1] - y0 < 25]
            if not no or not dz: print('ATLANDI', n, page.number, no); continue
            key = no; i = 2
            while key in seen: key = f'{no}#{i}'; i += 1
            seen.add(key)
            d = dz[0]; colL = x0 - 22; colR = max(r.x1 for r in hl if r.x0 < x0 < r.x1) if any(r.x0 < x0 < r.x1 for r in hl) else page.rect.width - 34
            below = [r.y0 for r in hl if r.x0 < x0 < r.x1 and r.y0 > d[3] + 3]
            bot = min(below) - 2 if below else page.rect.height - 48
            for nm, yy in ((key + ' dogru', y0), (key + ' duzeltme', d[1])):
                cb = pymupdf.Widget(); cb.field_type = pymupdf.PDF_WIDGET_TYPE_CHECKBOX; cb.field_name = nm
                cb.rect = pymupdf.Rect(x0 - 15.5, yy - 1, x0 - 2, yy + 12.5); cb.border_color = (0.2, 0.2, 0.2); cb.border_width = 1
                cb.field_value = False; page.add_widget(cb)
            tf = pymupdf.Widget(); tf.field_type = pymupdf.PDF_WIDGET_TYPE_TEXT; tf.field_name = key + ' not'
            tf.rect = pymupdf.Rect(colL + 2, d[3] + 2, colR - 2, max(bot, d[3] + 30)); tf.field_flags = pymupdf.PDF_TX_FIELD_IS_MULTILINE
            tf.text_fontsize = 0; tf.border_color = (0.55, 0.7, 0.62); tf.fill_color = (0.96, 0.99, 0.97); tf.field_value = ''
            page.add_widget(tf); cnt += 1
    doc.save('cikti/form/' + n, garbage=3, deflate=True)
    print(n, cnt, 'satır')

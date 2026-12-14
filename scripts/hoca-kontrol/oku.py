#!/usr/bin/env python3
"""Hocadan dönen doldurulmuş formları okur: kim, ne zaman, kaç satır doğru, hangi satırlarda düzeltme var.
Kullanım: python3 oku.py dosya1.pdf [dosya2.pdf ...]"""
import sys, pypdf
def on(v): return v not in (None, '', '/Off', 'Off')
for p in sys.argv[1:]:
    f = pypdf.PdfReader(p).get_fields() or {}
    rows = {}
    for k, v in f.items():
        k = k.decode() if isinstance(k, bytes) else k
        if ' ' not in k: continue
        no, t = k.rsplit(' ', 1); rows.setdefault(no, {})[t] = v.get('/V')
    dog = [n for n, r in rows.items() if on(r.get('dogru'))]
    duz = [(n, (r.get('not') or '').strip()) for n, r in rows.items() if on(r.get('duzeltme')) or (r.get('not') or '').strip()]
    bos = [n for n, r in rows.items() if not on(r.get('dogru')) and not on(r.get('duzeltme')) and not (r.get('not') or '').strip()]
    g = lambda k: (f.get(k) or {}).get('/V') or '—'
    print(f'== {p}\nKontrol eden: {g("kontrol_eden")} · Tarih: {g("tarih")}')
    print(f'Toplam {len(rows)} satır: {len(dog)} doğru, {len(duz)} düzeltme, {len(bos)} boş')
    for n, t in duz: print(f'  {n}: {t or "(düzeltme işaretli, not yazılmamış)"}')
    if bos: print('  Boş kalanlar:', ', '.join(bos[:40]) + (' …' if len(bos) > 40 else ''))

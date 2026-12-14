#!/usr/bin/env python3
"""Hoca kontrolü için okunabilir HTML sayfaları üretir (sonra PDF'e çevrilir)."""
import json, html, re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(HERE + '/../..')
D = ROOT + '/www/data/'
FONT = 'file://' + ROOT + '/www/fonts/amiri-quran-arabic-400-normal.woff2'
OUT = HERE + '/cikti/html/'
os.makedirs(OUT, exist_ok=True)
J = lambda f: json.load(open(D + f))
e = lambda s: html.escape(str(s if s is not None else ''))
AR = lambda s: f'<div class="ar" dir="rtl">{e(s)}</div>' if s else ''

CSS = f"""
@font-face{{font-family:AQ;src:url({FONT})}}
@page{{size:A4;margin:14mm 12mm 16mm}}
body{{font-family:Inter,sans-serif;font-size:10.5pt;color:#1d2a24;line-height:1.4}}
h1{{font-size:19pt;margin:0 0 2px;color:#0b5a45}} h2{{font-size:13pt;margin:18px 0 6px;color:#0b5a45;break-after:avoid}}
.meta{{border:1.5px solid #0b5a45;border-radius:8px;padding:8px 12px;margin:8px 0 10px;display:grid;grid-template-columns:1fr 1fr;gap:4px 16px}}
.meta div{{border-bottom:1px dotted #999;padding:6px 0 2px}}
.how{{background:#f3f1e8;border-radius:8px;padding:8px 12px;margin-bottom:8px}} .how p{{margin:3px 0}} .how ul{{margin:3px 0;padding-left:18px}}
table{{width:100%;border-collapse:collapse;margin:4px 0}} td,th{{border:1px solid #bbb;padding:5px 6px;vertical-align:top}}
th{{background:#e6efe9;text-align:left;font-size:9.5pt}} tr{{break-inside:avoid}}
td.no{{width:46px;font-weight:700;color:#0b5a45;white-space:nowrap}} td.ok{{width:175px}} .rno{{font-size:8pt;color:#0b5a45;font-weight:700}} .l1,.l2{{height:17px;line-height:17px}} .yaz{{min-height:46px}}
.ok-box{{font-size:9pt;color:#666}} .ok-box span{{display:inline-block;width:12px;height:12px;border:1.3px solid #555;border-radius:2px;margin:0 4px -2px 0}}
.ar{{font-family:AQ,serif;font-size:17pt;line-height:2.05;text-align:right}} .ar.sm{{font-size:14pt}}
.tl{{font-style:italic;color:#334}} .lab{{font-size:8.5pt;color:#666;text-transform:uppercase;letter-spacing:.3px}}
.mz{{margin:2px 0}} .mz b{{color:#0b5a45}} .q{{font-size:8.5pt;color:#888}} .tag{{font-size:8.5pt;color:#555;background:#eee;border-radius:4px;padding:0 4px}}
.note{{color:#8a4b00;font-size:9.5pt}}
"""
OK = lambda no: f'<div class="ok-box"><div class="rno">{e(no)}</div><div class="l1"><span></span>Doğru</div><div class="l2"><span></span>Düzeltme:</div><div class="yaz"></div></div>'

def page(fname, title, kontrol, rows_html, src=None):
    head = f"""<!doctype html><html lang="tr"><meta charset="utf-8"><style>{CSS}</style><body>
<h1>{e(title)}</h1><div style="color:#555">Arapça Öğretmenim · hoca kontrol formu · veri dosyası: <code>{e(fname)}</code></div>
<div class="meta"><div>Kontrol eden:</div><div>Tarih:</div></div>
<div class="how"><p><b>Lütfen kontrol edin:</b></p><ul>{''.join(f'<li>{k}</li>' for k in kontrol)}</ul>
<p class="note" style="color:#0b5a45"><b>Telefonda nasıl doldurulur:</b> Bu dosyayı <b>Adobe Acrobat Reader</b> (ücretsiz) ya da <b>Google Drive</b> uygulamasıyla açın. En üste adınızı ve tarihi yazın. Doğru olan satırda “Doğru” kutusuna dokunun. Hata varsa “Düzeltme” kutusuna dokunup altındaki boş alana doğrusunu yazın. Bitince dosyayı kaydedip WhatsApp ya da e-postayla geri gönderin. Bitmeden kaydedip sonra devam edebilirsiniz.</p>
{f'<p class="note">{src}</p>' if src else ''}</div>"""
    return head + rows_html + '</body></html>'

def tbl(cols, rows):
    h = '<table><tr><th>No</th>' + ''.join(f'<th>{c}</th>' for c in cols) + '<th>Kontrol</th></tr>'
    for no, cells in rows:
        h += f'<tr><td class="no">{e(no)}</td>' + ''.join(f'<td>{c}</td>' for c in cells) + f'<td class="ok">{OK(no)}</td></tr>'
    return h + '</table>'

MZ = {'hanefi': 'Hanefî', 'safii': 'Şâfiî', 'maliki': 'Mâlikî', 'hanbeli': 'Hanbelî'}
def mz(d):
    if isinstance(d, dict): return ''.join(f'<div class="mz"><b>{MZ.get(k, k)}:</b> {e(", ".join(v) if isinstance(v, list) else v)}</div>' for k, v in d.items())
    return e(d)

files = []
def save(n, fname, title, kontrol, body, src=None):
    p = OUT + n + '.html'; open(p, 'w').write(page(fname, title, kontrol, body, src)); files.append((n, title))

# 1 Dualar
d = J('rehber/dualar.json'); body = ''; i = 0
for c in d['cats']:
    rows = []
    for it in c['items']:
        i += 1
        ar = ''.join(AR(p['ar']) + (f'<div class="q">Kur’an {e(p["q"])} — metne dokunulmaz, yalnızca okunuş/anlam kontrolü</div>' if p.get('q') else '') for p in it['parts'])
        rows.append((f'D-{i}', [f'<b>{e(it["title"])}</b>' + (f' <span class="tag">{it["count"]} kez</span>' if it.get('count') else '') + f'<div class="lab">Ne zaman</div>{e(it.get("when"))}',
                                ar + f'<div class="lab">Okunuş</div><div class="tl">{e(it.get("tl"))}</div><div class="lab">Türkçe anlam</div>{e(it.get("tr")) or "<i>(anlam yok — Kur’an ayeti)</i>"}']))
    body += f'<h2>{e(c["title"])}</h2>' + tbl(['Dua', 'Arapça · okunuş · anlam'], rows)
save('01-dualar', 'rehber/dualar.json', 'Dualar ve tesbihat', ['Arapça metin (harf ve hareke)', 'Türkçe okunuş', 'Türkçe anlam', 'Ne zaman okunduğu ve kaç kez']
     , body, 'Not: Kur’an ayeti olan parçaların Arapçası Kral Fahd Mushafı’ndan birebir alınmıştır; ayetlere meal verilmez.')

# 2 Namaz rehberi
d = J('rehber/namaz.json'); rows = []
for i, s in enumerate(d['steps'], 1):
    c = f'<b>{e(s["title"])}</b>' + (f' <span class="tag">yalnızca {"/".join(map(str, s["r"]))} rekâtlıda</span>' if s.get('r') else '')
    if s.get('t'): c += f'<div>{e(s["t"])}</div>'
    for a in s.get('ar', []): c += AR(a[0]) + f'<div class="tl">{e(a[1])}</div>'
    if s.get('fatiha'): c += '<div class="tag">Fâtiha okunur</div>'
    if s.get('dua'): c += '<div class="lab">Okunan dualar</div>' + mz(s['dua'])
    if s.get('m'): c += '<div class="lab">Mezheplere göre</div>' + mz(s['m'])
    if s.get('m2'): c += '<div class="lab">Ek (mezheplere göre)</div>' + mz(s['m2'])
    rows.append((f'N-{i}', [c]))
body = tbl(['Adım'], rows) + '<h2>Notlar</h2>' + tbl(['Not'], [(f'N-not-{k}', [e(v)]) for k, v in d['notes'].items()])
save('02-namaz', 'rehber/namaz.json', 'Namaz nasıl kılınır (4 mezhep)', ['Adımların sırası ve doğruluğu', 'Mezheplere göre farklar (Hanefî, Şâfiî, Mâlikî, Hanbelî)', 'Arapça sözler ve okunuşları', 'Hangi oturuşta hangi duaların okunduğu'], body, e(d['note']))

# 3 Namazda ne diyorum (kelime anlamları)
d = J('rehber/anlam.json'); rows = []
for i, it in enumerate(d['items'], 1):
    w = '<table>' + ''.join(f'<tr><td style="width:38%">{AR(x["ar"]).replace("class=\"ar\"", "class=\"ar sm\"")}</td><td class="tl">{e(x["tl"])}</td><td>{e(x["tr"])}</td></tr>' for x in it['words']) + '</table>'
    rows.append((f'A-{i}', [f'<b>{e(it["title"])}</b> · {e(it.get("when"))}' + w + (f'<div class="lab">Toplu anlam</div>{e(it["tr"])}' if it.get('tr') else '')]))
save('03-namaz-kelime-anlam', 'rehber/anlam.json', 'Namazda ne diyorum? (kelime kelime anlam)', ['Her kelimenin Türkçe anlamı', 'Okunuşlar', 'Toplu anlamlar'], tbl(['Söz ve kelimeleri'], rows), e(d['note']))

# 4 Tesbihat / müezzin
d = J('rehber/muezzin.json'); rows = []
for i, s in enumerate(d['steps'], 1):
    c = f'<b>{e(s["title"])}</b><div>{e(s.get("t"))}</div>'
    for l in s.get('lines', []): c += AR(l['ar']).replace('class="ar"', 'class="ar sm"') + f'<div class="tl">{e(l["tl"])}{" ×" + str(l["n"]) if l.get("n") else ""}</div><div>{e(l["tr"])}</div>'
    if s.get('extra'): x = s['extra']; c += f'<div class="lab">{e(x["title"])}</div>' + AR(x['ar']) + f'<div class="tl">{e(x["tl"])}</div><div>{e(x["tr"])}</div>'
    if s.get('dua'): c += f'<div class="q">Okunan dua(lar): {e(", ".join(s["dua"]))} — metinleri “Dualar” formunda</div>'
    rows.append((f'M-{i}', [c]))
save('04-ezan-kamet-tesbihat', 'rehber/muezzin.json', 'Ezan, kamet ve namaz sonrası tesbihat', ['Ezan ve kamet sözleri, tekrar sayıları', 'Okunuş ve anlamlar', 'Tesbihatın sırası (Türkiye’de camilerde yaygın uygulama)'], tbl(['Bölüm'], rows), e(d['note']))

# 5 Esma
d = J('rehber/esma.json')
rows = [(f'E-{x["n"]}', [AR(x['ar']).replace('class="ar"', 'class="ar sm"'), f'<span class="tl">{e(x["tl"])}</span>', e(x['tr'])]) for x in d['names']]
save('05-esmaul-husna', 'rehber/esma.json', 'Esmâ-ül Hüsnâ', ['Listenin (99 isim) ve sırasının doğruluğu', 'Arapça yazılış ve okunuş', 'Türkçe anlamlar'], f'<p>{e(d["info"])}</p>' + tbl(['Arapça', 'Okunuş', 'Anlam'], rows), e(d['note']))

# 6 Kırk Hadis
d = J('rehber/hadis.json')
rows = [(f'H-{x["n"]}', [AR(x['ar']).replace('class="ar"', 'class="ar sm"') + f'<div class="lab">Türkçe çeviri</div>{e(x["tr"])}']) for x in d['items']]
s = d['source']
save('06-kirk-hadis', 'rehber/hadis.json', 'Kırk Hadis (İmam Nevevî)', ['Türkçe çevirinin doğruluğu ve anlaşılırlığı (asıl kontrol konusu)', 'Arapça metin kaynaktan birebir alınmıştır; yine de hata görürseniz yazın', 'Ravi ve kaynak notları'], tbl(['Hadis'], rows),
     e(d['note']) + f'<br>Kaynak: {e(s["name"])} ({e(s["license"])}), alındığı tarih {e(s["fetched"])}.')

# 7 Peygamberler
d = J('rehber/peygamber.json')
RS = {'r': 'Resûl', 'n': 'Nebî'}
rows = [(f'P-{i}', [AR(x['ar']).replace('class="ar"', 'class="ar sm"') + f'<b>{e(x["tr"])}</b>',
                    e(x['kisa']) + (f'<div class="lab">Akrabalık / bağ</div>{e(x["rel"])}' if x.get('rel') else '') + (f'<div class="lab">Kavmi</div>{e(x["kavim"])}' if x.get('kavim') else '') + (f'<div class="lab">Kitap</div>{e(x["kitap"])}' if x.get('kitap') else '') + (f'<div class="lab">Resûl/Nebî</div>{e(RS.get(x["rs"], x["rs"]))}' if x.get('rs') else '')])
        for i, x in enumerate(d['items'], 1)]
save('07-peygamberler', 'rehber/peygamber.json', 'Peygamberler soy ağacı', ['Kısa bilgiler', 'Peygamberler arasındaki bağlar (soy, akrabalık)', 'Kavim ve kitap bilgileri', 'Resûl / nebî işaretleri'], tbl(['Peygamber', 'Bilgiler'], rows), e(d['note']) + ' Uygulamada hiçbir peygamberin resmi yoktur, yalnızca isimler.')

# 8 Sureler (okunuş + kelime anlamları)
d = J('rehber/sureler.json'); body = ''
for s in d['surahs']:
    rows = [(f'S{s["n"]}:{k}', [AR(a['ar']).replace('class="ar"', 'class="ar sm"'), f'<div class="tl">{e(a["tl"])}</div><div class="lab">Kelime anlamları (sırayla)</div>{e(" · ".join(a.get("w", [])))}'])
            for k, a in enumerate(s['ayahs'], 1)]
    body += f'<h2>{s["n"]}. {e(s["tr"])} suresi <span class="tag">{e(s["type"])}</span></h2>' + tbl(['Ayet (Kral Fahd Mushafı, değiştirilmez)', 'Okunuş · kelime anlamları'], rows)
save('08-sureler', 'rehber/sureler.json', 'Sureler: okunuş ve kelime anlamları', ['Türkçe okunuşlar', 'Kelime anlamları (meal değildir, ayetlere meal verilmez)', 'Mekkî / Medenî bilgisi'], body, e(d['source']))

# 9 Umre ve Hac
d = J('rehber/umre.json'); dl = {x['id']: x for x in J('diyaloglar.json')['dialogs']}; body = ''; n = 0
for s in d['sections']:
    rows = []; k = s['kind']
    for it in s['items']:
        n += 1; no = f'U-{n}'
        if k == 'steps':
            c = f'<b>{e(it["t"])}</b>' + ''.join(f'<p style="margin:3px 0">{e(p)}</p>' for p in it['p'])
            if it.get('dua'): c += f'<div class="q">Bağlı dualar: {e(it["dua"])}</div>'
            rows.append((no, [c]))
        elif k in ('phrases', 'signs'):
            rows.append((no, [AR(it['ar']).replace('class="ar"', 'class="ar sm"'), f'<span class="tl">{e(it.get("tl"))}</span>', e(it['tr'])]))
        elif k == 'check': rows.append((no, [f'<span class="tag">{e(it["g"])}</span> {e(it["t"])}']))
        elif k == 'dialogs':
            g = dl.get(it, {}); c = f'<b>{e(g.get("title", it))}</b>'
            for l in g.get('lines', []): c += f'<div class="lab">{e(g["roles"][l["who"]])}</div>' + AR(l.get('ar')).replace('class="ar"', 'class="ar sm"') + f'<div class="tl">{e(l.get("tl"))}</div><div>{e(l.get("tr"))}</div>'
            rows.append((no, [c]))
        else: rows.append((no, [e(it)]))
    cols = {'phrases': ['Arapça', 'Okunuş', 'Türkçe'], 'signs': ['Arapça', '', 'Türkçe']}.get(k, ['İçerik'])
    body += f'<h2>{e(s["title"])}</h2>' + (f'<p>{e(s["note"])}</p>' if s.get('note') else '') + tbl(cols, rows)
save('09-umre-hac', 'rehber/umre.json', 'Umre ve Hac rehberi', ['Umre ve hac adımlarının doğruluğu ve sırası', 'Fıkhî bilgiler (mîkât, ihram yasakları vb.)', 'Arapça cümleler, okunuş ve anlamlar', 'Konuşma pratikleri'], body, e(d['note']))

# 10 Zekât
d = J('rehber/zekat.json'); body = ''; n = 0
for s in d['sections']:
    rows = []
    for it in s['items']: n += 1; rows.append((f'Z-{n}', [e(it) if isinstance(it, str) else e(json.dumps(it, ensure_ascii=False))]))
    body += f'<h2>{e(s["title"])}</h2>' + tbl(['Metin'], rows)
src = open(ROOT + '/www/js/zekat.js').read()
nis = re.search(r'NISAP_GR = ([\d.]+)', src).group(1)
tur = re.findall(r"ad: '([^']+)', birim: '(\w+)', saf: ([\d.]+), gr: ([\d.]+)", src)
rows = [('Z-hesap-1', [f'Nisap: <b>{nis} gram</b> has (24 ayar) altın; oran kırkta bir (%2,5)', ''])]
for i, (ad, b, saf, gr) in enumerate(tur, 2):
    rows.append((f'Z-hesap-{i}', [f'<b>{e(ad)}</b> ({b})', f'Saflık (ayar oranı): <b>{saf}</b>' + (f' · 1 adet = <b>{gr} gram</b>' if b == 'adet' else '')]))
body += '<h2>Hesapta kullanılan sayılar</h2><p>Kullanıcı bir altın cinsinin fiyatını yazmazsa uygulama fiyatı has altın fiyatından şöyle tahmin eder: <i>has altın fiyatı × gram × saflık ÷ 0,995</i>. Aşağıdaki ağırlık ve saflık değerlerinin doğruluğu:</p>' + tbl(['Cins', 'Değer'], rows)
save('10-zekat', 'rehber/zekat.json + js/zekat.js', 'Zekât bilgileri ve hesap', ['Zekât bilgi metinleri', 'Nisap miktarı', 'Altın cinslerinin ağırlık ve ayar değerleri (tahmin için)'], body, e(d['note']))

# 11 Kökler
d = J('kokler.json'); rows = []
for i, x in enumerate(d['items'], 1):
    a = '<table>' + ''.join(f'<tr><td style="width:40%">{AR(w["ar"]).replace("class=\"ar\"", "class=\"ar sm\"")}</td><td class="tl">{e(w["tl"])}</td><td>{e(w["tr"])}</td></tr>' for w in x['ar']) + '</table>'
    t = ' · '.join(f'<b>{e(w["w"])}</b> ({e(w["a"])})' for w in x['tr'])
    rows.append((f'K-{i}', [AR(' '.join(x['harf'])).replace('class="ar"', 'class="ar sm"') + f'<div class="tl">{e(x["tl"])}</div>{e(x["anlam"])}', a + f'<div class="lab">Türkçedeki kelimeler</div>{t}']))
save('11-kok-agaci', 'kokler.json', 'Kök ağacı (Arapça kökler ve Türkçedeki kelimeler)', ['Kök harfleri ve anlamı', 'Arapça türemiş kelimeler, okunuş ve anlam', 'Türkçedeki kelimelerin gerçekten bu kökten geldiği'], tbl(['Kök', 'Kelimeler'], rows), e(d['note']))

# 12 Dini bilgi soruları
d = J('dini.json'); body = ''
body += '<h2>Soru ve cevaplar</h2>' + tbl(['Soru', 'Cevap · açıklama'], [(f'B-{x["id"]}', [e(x['q']), f'<b>{e(x["a"])}</b>' + AR(x.get('ar')).replace('class="ar"', 'class="ar sm"') + e(x.get('info'))]) for x in d['items']])
body += '<h2>Sıralama soruları</h2>' + tbl(['Soru', 'Doğru sıra · açıklama'], [(f'B-{x["id"]}', [e(x['q']), '<ol style="margin:0;padding-left:18px">' + ''.join(f'<li>{e(y)}</li>' for y in x['items']) + f'</ol>{e(x.get("info"))}']) for x in d['sirala']])
body += '<h2>Doğru mu, yanlış mı?</h2>' + tbl(['Cümle', 'Cevap · açıklama'], [(f'B-{x["id"]}', [e(x['q']), f'<b>{"Doğru" if x["a"] else "Yanlış"}</b> — {e(x.get("info"))}']) for x in d['dy']])
body += '<h2>Bilgi soruları (ilk şık doğru cevaptır)</h2>' + tbl(['Soru', 'Şıklar'], [(f'B-{x["id"]}', [e(x['q']), '<b>' + e(x['o'][0]) + '</b> · ' + ' · '.join(e(o) for o in x['o'][1:])]) for x in d['bilgi']])
body += '<h2>Aile yarışması (ilk şık doğru cevaptır)</h2>' + tbl(['Soru', 'Şıklar'], [(f'B-{x["id"]}', [f'<span class="tag">seviye {x["lv"]}</span> {e(x["q"])}', '<b>' + e(x['o'][0]) + '</b> · ' + ' · '.join(e(o) for o in x['o'][1:])]) for x in d['yarisma']])
body += '<h2>Eşleştirme</h2>' + tbl(['Sol', 'Sağ'], [(f'B-{x["id"]}', [e(x['l']), e(x['r'])]) for x in d['eslesme']])
body += '<h2>Hafıza oyunu</h2>' + tbl(['Türkçe', 'Arapça'], [(f'B-{x["id"]}', [e(x['tr']), AR(x['ar']).replace('class="ar"', 'class="ar sm"')]) for x in d['hafiza']])
save('12-dini-bilgi-sorulari', 'dini.json', 'Dini bilgi soruları ve oyunlar', ['Soruların ve doğru cevapların doğruluğu', 'Yanlış şıkların gerçekten yanlış olduğu', 'Açıklamalar', 'Çocuklara (13 yaş üstü) uygunluk'], body, e(d['note']))

json.dump(files, open(OUT + 'liste.json', 'w'), ensure_ascii=False)
print(len(files), 'sayfa')

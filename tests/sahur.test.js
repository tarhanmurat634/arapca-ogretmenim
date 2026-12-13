import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as IM from '../www/js/imsakiye.js';
import * as KZ from '../www/js/kaza.js';
import * as P from '../www/js/prayer.js';
import { SHARED } from '../www/js/state.js';
const cities = JSON.parse(readFileSync(new URL('../www/data/cities.json', import.meta.url), 'utf8'));
const ist = P.city(cities, cities.find(x => /stanbul/.test(x[1]))[0]);
const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('sahur: kapalıyken plan boş, varsayılanlar', () => {
  const S = {};
  assert.deepEqual(IM.plan(S, ist, new Date('2026-12-13T10:00:00Z'), '2026-12-13'), { sahur: [], iftar: [] });
  assert.deepEqual(IM.al(S), { on: false, iftar: true, dk: 45 });
  S.imsakiye.al.dk = 7; assert.equal(IM.al(S).dk, 45, 'geçersiz dakika 45 olur');
  assert.ok(SHARED.includes('imsakiye'), 'telefon genelinde: profil değişince alarm değişmez');
});

test('sahur: Ramazan öncesi bütün günler, imsaktan dk önce; iftar akşam ezanında', () => {
  const S = { imsakiye: { al: { on: true, dk: 45 } } };
  const p = IM.plan(S, ist, new Date('2026-12-13T10:00:00Z'), '2026-12-13'), r = IM.ramazan(S, 1448);
  assert.equal(p.sahur.length, r.days); assert.equal(p.iftar.length, r.days);
  const t1 = IM.times(ist, r.start);
  assert.equal(p.sahur[0].at.getTime(), t1[0].at.getTime() - 45 * 60000);
  assert.equal(p.iftar[0].at.getTime(), t1[4].at.getTime());
  assert.equal(p.sahur[0].id, 301); assert.equal(p.sahur[29 - (30 - r.days)].id, 300 + r.days);
  assert.equal(p.sahur[0].ln, 2101); assert.equal(p.iftar[0].id, 2001);
  assert.match(p.sahur[0].body, /İmsak \d\d:\d\d \(İstanbul\)\. Sahurun bitmesine 45 dakika var/);
  assert.match(p.iftar[0].title, /İftar vakti · 1\. gün/);
  // kimlikler başka bildirimlerle çakışmaz: çalan alarm 7000+id < 7200 (vakit bildirimi)
  assert.ok(p.sahur.every(x => x.id > 300 && x.id <= 330 && 7000 + x.id !== 7200));
  assert.ok(IM.planIds().includes(2001) && IM.planIds().includes(2130) && IM.planIds().length === 60);
});

test('sahur: Ramazan ortasında yalnızca gelecek; iftar kapatılabilir; dakika değişir', () => {
  const S = { imsakiye: { al: { on: true, dk: 30, iftar: false } } }, r = IM.ramazan(S, 1448);
  const d = IM.addDays(r.start, 9), t = IM.times(ist, d);
  const now = new Date(t[2].at); // 10. gün öğle
  const p = IM.plan(S, ist, now, d);
  assert.equal(p.iftar.length, 0);
  assert.equal(p.sahur[0].n, 11); assert.equal(p.sahur.length, r.days - 10);
  assert.equal(IM.times(ist, IM.addDays(r.start, 10))[0].at - p.sahur[0].at, 30 * 60000);
  // bayram günü: sıradaki Ramazan (1449) planlanır
  const q = IM.plan(S, ist, new Date(r.bayram + 'T12:00:00Z'), r.bayram);
  assert.ok(q.sahur[0].at > new Date(IM.ramazan(S, 1449).start + 'T00:00:00Z'));
});

test('oruç: imsakiye işaretleri Kaza takvimiyle aynı, kaza borcuna bir kez eklenir', () => {
  const S = {}, r = IM.ramazan(S, 1448), y = IM.kazaYil(r);
  assert.equal(y, 2027);
  KZ.cycle(S, y, 0); KZ.cycle(S, y, 1); KZ.cycle(S, y, 1);
  assert.deepEqual(KZ.ramSay(S, y), { tuttu: 1, kaza: 1 });
  assert.equal(KZ.ramEkle(S, y), 1); assert.equal(KZ.ramEkle(S, y), 0); assert.equal(KZ.get(S).oruc, 1);
});

test('sahur: Android tarafı tek seferlik "at" alarmını kurar, uygulama bağlıdır', () => {
  const j = src('android/app/src/main/java/com/arapcaogretmenim/app/AlarmStore.java');
  assert.match(j, /if \(a\.has\("at"\)\) \{ long at = a\.optLong\("at", -1\); return at > now \? at : -1; \}/);
  const n = src('www/js/notify.js');
  assert.match(n, /oruc\.sahur\.map\(n => \(\{ id: n\.id, at: n\.at\.getTime\(\)/);
  assert.match(n, /N\.ringList\(S\.alarms\)\.concat\(sahur\)/);
  const m = src('www/js/main.js');
  assert.ok(!/notify\.syncAlarms\(S/.test(m.replace('return notify.syncAlarms(S, removed, o, IM.planIds())', '')), 'bütün alarm kurulumları ortak işlevden geçer');
  assert.match(m, /citySel'\) \{ S\.city = e\.target\.value; save\(\); render\(\); widgetSync\(\); syncAlarms\(\); \}/);
});

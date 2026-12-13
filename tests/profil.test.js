import test from 'node:test';
import assert from 'node:assert/strict';

// Telefon deposu yerine bellek
const mem = new Map();
globalThis.localStorage = { getItem: k => mem.has(k) ? mem.get(k) : null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const st = await import('../www/js/state.js');

test('kardeş profilleri: mevcut ilerleme korunur, geçişte veri karışmaz', () => {
  mem.clear();
  // Eski (tek kişilik) kullanıcı
  let S = st.load(); S.name = 'Murat'; S.learned = { merhaba: '2026-12-01' }; S.city = 'istanbul'; S.alarms = [{ id: 1, label: 'Sabah', time: '06:00', days: [0], on: true }]; st.save(S);
  const eski = mem.get(st.KEY);
  assert.equal(st.profiles(), null, 'profil eklenmeden önce liste yok');
  assert.deepEqual(st.load().learned, { merhaba: '2026-12-01' });

  const p = st.addProfile(S, '  Zeynep ', '👧');
  assert.equal(p.id, 'p2'); assert.equal(p.name, 'Zeynep');
  assert.deepEqual(st.profiles().list.map(x => [x.id, x.name]), [['p1', 'Murat'], ['p2', 'Zeynep']]);
  assert.equal(st.profiles().active, 'p1');
  assert.deepEqual(JSON.parse(mem.get(st.KEY)).learned, JSON.parse(eski).learned, 'açık profilin verisi aynı');
  assert.throws(() => st.addProfile(S, 'zeynep'), /zaten var/);
  assert.throws(() => st.addProfile(S, '   '), /ad yazın/);

  // Zeynep'e geç: kendi boş ilerlemesi, ortak ayarlar (şehir, alarmlar) taşınır
  S.learned.su = '2026-12-02'; st.save(S);
  let Z = st.switchProfile(S, 'p2');
  assert.equal(st.profiles().active, 'p2');
  assert.deepEqual(Z.learned, {}); assert.equal(Z.name, 'Zeynep'); assert.equal(Z.pid, 'p2');
  assert.equal(Z.city, 'istanbul'); assert.equal(Z.alarms.length, 1);
  assert.deepEqual(st.load().learned, {}, 'açılışta Zeynep yüklenir');
  Z.learned = { ekmek: '2026-12-03' }; Z.city = 'ankara'; st.save(Z);

  // Murat'a dön: kendi ilerlemesi (geçişten hemen önceki hâli dahil) geri gelir, şehir ortak
  const M = st.switchProfile(Z, 'p1');
  assert.deepEqual(M.learned, { merhaba: '2026-12-01', su: '2026-12-02' });
  assert.equal(M.name, 'Murat'); assert.equal(M.city, 'ankara');
  st.save(M);
  // Tekrar Zeynep: onun ilerlemesi duruyor
  assert.deepEqual(st.switchProfile(M, 'p2').learned, { ekmek: '2026-12-03' });
});

test('kardeş profilleri: yarıda kalan geçiş, otomatik yedekler, silme', () => {
  mem.clear();
  let S = st.load(); S.name = 'A'; S.learned = { a: '1' }; st.save(S);
  st.addProfile(S, 'B');
  const B = st.switchProfile(S, 'p2'); B.learned = { b: '1' }; st.save(B);
  // Otomatik yedekler profil başına ayrı
  assert.deepEqual(st.snapshots()[0].data.learned, { b: '1' });
  const A = st.switchProfile(B, 'p1'); st.save(A);
  assert.deepEqual(st.snapshots()[0].data.learned, { a: '1' });
  // Geçiş yarıda kaldı: kayıt B'ye geçti ama liste hâlâ A diyor → açılışta düzeltilir
  mem.set(st.KEY, JSON.stringify(Object.assign({}, B, { pid: 'p2' })));
  const L = st.load(); assert.equal(st.profiles().active, 'p2'); assert.deepEqual(L.learned, { b: '1' });
  // Silme: açık profil ve ilk profil silinemez; silinenin verisi yedekte kalır
  assert.throws(() => st.removeProfile('p2'), /silinemez/);
  assert.throws(() => st.removeProfile('p1'), /silinemez/);
  st.switchProfile(L, 'p1');
  st.removeProfile('p2');
  assert.deepEqual(st.profiles().list.map(x => x.id), ['p1']);
  assert.deepEqual(JSON.parse(mem.get('ao.profil.silinen.p2')).learned, { b: '1' });
  // En fazla PROF_MAX
  const S2 = st.load(); for (let i = 0; i < st.PROF_MAX - 1; i++) st.addProfile(S2, 'K' + i);
  assert.throws(() => st.addProfile(S2, 'Fazla'), /En fazla/);
});

test('kardeş profilleri: kayıt doğrulanamazsa geçiş yapılmaz', () => {
  mem.clear();
  const S = st.load(); S.learned = { x: '1' }; st.save(S); st.addProfile(S, 'B');
  const set = globalThis.localStorage.setItem;
  globalThis.localStorage.setItem = (k, v) => { if (k.startsWith('ao.profil.')) throw new Error('dolu'); set(k, v); };
  assert.throws(() => st.switchProfile(S, 'p2'), /geçiş yapılmadı/);
  globalThis.localStorage.setItem = set;
  assert.equal(st.profiles().active, 'p1'); assert.deepEqual(st.load().learned, { x: '1' });
});

test('kardeş profilleri: rapor için bütün profiller okunur, hiçbir şey yazılmaz', () => {
  mem.clear();
  let S = st.load(); S.name = 'A'; S.xp = { '2026-12-13': 5 }; st.save(S);
  assert.deepEqual(st.allProfiles(S).map(p => [p.id, p.name, p.me]), [['p1', 'A', true]]);
  st.addProfile(S, 'B'); const B = st.switchProfile(S, 'p2'); B.xp = { '2026-12-13': 9 }; st.save(B);
  const before = JSON.stringify([...mem.entries()]);
  const L = st.allProfiles(B);
  assert.deepEqual(L.map(p => [p.id, p.me, p.S.xp['2026-12-13']]), [['p1', false, 5], ['p2', true, 9]]);
  assert.equal(JSON.stringify([...mem.entries()]), before, 'okuma sırasında depo değişmedi');
});

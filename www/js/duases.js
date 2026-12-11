// Dualar ve dini metinler: hangi kısım hangi sesle okunur. DOM'suz, testli.
// KURAL: Kur'an ayeti hiçbir zaman telefonun yapay sesiyle (TTS) okunmaz; yalnızca hafız kaydından çalınır.

const p3 = n => String(n).padStart(3, '0');
/** "2:201" -> "002201.mp3" */
export const ayahFile = q => { const [s, a] = String(q).split(':').map(Number); return p3(s) + p3(a) + '.mp3'; };

/**
 * Duayı ses parçalarına böler; art arda gelen aynı türden kısımlar birleşir.
 * { kind: 'tts', text } ayetsiz kısım (telefon sesi)
 * { kind: 'hafiz', files, partial } ayet kısmı (hafız sesi; partial: ayetin yalnızca bir kısmı gösteriliyor, kayıt tamamını okur)
 */
export function segments(item) {
  const out = [];
  for (const p of item.parts) {
    const last = out[out.length - 1];
    if (p.q) {
      if (last && last.kind === 'hafiz') { last.files.push(ayahFile(p.q)); last.partial = last.partial || !!p.part; }
      else out.push({ kind: 'hafiz', files: [ayahFile(p.q)], partial: !!p.part });
    } else if (last && last.kind === 'tts') last.text += ' ' + p.ar;
    else out.push({ kind: 'tts', text: p.ar });
  }
  return out;
}

/** Dualardaki bütün ayet ses dosyaları (indirme için). */
export const files = dualar => [...new Set(dualar.cats.flatMap(c => c.items.flatMap(it => it.parts.filter(p => p.q).map(p => ayahFile(p.q)))))];

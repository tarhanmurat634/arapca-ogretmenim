// Sanal telefondaki uygulamanın içinde JavaScript çalıştırır (Chrome DevTools protokolü, yalnızca debug derlemesi).
// Kullanım: node cdp.mjs <port> "<ifade>"   (ifade bir Promise döndürebilir; sonuç JSON olarak yazılır)
const [port, expr] = process.argv.slice(2);
// Cevap gelmezse test takılmasın: 30 saniye sonra bırakılır (sonuç telefonun bildirim listesinden yine denetlenir).
const WAIT = +(process.env.CDP_WAIT || 30);
setTimeout(() => { console.log('CDP: ' + WAIT + ' sn içinde cevap gelmedi'); process.exit(3); }, WAIT * 1000);
const pages = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
const page = pages.find(p => p.type === 'page') || pages[0];
if (!page) { console.log('CDP: sayfa bulunamadı'); process.exit(2); }
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
const res = await new Promise(ok => {
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id === 1) ok(d); };
  ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: expr, awaitPromise: true, returnByValue: true } }));
});
ws.close();
const r = res.result || {};
console.log('CDP: ' + JSON.stringify(r.exceptionDetails ? { hata: r.exceptionDetails.exception && r.exceptionDetails.exception.description } : r.result && r.result.value));
process.exit(r.exceptionDetails ? 1 : 0);

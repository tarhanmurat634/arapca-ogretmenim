const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const L = JSON.parse(fs.readFileSync('cikti/html/liste.json')); fs.mkdirSync('cikti/pdf', { recursive: true });
  for (const [n] of L) {
    await p.goto('file://' + process.cwd() + '/cikti/html/' + n + '.html'); await p.evaluate(() => document.fonts.ready);
    const ok = await p.evaluate(() => document.fonts.check('17pt AQ', 'بسم'));
    await p.pdf({ path: 'cikti/pdf/' + n + '.pdf', format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#777">' + n + ' · sayfa <span class="pageNumber"></span>/<span class="totalPages"></span></div>', margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' } });
    if (n === '01-dualar' || n === '07-peygamberler') 
    console.log(n, 'font', ok);
  }
  await b.close();
})();

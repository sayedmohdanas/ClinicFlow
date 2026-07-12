import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    console.log('CONSOLE:', msg.type(), msg.text());
  });

  page.on('pageerror', error => {
    console.log('UNCAUGHT ERROR:', error.message);
  });

  console.log('Navigating to http://localhost:5173/app/medical/labs...');
  await page.goto('http://localhost:5173/app/medical/labs', { waitUntil: 'networkidle0', timeout: 30000 });
  console.log('Page loaded. URL is:', page.url());
  
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  await browser.close();
})();

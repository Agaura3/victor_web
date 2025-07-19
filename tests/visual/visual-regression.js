const puppeteer = require('puppeteer');
const fs = require('fs');
const pixelmatch = require('pixelmatch');
const PNG = require('pngjs').PNG;

const TARGET_IMAGE = 'tests/visual/target-register.png';
const CURRENT_IMAGE = 'tests/visual/current-register.png';
const DIFF_IMAGE = 'tests/visual/diff-register.png';
const PAGE_URL = 'http://localhost:4200/register';

(async () => {
  // Launch browser and take screenshot
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1024, height: 1366 });
  await page.goto(PAGE_URL, { waitUntil: 'networkidle0' });
  await page.screenshot({ path: CURRENT_IMAGE, fullPage: true });
  await browser.close();

  // Read images
  if (!fs.existsSync(TARGET_IMAGE)) {
    console.error('Target design image not found:', TARGET_IMAGE);
    process.exit(1);
  }
  const img1 = PNG.sync.read(fs.readFileSync(TARGET_IMAGE));
  const img2 = PNG.sync.read(fs.readFileSync(CURRENT_IMAGE));

  // Ensure images are the same size
  if (img1.width !== img2.width || img1.height !== img2.height) {
    console.error('Image dimensions do not match!');
    process.exit(1);
  }

  // Compare images
  const { width, height } = img1;
  const diff = new PNG({ width, height });
  const numDiffPixels = pixelmatch(img1.data, img2.data, diff.data, width, height, { threshold: 0.1 });
  fs.writeFileSync(DIFF_IMAGE, PNG.sync.write(diff));

  if (numDiffPixels > 0) {
    console.log(`❌ Visual regression detected! ${numDiffPixels} pixels differ. See diff at ${DIFF_IMAGE}`);
    process.exit(2);
  } else {
    console.log('✅ Register page matches the target design.');
  }
})(); 

// How to use $ sh
// node tests/visual/visual-regression.js
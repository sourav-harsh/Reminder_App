const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, 'assets');
const svgPath = path.join(assetsDir, 'logo.svg');

async function generateIcons() {
  const svgBuffer = fs.readFileSync(svgPath);
  
  console.log('Generating icons from SVG...');
  
  // 1. Main app icon (1024x1024) - iOS & default Android
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'icon.png'));
  console.log('✓ icon.png (1024x1024)');
  
  // 2. Android Adaptive Icon - Foreground (1024x1024)
  // The bell icon centered in safe zone (66% = 682px), with transparent background
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon.png'));
  console.log('✓ adaptive-icon.png (1024x1024) - foreground');
  
  // 3. Android Adaptive Icon - Background (1024x1024) - Solid brand color
  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: '#4F46E5'
    }
  })
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon-background.png'));
  console.log('✓ adaptive-icon-background.png (1024x1024) - background');
  
  // 4. Android Adaptive Icon - Monochrome (1024x1024) - White bell on transparent
  // Create a version with white bell only (for Android 13+ themed icons)
  const monoSvg = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <!-- Bell shape - white -->
  <path d="M256 110
           C256 110, 180 110, 180 170
           L180 290
           C180 330, 210 360, 256 360
           C302 360, 332 330, 332 290
           L332 170
           C332 110, 256 110, 256 110 Z"
        fill="white"/>
  <!-- Bell clapper -->
  <circle cx="256" cy="300" r="18" fill="white"/>
  <!-- Bell top curve accent -->
  <path d="M200 170
           C200 150, 230 140, 256 140
           C282 140, 312 150, 312 170"
        stroke="white"
        stroke-width="8"
        stroke-linecap="round"
        fill="none"/>
</svg>`;
  
  await sharp(Buffer.from(monoSvg))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'adaptive-icon-monochrome.png'));
  console.log('✓ adaptive-icon-monochrome.png (1024x1024) - monochrome');
  
  // 5. Favicon (48x48)
  await sharp(svgBuffer)
    .resize(48, 48)
    .png()
    .toFile(path.join(assetsDir, 'favicon.png'));
  console.log('✓ favicon.png (48x48)');
  
  // 6. Splash screen (2048x2048) - centered logo on brand background
  const splashSvg = `
<svg width="2048" height="2048" viewBox="0 0 2048 2048" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="2048" height="2048" fill="#4F46E5"/>
  <!-- Centered bell logo (scaled up) -->
  <g transform="translate(512, 384) scale(3)">
    <path d="M256 110
             C256 110, 180 110, 180 170
             L180 290
             C180 330, 210 360, 256 360
             C302 360, 332 330, 332 290
             L332 170
             C332 110, 256 110, 256 110 Z"
          fill="white"/>
    <circle cx="256" cy="300" r="18" fill="#4F46E5"/>
    <path d="M200 170
             C200 150, 230 140, 256 140
             C282 140, 312 150, 312 170"
          stroke="#4F46E5"
          stroke-width="8"
          stroke-linecap="round"
          fill="none"/>
  </g>
</svg>`;
  
  await sharp(Buffer.from(splashSvg))
    .resize(2048, 2048)
    .png()
    .toFile(path.join(assetsDir, 'splash.png'));
  console.log('✓ splash.png (2048x2048)');
  
  // 7. iOS dark mode icon (1024x1024) - same as main for now, but could be different
  await sharp(svgBuffer)
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, 'icon-dark.png'));
  console.log('✓ icon-dark.png (1024x1024)');
  
  // 8. Web logo (512x512) for frontend
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(assetsDir, 'logo.png'));
  console.log('✓ logo.png (512x512)');
  
  console.log('\n✅ All icons generated successfully!');
  console.log('\nNext steps:');
  console.log('1. Update app.json with adaptive icon config');
  console.log('2. Copy favicon.png and logo.png to frontend/public/');
  console.log('3. Update frontend/index.html if needed');
}

generateIcons().catch(console.error);
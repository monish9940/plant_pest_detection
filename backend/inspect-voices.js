const fs = require('fs');
const voices = JSON.parse(fs.readFileSync('voices.json', 'utf8'));

console.log("Total voices:", voices.length);
const taVoices = voices.filter(v => {
  const str = JSON.stringify(v);
  return str.toLowerCase().includes('ta-in') || str.toLowerCase().includes('tamil') || str.toLowerCase().includes('anisha');
});

console.log("Tamil / Anisha voices found:", taVoices.length);
taVoices.forEach(v => {
  console.log(`Id: ${v.voiceId}, Name: ${v.displayName}, Locales:`, Object.keys(v.supportedLocales || {}));
});

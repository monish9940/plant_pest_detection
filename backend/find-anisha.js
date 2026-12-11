const fs = require('fs');
const voices = JSON.parse(fs.readFileSync('voices.json', 'utf8'));

const names = voices.map(v => `${v.voiceId} (${v.displayName})`);
console.log("All voice IDs containing 'ani' or 'Anisha':");
console.log(names.filter(n => n.toLowerCase().includes('ani')));

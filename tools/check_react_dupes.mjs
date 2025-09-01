import { execSync } from 'child_process';

try {
  const out = execSync('npm ls react --silent', { cwd: process.cwd(), stdio: 'pipe' }).toString();
  console.log(out);
  if (/deduped/.test(out)) {
    console.log('\nNo duplicates detected (react deduped).');
  } else {
    const matches = out.match(/react@[^\s\n]*/g) || [];
    if (matches.length > 1) {
      console.log('\nWarning: multiple react versions found:');
      console.log(matches.join('\n'));
      console.log('\nRecommendation: add aliases/dedupe or align versions in package.json.');
    } else {
      console.log('\nSingle react installation detected.');
    }
  }
} catch (e) {
  console.error('Failed to run npm ls react:', e.message);
  process.exit(1);
}

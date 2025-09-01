const fs = require('fs');
const p = 'N:/Downloads/HYDN_AI/dist/assets/vendor_misc-DVH94DXI.js';
const backup = p + '.bak';
if (!fs.existsSync(backup)) fs.copyFileSync(p, backup);
let s = fs.readFileSync(p, 'utf8');
// Quote object keys that contain hyphens which are invalid unquoted in JS
s = s.replace(/([^"\w])hue-rotate\s*:/g, '$1"hue-rotate":');
s = s.replace(/([^"\w])backdrop-hue-rotate\s*:/g, '$1"backdrop-hue-rotate":');

// Replace eager Je assignment which accessed React hook at module-eval time
// with a lazy wrapper that resolves the hook at call-time. Keep `se` WeakMap
// declared in the same var statement to avoid ReferenceError.
// Matches: var Je=function(){var _=(typeof window<"u"?L.useLayoutEffect:L.useEffect);return _.apply(this,arguments)},se=new WeakMap;
s = s.replace(/var\s+Je\s*=\s*function\(\)\{[\s\S]*?return\s+_\.apply\(this,arguments\)\},\s*se\s*=\s*new\s+WeakMap;/g, function(m){
	return 'var Je=function(){var _=null;return function(){if(!_){_=(typeof window<"u"?L.useLayoutEffect:L.useEffect)}return _.apply(this,arguments)}}(),se=new WeakMap;';
});

// Handle alternate, terser emitted form: var Je=typeof window<"u"?L.useLayoutEffect:L.useEffect,se=new WeakMap;
s = s.replace(/var\s+Je\s*=\s*typeof\s+window\s*<\s*"u"\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect\s*,\s*se\s*=\s*new\s+WeakMap\s*;/g, function(m){
	return 'var Je=function(){var _=null;return function(){if(!_){_=(typeof window<"u"?L.useLayoutEffect:L.useEffect)}return _.apply(this,arguments)}}(),se=new WeakMap;';
});

fs.writeFileSync(p, s, 'utf8');
console.log('patched', p);

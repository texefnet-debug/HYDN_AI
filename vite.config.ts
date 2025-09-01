import { defineConfig, Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import compression from 'vite-plugin-compression'

function patchVendorPlugin(): Plugin {
  return {
    name: 'patch-vendor-misc',
    apply: 'build',
    renderChunk(code, chunk) {
  if (!chunk.fileName || !/vendor_misc/.test(chunk.fileName)) return null;
      let s = code;
      let applied = false;

      // replacement helper that marks applied
      const doReplace = (pattern: RegExp | string, repl: string | ((...args: any[]) => string)) => {
        const before = s;
        s = s.replace(pattern as any, repl as any);
        if (s !== before) applied = true;
      }

      // Ensure Je hook resolver does not crash when React alias L is undefined (several common terser shapes)
      doReplace(/var\s*Je\s*=\s*typeof\s*window\s*<\s*["']u["']\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect/g,
        'var Je=((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})');

      // common terser compact form with se=new WeakMap
      doReplace(/var\s+Je\s*=\s*typeof\s+window\s*<\s*"u"\s*\?\s*L\.useLayoutEffect\s*:\s*L\.useEffect\s*,\s*se\s*=\s*new\s+WeakMap\s*;/g,
        'var Je=((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){}),se=new WeakMap;');

      // eager function form -> lazy wrapper
      doReplace(/var\s+Je\s*=\s*function\(\)\{[\s\S]*?return\s+_\.apply\(this,arguments\)\},\s*se\s*=\s*new\s+WeakMap;/g,
        'var Je=function(){var _=null;return function(){if(!_){_=(typeof L!=="undefined"?((typeof window<"u"?L.useLayoutEffect:L.useEffect)):function(){})}return _.apply(this,arguments)}}(),se=new WeakMap;'
      );

      // Quote object keys with hyphens (e.g., hue-rotate) if emitted unquoted
      doReplace(/([^"\w])hue-rotate\s*:/g, '$1"hue-rotate":');
      doReplace(/([^"\w])backdrop-hue-rotate\s*:/g, '$1"backdrop-hue-rotate":');

      // Guard bare L.useLayoutEffect/useEffect usages
      doReplace(/typeof window<"u"\?L\.useLayoutEffect:L\.useEffect/g,
        '((typeof L!=="undefined"&&L)?(typeof window<"u"?L.useLayoutEffect:L.useEffect):function(){})');
      doReplace(/\bL\.useLayoutEffect\b/g, '(L==null?void 0:L.useLayoutEffect)||function(){}');
      doReplace(/\bL\.useEffect\b/g, '(L==null?void 0:L.useEffect)||function(){}');

      if (applied) {
        // eslint-disable-next-line no-console
        console.info(`[patch-vendor-misc] applied patches to ${chunk.fileName}`);
        return { code: s, map: null };
      }

      // eslint-disable-next-line no-console
      console.warn(`[patch-vendor-misc] no replacements matched for ${chunk.fileName} — please inspect chunk naming or update regexes.`);
      return null;
    }
  }
}

export default defineConfig(({ mode }) => ({
  server: {
    host: '::',
    port: 8080,
  },
  plugins: [
    react(),
    patchVendorPlugin(),
    compression({
      algorithm: 'brotliCompress',
      ext: '.br',
      threshold: 10240
    })
  ].filter(Boolean),
  resolve: {
    alias: {
    '@': path.resolve(__dirname, './src'),
    // Force single React instance in the bundle to avoid duplicated/react-mismatched hooks
    react: path.resolve(__dirname, 'node_modules/react'),
    'react-dom': path.resolve(__dirname, 'node_modules/react-dom')
    }
  },
  // Dedupe React to avoid multiple copies when dependencies bundle their own React
  dedupe: ['react', 'react-dom'],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            // keep existing obvious splits
            if (id.includes('lucide-react')) return 'vendor_lucide'
            if (id.includes('@supabase')) return 'vendor_supabase'
            if (id.includes('@tanstack')) return 'vendor_tanstack'
            if (id.includes('react-router')) return 'vendor_router'
            // ensure both react and react-dom go into the same vendor chunk
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || /node_modules\/react/.test(id)) return 'vendor_react'

            // split Radix UI internals (high ROI)
            if (id.includes('@radix-ui') || id.includes('radix-ui')) return 'vendor_radix'

            // split floating / popper / positioning libraries
            if (id.includes('@floating-ui') || id.includes('floating-ui') || id.includes('popper')) return 'vendor_floating'

            // split toast / notification libraries
            if (id.includes('sonner') || id.includes('toast')) return 'vendor_toast'

            // split class-variance / tailwind variant utilities
            if (id.includes('class-variance-authority') || id.includes('tailwind-variants') || id.includes('tailwind-variant') || id.includes('class-variance') || id.includes('cva')) return 'vendor_ui_utils'

            // split class-variance heavy utilities into their own chunk (fallback)
            if (id.includes('tailwind') && id.includes('variant')) return 'vendor_cva'

            // split small React shims / store shims
            if (id.includes('use-sync-external-store') || id.includes('use-sync-external-store-shim') || id.includes('use-sync-external-store-shim.production')) return 'vendor_store'

            // split router & remix runtime pieces
            if (id.includes('remix-run') || id.includes('@remix-run') || id.includes('react-router')) return 'vendor_router'

            // split scheduler/runtime utilities (React scheduler found in vendor_misc)
            if (id.includes('scheduler') || id.includes('scheduler.production') || id.includes('scheduler.production.min')) return 'vendor_scheduler'

            return 'vendor_misc'
          }
          if (id.includes('src/components/EndpointPowerGrid')) return 'chunk_endpoint_grid'
          return undefined
        }
      }
    },
    chunkSizeWarningLimit: 700
  }
}))

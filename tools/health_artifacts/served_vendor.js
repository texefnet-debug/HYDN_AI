<!DOCTYPE html>
<html lang="en">
<head>
  <script type="module">import { injectIntoGlobalHook } from "/@react-refresh";
injectIntoGlobalHook(window);
window.$RefreshReg$ = () => {};
window.$RefreshSig$ = () => (type) => type;</script>

  <script type="module" src="/@vite/client"></script>

  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>HYDN_AI Dashboard</title>
  <link rel="icon" type="image/svg+xml" href="/placeholder.svg" />

  <meta property="og:title" content="HYDN AI" />
  <meta property="og:description" content="Engage in real-time private or group chats while seamlessly integrating with your AI agency's endpoints for dynamic interactions." />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="/og.jpg" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="/og.jpg" />
  <!-- Inline critical CSS: minimal styles for initial paint -->
  <style>
    html,body,#root{height:100%;}
    body{margin:0;background:linear-gradient(180deg,#0b1020,#0c1026);color:#e6eef8;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial;}
    .initial-spinner{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);width:48px;height:48px;border-radius:50%;box-shadow:0 0 0 4px rgba(255,255,255,0.06),inset 0 0 8px rgba(255,255,255,0.04);}
  </style>
</head>
<body>
  <div id="root"></div>
  <div aria-hidden class="initial-spinner" id="initial-spinner"></div>
  <!-- App root will render the full UI. Add a small dev-only debug toolbar so dashboard.js can find buttons when present. -->
  <div id="debug-toolbar" style="position:fixed;right:12px;bottom:12px;background:rgba(0,0,0,0.5);padding:12px;border-radius:8px;z-index:9999;color:#e6eef8;font-family:inherit;">
    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">
      <button id="btn-train">Train</button>
      <button id="btn-optimize">Optimize</button>
      <button id="btn-referral">Referral</button>
      <button id="btn-payout">Payout</button>
      <button id="btn-design">Design</button>
      <button id="btn-simulate">Simulate</button>
      <button id="btn-gen-code">GenCode</button>
      <button id="btn-review-code">ReviewCode</button>
    </div>
    <div style="max-width:420px;max-height:240px;overflow:auto;backdrop-filter:blur(4px);border-radius:6px;border:1px solid rgba(255,255,255,0.04);">
      <pre id="logs" style="margin:0;padding:8px;white-space:pre-wrap;color:#cfe6ff;font-size:12px;background:transparent;"></pre>
    </div>
  </div>

  <!-- Let Vite handle CSS injection. In dev Vite serves CSS dynamically; in production the built index.html
       will already contain the correct fingerprinted stylesheet links. Log the current mode for clarity. -->
  <script type="module" src="/index.html?html-proxy&index=0.js"></script>
  <script type="module" src="/src/main.tsx?t=1756712608432"></script>
  <script type="module" src="/dashboard.js"></script>
</body>
</html>

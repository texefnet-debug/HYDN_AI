const { chromium } = require('playwright');
(async()=>{
  const urls = ['http://localhost:5173/','http://localhost:3000/','http://localhost:8080/','http://127.0.0.1:5173/'];
  const browser = await chromium.launch({ headless:false });
  const context = await browser.newContext({ viewport:{ width:1400, height:900 } });
  const page = await context.newPage();
  let found=false;
  for(const u of urls){
    try{
      const r = await page.goto(u,{ waitUntil:'domcontentloaded', timeout:5000 }).catch(()=>null);
      if(r && r.status && r.status()<400){ console.log('Loaded',u); found=true; break; }
    }catch(e){}
  }
  if(!found){ console.error('No app reachable'); await browser.close(); process.exit(2); }
  const selectors = ['textarea','input[type=text]','div[contenteditable=true]','input[role=textbox]'];
  let inp=null;
  for(const s of selectors){ const loc=page.locator(s).first(); try{ if(await loc.count()>0){ inp=loc; break; }}catch(e){}
  }
  if(inp){ await inp.click(); const msg='Hello from demo agent. This is a test.'; for(const ch of msg){ await page.keyboard.type(ch); await page.waitForTimeout(30); } await page.keyboard.press('Enter'); }
  await page.waitForTimeout(3000);
  await page.screenshot({ path: './tools/agent_demo.png', fullPage:true });
  console.log('Saved screenshot to tools/agent_demo.png');
  console.log('Keeping browser open 10s to watch actions');
  await page.waitForTimeout(10000);
  await browser.close();
  process.exit(0);
})();

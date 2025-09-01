(async ()=>{
  process.env.E2E_EXPECT_SERVICES_UP = '1';
  try{
    const { runCLI } = require('@playwright/test/lib/cli');
    // run with config file path
    const args = ['--config=playwright.config.ts'];
    const exit = await runCLI(args);
    process.exit(exit);
  }catch(e){
    console.error('playwright run failed', e);
    process.exit(2);
  }
})();

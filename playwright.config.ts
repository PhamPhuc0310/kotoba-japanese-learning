import { defineConfig } from '@playwright/test';
const root=process.env.KOTOBA_BASE||'/';
const port=Number(process.env.KOTOBA_E2E_PORT||4175);
export default defineConfig({
  testDir:'./tests',
  timeout:45000,
  fullyParallel:true,
  workers:process.env.CI?2:3,
  reporter:'list',
  outputDir:process.env.KOTOBA_E2E_OUTPUT||'test-results',
  use:{baseURL:'http://127.0.0.1:'+port+root,trace:'retain-on-failure'},
  webServer:process.env.KOTOBA_EXTERNAL_PREVIEW?undefined:{command:'npm run build -- --logLevel warn && npm run preview -- --port '+port+' --strictPort',url:'http://127.0.0.1:'+port+root,reuseExistingServer:false,timeout:120000},
  projects:[
    {name:'chromium-desktop',use:{browserName:'chromium',viewport:{width:1440,height:900}}},
    {name:'chromium-laptop',use:{browserName:'chromium',viewport:{width:1366,height:768}}},
    {name:'chromium-tablet',use:{browserName:'chromium',viewport:{width:768,height:1024},hasTouch:true}},
    {name:'chromium-mobile',use:{browserName:'chromium',viewport:{width:390,height:844},hasTouch:true}},
    {name:'webkit-mobile',use:{browserName:'webkit',viewport:{width:375,height:812},hasTouch:true}},
  ],
});

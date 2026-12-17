const assert=require('node:assert/strict');
const handler=require('../api/search-report.js');
const {generateKeyPairSync}=require('node:crypto');
const sent=[];
const response={setHeader(){},status(code){this.code=code;return this},end(){}};
const req={method:'GET',headers:{}};
(async()=>{
 delete process.env.CRON_SECRET;
 await handler(req,response);assert.equal(response.code,404);
 assert.deepEqual(handler.windowDates(Date.parse('2026-12-17T01:00Z')),{startDate:'2026-11-16',endDate:'2026-12-13'});
 const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 Object.assign(process.env,{CRON_SECRET:'local',GRAFANA_OTLP_INSTANCE_ID:'test',GRAFANA_OTLP_TOKEN:'mock',GSC_SERVICE_ACCOUNT_JSON:JSON.stringify({client_email:'test@example.invalid',private_key:privateKey.export({type:'pkcs8',format:'pem'})})});
 let broken=false;
 global.fetch=async (url,options)=>{
   if(url.includes('oauth2.'))return Response.json({access_token:'test'});
   if(url.includes('searchAnalytics'))return Response.json({rows:[{impressions:20,clicks:2,ctr:.1,position:4.7}]});
   if(url.endsWith('/sitemap.xml'))return new Response('<loc>https://www.dopop.fun/</loc><loc>https://www.dopop.fun/games</loc>');
   if(url.includes('index:inspect')){
    const root=JSON.parse(options.body).inspectionUrl.endsWith('/');
    if(!root&&broken)return new Response('',{status:429});
    return Response.json({inspectionResult:{indexStatusResult:{verdict:root?'PASS':'NEUTRAL'}}});
   }
   assert(url.endsWith('/otlp/v1/metrics'));
   const metrics=JSON.parse(options.body).resourceMetrics[0].scopeMetrics[0].metrics;
   sent.push(Object.fromEntries(metrics.map(m=>[m.name,m.gauge.dataPoints[0].asDouble])));
   return Response.json({});
 };
 req.headers.authorization='Bearer wrong';await handler(req,response);assert.equal(response.code,404);assert.equal(sent.length,0);
 req.headers.authorization='Bearer local';await handler(req,response);assert.equal(response.code,204);
 assert.equal(sent[0].dopop_search_ctr_percent_28d,10);
 assert.equal(sent[0].dopop_search_indexed_urls,1);
 broken=true;await handler(req,response);assert.equal(response.code,502);
 assert.equal(sent[1].dopop_search_inspection_errors,1);assert(!('dopop_search_indexed_urls' in sent[1]));
 console.log('PASS: authenticated search report, settled dates, aggregate metrics, incomplete inspection handling');
})().catch(err=>{console.error(err);process.exit(1)});

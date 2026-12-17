// Server-only. The browser's Faro collector is not an OTLP credentials source.
const {sign,timingSafeEqual} = require('node:crypto');
const property='sc-domain:dopop.fun';
const domain='https://www.dopop.fun';
const tokenUrl='https://oauth2.googleapis.com/token';
const base='https://www.googleapis.com/webmasters/v3/sites/'+encodeURIComponent(property);
const gateway='https://otlp-gateway-prod-us-central-0.grafana.net/otlp/v1/metrics';
const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url');

async function request(url,options={},stage='Search Console') {
  const response=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok) throw new Error(stage+' HTTP '+response.status);
  const text=await response.text();
  return text?JSON.parse(text):{};
}
async function googleAuth(account){
  const iat=Math.floor(Date.now()/1000);
  const claim={iss:account.client_email,scope:'https://www.googleapis.com/auth/webmasters.readonly',aud:tokenUrl,iat,exp:iat+1800};
  const data=encode({alg:'RS256',typ:'JWT'})+'.'+encode(claim);
  const assertion=data+'.'+sign('RSA-SHA256',Buffer.from(data),account.private_key).toString('base64url');
  const token=await request(tokenUrl,{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion})},'Google authentication');
  if(!token.access_token) throw new Error('Missing access token');
  return {authorization:'Bearer '+token.access_token,'content-type':'application/json'};
}
function windowDates(now){
  const pacific=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  const iso=days=>new Date(Date.parse(pacific+'T00:00:00Z')-days*86400000).toISOString().slice(0,10);
  return {startDate:iso(30),endDate:iso(3)};
}
function payload(values,now){
  const timeUnixNano=String(BigInt(now)*1000000n);
  const metrics=Object.entries(values).map(([name,value])=>{
    if(!Number.isFinite(value))throw new Error('Invalid reading');
    return {name:'dopop_search_'+name,gauge:{dataPoints:[{timeUnixNano,asDouble:value}]}};
  });
  return {resourceMetrics:[{resource:{attributes:[{key:'service.name',value:{stringValue:'dopop-search'}}]},scopeMetrics:[{scope:{name:'dopop.search'},metrics}]}]};
}
async function collect(env){
  const headers=await googleAuth(JSON.parse(env.GSC_SERVICE_ACCOUNT_JSON));
  const post=(url,obj)=>request(url,{headers,method:'POST',body:JSON.stringify(obj)});
  const dates=windowDates(Date.now());
  const result=await post(base+'/searchAnalytics/query',{...dates,type:'web',dataState:'final',aggregationType:'byProperty'});
  const row=result.rows?.[0];
  const values={clicks_28d:row?.clicks??0,impressions_28d:row?.impressions??0};
  if(row?.impressions>0){
    values.ctr_percent_28d=row.ctr*100;
    values.position_28d=row.position;
  }
  const sitemap=await fetch(domain+'/sitemap.xml',{redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!sitemap.ok)throw new Error('Sitemap unavailable');
  const urls=[...new Set([...((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map(m=>m[1]))];
  if(!urls.length||urls.length>150||urls.some(url=>!url.startsWith(domain+'/')))throw new Error('Unexpected sitemap');
  values.sitemap_urls=urls.length;
  const queue=urls.slice();
  let indexed=0,unknown=0;
  async function inspect(){
    while(queue.length){
      const inspectionUrl=queue.shift();
      try{
        const data=await post('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{inspectionUrl,siteUrl:property});
        const verdict=data.inspectionResult?.indexStatusResult?.verdict;
        if(verdict==='PASS')indexed++;
        else if(!['NEUTRAL','FAIL','PARTIAL'].includes(verdict)) unknown++;
      }catch{ unknown++; }
    }
  }
  await Promise.all(Array.from({length:5},inspect));
  values.inspection_errors=unknown;
  if(!unknown)values.indexed_urls=indexed;
  values.last_run_seconds=Math.floor(Date.now()/1000);
  const auth=Buffer.from(env.GRAFANA_OTLP_INSTANCE_ID+':'+env.GRAFANA_OTLP_TOKEN).toString('base64');
  const reply=await request(gateway,{method:'POST',headers:{authorization:'Basic '+auth,'content-type':'application/json'},body:JSON.stringify(payload(values,Date.now()))},'Grafana');
  if(Number(reply.partialSuccess?.rejectedDataPoints||0)>0)throw new Error('Rejected metrics');
  return unknown;
}
async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('X-Robots-Tag','noindex');
  const env=process.env;
  const received=Buffer.from(req.headers.authorization||'');
  const expected=Buffer.from('Bearer '+env.CRON_SECRET);
  if(req.method!=='GET'||!env.CRON_SECRET||received.length!==expected.length||!timingSafeEqual(received,expected)) return res.status(404).end();
  if(!env.GSC_SERVICE_ACCOUNT_JSON||!env.GRAFANA_OTLP_INSTANCE_ID||!env.GRAFANA_OTLP_TOKEN)return res.status(503).end();
  try{
    const failures=await collect(env);
    return res.status(failures?502:204).end();
  }catch(error){
    const summary=/^(Google authentication|Search Console|Grafana) HTTP [0-9]{3}$/.test(error.message)?error.message:'Integration failure';
    console.error('DoPop search report:',summary);
    return res.status(502).end();
  }
}
module.exports=handler;
module.exports.windowDates=windowDates;
module.exports.payload=payload;

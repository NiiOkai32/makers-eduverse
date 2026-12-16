const allowedOrigin='https://niiokai32.github.io';
const prefix='/read-catalogue';
const catalogueRoutes=new Set(['/subjects','/lessons?summary=true','/search/catalogue','/curriculum/catalogue']);
export const isCatalogueRoute=path=>catalogueRoutes.has(path)||/^\/pathways\/lab\/[a-z0-9-]{1,100}$/.test(path);
export function serveCatalogue(request,snapshot){
 const url=new URL(request.url);
 const origin=request.headers.get('Origin');
 const headers={'Vary':'Origin','X-Content-Type-Options':'nosniff'};
 if(origin&&origin!==allowedOrigin)return Response.json({error:'Origin unavailable.'},{status:403,headers});
 if(origin)headers['Access-Control-Allow-Origin']=origin;
 if(request.method==='OPTIONS'){
  headers['Access-Control-Allow-Methods']='GET, HEAD, OPTIONS';
  headers['Access-Control-Allow-Headers']='authorization, apikey, content-type, x-client-info';
  return new Response(null,{status:204,headers});
 }
 if(!['GET','HEAD'].includes(request.method))return Response.json({error:'Read-only endpoint.'},{status:405,headers:{...headers,Allow:'GET, HEAD, OPTIONS'}});
 const fullPrefix='/functions/v1'+prefix;
 const mount=url.pathname.startsWith(fullPrefix+'/')?fullPrefix:url.pathname.startsWith(prefix+'/')?prefix:'';
 const path=mount?url.pathname.slice(mount.length)+url.search:'';
 if(!isCatalogueRoute(path)||!Object.hasOwn(snapshot,path))return Response.json({error:'Catalogue route unavailable.'},{status:404,headers});
 headers['Cache-Control']='public, max-age=120';
 headers['Content-Type']='application/json; charset=utf-8';
 return new Response(request.method==='HEAD'?null:JSON.stringify(snapshot[path]),{headers});
}

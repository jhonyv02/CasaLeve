import { createClient } from "npm:@supabase/supabase-js@2.49.4";
const enc=new TextEncoder();
const response=(status:number,body:object)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
async function valid(req:Request,raw:Uint8Array,secret:string){
 const t=req.headers.get("X-Cakto-Timestamp")||"",s=req.headers.get("X-Cakto-Signature")||"";
 if(!/^\d{10}$/.test(t)||Math.abs(Date.now()/1000-Number(t))>300)return false;
 const key=await crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
 const prefix=enc.encode(t+".");const bytes=new Uint8Array(prefix.length+raw.length);bytes.set(prefix);bytes.set(raw,prefix.length);
 for(const part of s.split(",")){const m=part.trim().match(/^v1=([0-9a-f]{64})$/i);if(m&&await crypto.subtle.verify("HMAC",key,Uint8Array.from(m[1].match(/../g)!,x=>parseInt(x,16)),bytes))return true;}return false;
}
Deno.serve(async req=>{
 if(req.method!=="POST")return response(405,{error:"method"});
 const secret=Deno.env.get("CAKTO_WEBHOOK_SECRET");if(!secret)return response(503,{error:"webhook_not_configured"});
 try{
  if(Number(req.headers.get("content-length")||0)>262144)return response(413,{error:"too_large"});
  const raw=new Uint8Array(await req.arrayBuffer());if(raw.length>262144)return response(413,{error:"too_large"});
  if(!await valid(req,raw,secret))return response(401,{error:"invalid_signature"});
  const body=JSON.parse(new TextDecoder().decode(raw));
  const event=body.event;const statuses:Record<string,string>={purchase_approved:"approved",refund:"refunded",chargeback:"cancelled"};
  if(!Object.hasOwn(statuses,event))return response(200,{ignored:true});
  if(Deno.env.get("CAKTO_MODE")!=="live")return response(200,{test:true,signature_valid:true,no_access_granted:true});
  const product=Deno.env.get("CAKTO_PRODUCT_ID"),offer=Deno.env.get("CAKTO_OFFER_ID");
  if(!product||!offer)return response(503,{error:"product_not_configured"});
  const client=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
  const orders=Array.isArray(body.data)?body.data:[body.data];let processed=0;
  for(const d of orders){
   if(d?.product?.id!==product||d?.offer?.id!==offer||d?.offer_type!=="main")continue;
   const expected=event==="purchase_approved"?"paid":event==="refund"?"refunded":"chargedback";
   if(d.status!==expected)return response(422,{error:"unexpected_order_status"});
   const amount=Math.round(Number(d.amount)*100),email=String(d.customer?.email||"").trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>320||typeof d.id!=="string"||!d.id||d.id.length>128||d.currency!=="USD"||!Number.isSafeInteger(amount)||amount!==1490)return response(422,{error:"invalid_order"});
   const {error}=await client.rpc("casaleve_record_cakto_order",{p_order:d.id,p_email:email,p_product:product,p_amount:amount,p_currency:"USD",p_status:statuses[event]});
   if(error)return response(500,{error:"order_processing_failed"});processed++;
  }
  return response(200,{processed});
 }catch{return response(400,{error:"invalid_request"});}
});
// Production uses the pre-existing account worker pipeline. No public route to the replay object.
import account from "./worker.js";
export { PalaceReplay } from "./feiyue-verifier.mjs";
export default {fetch(request,env,ctx){
  const binding=env.PALACE_VERIFIER;
  const service=binding?.idFromName?{fetch(req){
    const run=req.headers.get("x-palace-run");
    if(!run||!/^[A-Za-z0-9_-]{12,120}$/.test(run))return Promise.resolve(new Response(null,{status:422}));
    return binding.get(binding.idFromName(run)).fetch(req);
  }}:undefined;
  const scoped=Object.create(env);
  Object.defineProperty(scoped,"PALACE_VERIFIER",{value:service});
  return account.fetch(request,scoped,ctx);
}};

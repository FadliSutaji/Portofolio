// Opt-in diagnostics for the local desktop benchmark. The application does no
// timing, GPU queries or per-frame counter allocation in normal preview use.
export function renderProfile(renderer) {
  const config=window.__sutajiPerf;
  if(!config)return null;
  const gl=renderer.getContext();
  const ext=config.timer===false?null:gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const queue=[];
  let count=0, query=null, start=0;
  renderer.info.autoReset=false;
  config.gpuTimer=!!ext;
  function begin(){
    renderer.info.reset();
    start=performance.now();
    if(ext && config.bucket && count%8===0){
      if(queue.length<8){
        query=gl.createQuery();
        if(query)gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
      }
    }
  }
  function end(time,workStart){
    const cpu=performance.now()-start;
    if(query){
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      queue.push({query,bucket:config.bucket});
      query=null;
    }
    if(ext && count%4===0 && queue.length && gl.getQueryParameter(queue[0].query,gl.QUERY_RESULT_AVAILABLE)){
      const sample=queue.shift();
      if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){
        config.gpu.push({bucket:sample.bucket,ms:gl.getQueryParameter(sample.query,gl.QUERY_RESULT)/1e6});
      }
      gl.deleteQuery(sample.query);
    }
    count++;
    const {render,memory}=renderer.info;
    if(config.bucket)config.draws.push({
      bucket:config.bucket,time,cpu,update:start-workStart,
      ratio:renderer.getPixelRatio(),
      calls:render.calls,triangles:render.triangles,geometries:memory.geometries,textures:memory.textures
    });
  }
  return {config,begin,end,dispose(){for(const {query:q} of queue)gl.deleteQuery(q);}};
}

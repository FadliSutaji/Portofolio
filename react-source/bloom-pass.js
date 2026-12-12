import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {pairGaussian} from './bloom-kernel.mjs';

export function createBloomPass(size,strength,radius,threshold){
  const bloom=new UnrealBloomPass(size,strength,radius,threshold);
  for(const [mip,material] of bloom.separableBlurMaterials.entries()){
    const weights=material.uniforms.gaussianCoefficients.value;
    const pairs=pairGaussian(weights);
    material.defines.PAIR_COUNT=pairs.length;
    material.defines.PAIRED_HORIZONTAL=mip===0?1:0;
    material.uniforms.pairWeights={value:pairs.map(p=>p.weight)};
    material.uniforms.pairOffsets={value:pairs.map(p=>p.offset)};
    material.fragmentShader=`
      varying vec2 vUv;
      uniform sampler2D colorTexture;
      uniform vec2 invSize;
      uniform vec2 direction;
      uniform float gaussianCoefficients[KERNEL_RADIUS];
      uniform float pairWeights[PAIR_COUNT];
      uniform float pairOffsets[PAIR_COUNT];
      void main(){
        vec3 value=texture2D(colorTexture,vUv).rgb*gaussianCoefficients[0];
        vec2 texel=direction*invSize;
        // The horizontal pass on smaller mips also downsamples. Those taps
        // are not adjacent source texels, so keep the original filter there.
        if(PAIRED_HORIZONTAL==1 || direction.y!=0.0){
          for(int i=0;i<PAIR_COUNT;i++){
            vec2 offset=texel*pairOffsets[i];
            value+=(texture2D(colorTexture,vUv+offset).rgb+texture2D(colorTexture,vUv-offset).rgb)*pairWeights[i];
          }
        }else{
          for(int i=1;i<KERNEL_RADIUS;i++){
            vec2 offset=texel*float(i);
            value+=(texture2D(colorTexture,vUv+offset).rgb+texture2D(colorTexture,vUv-offset).rgb)*gaussianCoefficients[i];
          }
        }
        gl_FragColor=vec4(value,1.);
      }
    `;
  }
  return bloom;
}

// Add the same bloom texture in the output shader, before ACES and sRGB.
// This replaces the full-resolution read/modify/write additive blend.
export function createBloomOutput(bloom){
  const output=new OutputPass();
  const point='gl_FragColor = texture2D( tDiffuse, vUv );';
  if(!output.material.fragmentShader.includes(point))return output;
  output.uniforms.bloomTexture={value:bloom.renderTargetsHorizontal[0].texture};
  output.material.fragmentShader='uniform sampler2D bloomTexture;\n'+
    output.material.fragmentShader.replace(point,point+' gl_FragColor.rgb += texture2D( bloomTexture, vUv ).rgb;');
  bloom.blendMaterial.visible=false;
  return output;
}

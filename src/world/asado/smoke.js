import*as l from"three";import{ART as fa,qTier as Da}from"../../config.js";import{SUN as va}from"../sun.js";import{HOUSE as ka}from"../layout.js";import{SHARED as Aa}from"../gfx.js";import{puffAtlas as Fa}from"./textures.js";const s=1100;function Ca({scene:da,camera:ha,quality:K,wallZ:b=ka.maxZ}){const X=t=>!!t&&Da(t)==="low";let oa=X(K)?520:s;const ra=va.dir,c=new Float32Array(s*3),u=new Float32Array(s*3),h=new Float32Array(s),A=new Float32Array(s),x=new Float32Array(s),z=new Float32Array(s),S=new Float32Array(s),W=new Float32Array(s),P=new Float32Array(s),V=new Float32Array(s),T=new Float32Array(s),q=new Float32Array(s),I=new Float32Array(s),E=new Uint8Array(s),Q=new Uint8Array(s);let w=0;const na=new Uint16Array(s),B=new Float32Array(s),pa=(t,e)=>B[e]-B[t],Z=new l.PlaneGeometry(1,1),M=new l.InstancedBufferGeometry;M.index=Z.index,M.attributes.position=Z.attributes.position,M.attributes.uv=Z.attributes.uv;const J=new l.InstancedBufferAttribute(new Float32Array(s*3),3).setUsage(l.DynamicDrawUsage),L=new l.InstancedBufferAttribute(new Float32Array(s*4),4).setUsage(l.DynamicDrawUsage),Y=new l.InstancedBufferAttribute(new Float32Array(s*2),2).setUsage(l.DynamicDrawUsage);M.setAttribute("iPos",J),M.setAttribute("iData",L),M.setAttribute("iDark",Y),M.instanceCount=0;const $=new l.Color(fa.fogColor),aa=new l.ShaderMaterial({uniforms:{uTex:{value:Fa()},uSunDir:{value:ra},uSunCol:{value:va.colV},uAmb:{value:new l.Vector3(.5,.56,.66)},uSunV:{value:new l.Vector2(0,1)},uFogCol:{value:new l.Vector3($.r,$.g,$.b)},uFogD:{value:fa.fogDensity},uWallZ:{value:Number.isFinite(b)?b+.03:-1e6},uFire:{value:new l.Vector4(0,-100,0,0)}},transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec3 iPos; attribute vec4 iData; attribute vec2 iDark;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying float vDark; varying vec3 vWorld; varying float vDist; varying float vRot;
      uniform float uWallZ;
      void main() {
        float size = iData.x, rot = iData.z;
        vec4 mv = viewMatrix * vec4(iPos, 1.0);
        float c = cos(rot), s = sin(rot);
        vec2 pq = position.xy;
        mv.xy += vec2(pq.x * c - pq.y * s, pq.x * s + pq.y * c) * size;
        gl_Position = projectionMatrix * mv;
        float v = iData.w;
        vUv = (uv + vec2(mod(v, 2.0), floor(v / 2.0))) * 0.5;
        vQ = uv; vRot = rot;

        float wall = smoothstep(0.0, size * 0.45, iPos.z - uWallZ);
        vA = iData.y * smoothstep(0.1, 0.9, -mv.z) * wall;
        vDark = iDark.x; vWorld = iPos; vDist = -mv.z;
      }`,fragmentShader:`
      uniform sampler2D uTex; uniform vec3 uSunDir; uniform vec3 uSunCol; uniform vec3 uAmb; uniform vec2 uSunV;
      uniform vec3 uFogCol; uniform float uFogD; uniform vec4 uFire;
      varying vec2 vUv; varying vec2 vQ; varying float vA; varying float vDark; varying vec3 vWorld; varying float vDist; varying float vRot;
      void main() {
        float d = texture2D(uTex, vUv).a;
        vec2 q = vQ * 2.0 - 1.0;
        float edge = 1.0 - smoothstep(0.5, 1.0, dot(q, q));

        float c = cos(-vRot), s = sin(-vRot);
        vec2 sv = vec2(uSunV.x * c - uSunV.y * s, uSunV.x * s + uSunV.y * c);
        float d2 = texture2D(uTex, vUv + sv * 0.045).a;
        float lit = clamp(1.0 - (d2 - d) * 2.6 - d2 * 0.35, 0.25, 1.15);
        vec3 V = normalize(vWorld - cameraPosition);
        float mu = dot(V, uSunDir);
        float hg = 0.6975 / pow(1.3025 - 1.1 * mu, 1.5);          
        float dark = vDark;

        float dk = clamp(dark, 0.0, 1.0);
        vec3 white = uAmb * 0.95 * (0.75 + 0.25 * lit) + uSunCol * (0.32 + 0.4 * hg * (1.0 - 0.7 * dk)) * lit;
        vec3 black = vec3(0.035, 0.032, 0.03) + uSunCol * (0.025 + 0.05 * hg) * lit;
        vec3 col = mix(white, black, pow(dk, 0.62));

        col *= mix(vec3(1.0), vec3(1.0, 0.95, 0.88), smoothstep(0.2, 0.6, dark) * (1.0 - smoothstep(0.6, 1.0, dark)));
        float a = d * vA * edge;
        if (a < 0.002) discard;
        vec3 fd = vWorld - uFire.xyz; fd.y = max(fd.y, 0.0) * 1.6;
        col += vec3(0.6, 0.2, 0.05) * uFire.w * exp(-dot(fd, fd) * 9.0) * (1.0 - 0.75 * dk) * (0.5 + 0.5 * lit);
        float f = 1.0 - exp(-uFogD * uFogD * vDist * vDist);
        col = mix(col, uFogCol, f * 0.85);
        gl_FragColor = vec4(col, min(a, 0.95));
      }`}),U=new l.Mesh(M,aa);U.frustumCulled=!1,U.renderOrder=16,U.name="asado_smoke",da.add(U);const p={rate:0,darkness:0},v={chimney:new l.Vector3,mouth:new l.Vector3,half:{x:.36,z:.2},open:0},G=new Map;let H=0,ba=0,ia=0,sa=-1;const _=new l.Vector3,j=new l.Vector3,R=new l.Vector3,ya=b+.45;function N(t,e,r,i,f,d,n){if(w>=oa){let D=0,m=-1;for(let a=0;a<16;a++){const y=Math.random()*w|0,g=h[y]/A[y];g>m&&(m=g,D=y)}ca(D)}const o=w++;c[o*3]=t,c[o*3+1]=e,c[o*3+2]=r,u[o*3]=i,u[o*3+1]=f,u[o*3+2]=d,h[o]=0,A[o]=n.life,x[o]=n.s0,z[o]=n.s1,S[o]=n.grow||2.6,W[o]=n.alpha,P[o]=n.dark,V[o]=Math.random()*6.283,T[o]=(Math.random()-.5)*(n.spin??.35),q[o]=n.lift??.5,I[o]=Math.random()*100,E[o]=Math.random()*4|0,Q[o]=n.kind||0}function ca(t){const e=--w;t!==e&&(c[t*3]=c[e*3],c[t*3+1]=c[e*3+1],c[t*3+2]=c[e*3+2],u[t*3]=u[e*3],u[t*3+1]=u[e*3+1],u[t*3+2]=u[e*3+2],h[t]=h[e],A[t]=A[e],x[t]=x[e],z[t]=z[e],S[t]=S[e],W[t]=W[e],P[t]=P[e],V[t]=V[e],T[t]=T[e],q[t]=q[e],I[t]=I[e],E[t]=E[e],Q[t]=Q[e])}function wa(t,e){const r=v.open;let i,f,d,n;Math.random()<r?(i=v.mouth.x+(Math.random()*2-1)*v.half.x*.85,d=v.mouth.z+(Math.random()*2-1)*v.half.z*.8,f=v.mouth.y+Math.random()*.05,n=.16):(i=v.chimney.x,f=v.chimney.y,d=v.chimney.z,n=.1);const o=Math.min(1,t);N(i,f,d,(Math.random()-.5)*.12,.8+Math.random()*.5+o*.5,(Math.random()-.5)*.12,{life:10+Math.random()*5+o*6,s0:n,s1:1.3+o*2+e*.45+Math.random()*.7,grow:2.3+Math.random()*1.1-o*.7,alpha:(.3+.42*o+.42*e)*(.75+Math.random()*.5),dark:Math.max(0,Math.min(1,e+(Math.random()-.5)*.08)),lift:.85})}function la(t,e){ia+=t;const r=Aa.uWind.value,i=.35+1*r.z,f=r.x*i,d=r.y*i,n=Math.max(0,p.rate+C.fireRate),o=n>0?(p.rate*p.darkness+C.fireRate*C.fireDark)/Math.max(1e-4,p.rate+C.fireRate):0,D=Math.max(o,p.darkness*Math.min(1,p.rate/.4)),m=n>.001?(3+28*Math.min(1.2,n))*(X(K)?.6:1):0;for(H+=m*t;H>=1;)H-=1,wa(Math.min(1,n),D);for(const[,a]of G)for(a.acc+=a.k*7*t;a.acc>=1;)a.acc-=1,N(a.p.x+(Math.random()-.5)*.04,a.p.y,a.p.z+(Math.random()-.5)*.03,0,.25+Math.random()*.2,0,{life:1.4+Math.random(),s0:.025,s1:.16+Math.random()*.1,grow:1.2,alpha:.08+.12*a.k,dark:0,lift:.25,kind:1,spin:.8});for(let a=w-1;a>=0;a--){if(h[a]+=t,h[a]>=A[a]){ca(a);continue}const y=h[a],g=c[a*3],F=c[a*3+1],k=c[a*3+2],O=I[a],ua=.08+.28*Math.min(1,y/4),Ma=Math.sin(F*.9+e*.7+O)+.5*Math.sin(k*1.7-e*1.1+O*2.1),ga=Math.cos(F*.8-e*.6+O*1.3)+.5*Math.sin(g*1.6+e*.9+O),xa=q[a]*Math.exp(-y/5)+.24,ma=Math.min(1,y*.6+.15),ta=1-Math.exp(-.9*t);u[a*3]+=(f*ma+Ma*ua-u[a*3])*ta,u[a*3+1]+=(xa-u[a*3+1])*ta,u[a*3+2]+=(d*ma+ga*ua-u[a*3+2])*ta;const ea=x[a]+(z[a]-x[a])*(1-Math.exp(-y/S[a]));k<b+ea*.5&&(u[a*3+2]+=(b+ea*.5-k)*3*t),k<ya+ea*.4&&F>2.6&&(u[a*3+2]+=.8*t),c[a*3]=g+u[a*3]*t,c[a*3+1]=F+u[a*3+1]*t,c[a*3+2]=k+u[a*3+2]*t,V[a]+=T[a]*t}}const C={fireRate:0,fireDark:0,get count(){return w},get rate(){return p.rate},get darkness(){return p.darkness},set(t={}){t.rate!=null&&(p.rate=Math.max(0,Math.min(1.5,t.rate))),t.darkness!=null&&(p.darkness=Math.max(0,Math.min(1,t.darkness)))},setFireGlow(t,e,r,i){aa.uniforms.uFire.value.set(t,e,r,i)},setSource(t){t.chimney&&v.chimney.copy(t.chimney),t.mouth&&v.mouth.copy(t.mouth),t.half&&(v.half=t.half),t.open!=null&&(v.open=t.open)},steam(t,e,r=.5){if(!e||r<=0){G.delete(t);return}let i=G.get(t);i||(i={p:new l.Vector3,k:0,acc:Math.random()},G.set(t,i)),i.p.copy(e),i.k=Math.min(1,r)},puffAt(t,e,r,i=.4,f=.3){N(t,e,r,(Math.random()-.5)*.2,.5+Math.random()*.4,(Math.random()-.5)*.2,{life:2.5+Math.random()*2,s0:.05,s1:i*(.8+Math.random()*.5),grow:1.4,alpha:.18+.15*f,dark:f,lift:.4,spin:.6})},puffEx(t,e,r,i,f,d,n){N(t,e,r,i,f,d,n)},prewarm(t=12){const e=.03333333333333333;for(let r=0;r<t;r+=e)la(e,ia+e)},clear(){w=0,H=0},setQuality(t){K=t,oa=X(t)?520:s},update(t,e,r){r=r||ha;const i=e!==sa;sa=e,i&&la(t,e),r.getWorldPosition(_),r.getWorldDirection(j),R.copy(ra).transformDirection(r.matrixWorldInverse);const f=Math.hypot(R.x,R.y);aa.uniforms.uSunV.value.set(f>.001?R.x/f:0,f>.001?R.y/f:1);for(let a=0;a<w;a++)na[a]=a,B[a]=(c[a*3]-_.x)*j.x+(c[a*3+1]-_.y)*j.y+(c[a*3+2]-_.z)*j.z;const d=na.subarray(0,w);d.sort(pa);const n=J.array,o=L.array,D=Y.array;let m=0;for(const a of d){if(B[a]<-1)continue;const y=h[a]/A[a],g=x[a]+(z[a]-x[a])*(1-Math.exp(-h[a]/S[a])),F=Math.min(1,h[a]/.35),k=W[a]*F*Math.pow(1-y,1.2)*(Q[a]?Math.pow(Math.max(.15,x[a]/g*3),.35):Math.min(1,Math.pow(.7/g,.55)));n[m*3]=c[a*3],n[m*3+1]=c[a*3+1],n[m*3+2]=c[a*3+2],o[m*4]=g,o[m*4+1]=k,o[m*4+2]=V[a],o[m*4+3]=E[a],D[m*2]=P[a],D[m*2+1]=0,m++}if(M.instanceCount=m,m>0)for(const a of[J,L,Y])a.clearUpdateRanges(),a.addUpdateRange(0,m*a.itemSize),a.needsUpdate=!0;U.visible=m>0}};return C}export{Ca as createAsadoSmoke};

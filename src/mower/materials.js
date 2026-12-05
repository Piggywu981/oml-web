import*as a from"three";import{ART as y}from"../config.js";import{makeGrunge as O,makeDecal as T,makeDash as z,makeAtlas as A,makeTireText as P,makeGrille as I,makeSticker as E,makeRag as j,makeBungee as V,makeMarble as H,makeVinyl as N,makeBladeBlur as U,makePuff as Y}from"./textures.js";const D=`
varying vec3 vObjPos;
varying vec3 vObjNrm;
attribute vec2 wear;
varying vec2 vWear;
`,F=`
varying vec3 vObjPos;
varying vec3 vObjNrm;
varying vec2 vWear;
uniform sampler2D uGrunge;
uniform vec4 uW4; 
#ifdef W_MAPH
uniform float uMapH;
#endif
uniform vec4 uW1; 
uniform vec4 uW2; 
uniform vec4 uW3; 
uniform vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;
uniform float uScale;
#ifdef W_DECAL
uniform sampler2D uDecal;
uniform vec4 uDecalBox; 
uniform float uDecalX;
#ifdef W_SIDES
uniform float uDecalWear; 
#endif
#endif
#ifdef W_VINYL
uniform sampler2D uVinyl;
uniform float uFoam;
#endif
vec3 wPerturb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDir ) {
  vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
  vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
  vec3 R1 = cross( vSigmaY, surf_norm );
  vec3 R2 = cross( surf_norm, vSigmaX );
  float fDet = dot( vSigmaX, R1 ) * faceDir;
  vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
  return normalize( abs( fDet ) * surf_norm - vGrad );
}
vec4 wTri( vec3 p, vec3 b ) {
  return texture2D( uGrunge, p.zy ) * b.x + texture2D( uGrunge, p.xz ) * b.y + texture2D( uGrunge, p.xy ) * b.z;
}
`,S=`
#include <color_fragment>
vec3 wN = normalize( vObjNrm );
vec3 wB = pow( abs( wN ), vec3( 4.0 ) ); wB /= ( wB.x + wB.y + wB.z );
vec3 wP = vObjPos * uScale;
vec4 wG1 = wTri( wP, wB );
vec4 wG2 = wTri( wP * 0.37 + vec3( 0.21, 0.53, 0.77 ), wB );
float wTop = smoothstep( 0.35, 0.95, wN.y );
float wSide = 1.0 - wB.y;
float wStk = ( texture2D( uGrunge, vec2( wP.z * 2.7, wP.y * 0.16 ) ).b * wB.x + texture2D( uGrunge, vec2( wP.x * 2.7 + 0.3, wP.y * 0.16 ) ).b * wB.z ) / max( wB.x + wB.z, 1e-3 );
float wStreak = smoothstep( 0.6, 0.85, wStk ) * wSide * uW3.x;

float wEdge = vWear.x * uW4.x;
float wPol = clamp( vWear.y, 0.0, 1.0 );
float wEdgeN = wEdge * smoothstep( 0.3, 0.7, wG1.g * 0.45 + wG2.r * 0.45 + wG1.a * 0.35 );
float wRust = smoothstep( 1.0 - uW1.x, 1.08 - uW1.x, wG2.r * 0.72 + wG1.r * 0.28 );
wRust = max( wRust, wEdgeN * smoothstep( 0.38, 0.6, wG1.r * 0.7 + wG2.a * 0.3 ) * min( 1.0, uW1.x * 2.5 ) );
float wChip = smoothstep( 0.5, 0.78, wG1.g ) * uW1.y * smoothstep( 0.3, 0.75, wG2.a );
wChip = max( wChip, smoothstep( 0.15, 0.45, wEdgeN ) * min( 1.0, uW1.y * 1.6 ) );
float wChipRust = wChip * smoothstep( 0.45, 0.62, wG1.r ) * min( 1.0, uW1.x * 3.0 );
float wMud = smoothstep( uW2.x, uW2.x - uW2.y, vObjPos.y ) * smoothstep( 0.4, 0.62, wG2.b * 0.75 + wG1.a * 0.35 ) * uW2.z;
float wDust = wTop * uW1.w * smoothstep( 0.2, 0.8, wG2.b * 0.7 + wG1.b * 0.3 ) * ( 1.0 - wPol );
float wGrime = ( wG1.b * 0.6 + wG2.b * 0.4 ) * uW1.z * ( 1.0 - 0.8 * wPol );
float wFade = uW2.w * ( 0.25 + 0.75 * wTop ) * mix( 0.5, 1.15, smoothstep( 0.25, 0.75, wG2.a * 0.6 + wG2.b * 0.4 ) ); 
float wGrass = uW3.y * smoothstep( 0.8, 0.88, wG1.a * 0.7 + wG2.b * 0.4 ) * smoothstep( uW2.x + 0.15, uW2.x - 0.1, vObjPos.y );
float wThru = smoothstep( 0.42, 0.78, wPol * ( 0.55 + 0.75 * wG2.a ) + wG1.g * 0.15 ) * uW4.z;
vec3 wCol = diffuseColor.rgb;
wCol = mix( wCol, uFadeCol, clamp( wFade, 0.0, 1.0 ) );
wCol *= 1.0 - wGrime * 0.45;
float wDecalA = 0.0;
#ifdef W_DECAL
if ( abs( vObjPos.x ) > uDecalX && abs( wN.x ) > 0.55 ) {
  vec2 duv = vec2( ( vObjPos.z - uDecalBox.x ) / ( uDecalBox.y - uDecalBox.x ), ( vObjPos.y - uDecalBox.z ) / ( uDecalBox.w - uDecalBox.z ) );
  if ( vObjPos.x < 0.0 ) duv.x = 1.0 - duv.x;
  if ( duv.x > 0.0 && duv.x < 1.0 && duv.y > 0.0 && duv.y < 1.0 ) {
    #ifdef W_SIDES
    duv.y = duv.y * 0.5 + ( vObjPos.x < 0.0 ? 0.0 : 0.5 ); 
    #endif
    vec4 dc = texture2D( uDecal, duv );
    wDecalA = dc.a * ( 1.0 - smoothstep( 0.3, 0.55, wG1.g ) ) * ( 1.0 - smoothstep( 0.62, 0.75, wG2.a * 0.6 + wG1.r * 0.5 ) );
    #ifdef W_SIDES
    wDecalA = mix( dc.a, wDecalA, uDecalWear );
    #endif
    wCol = mix( wCol, dc.rgb * ( 0.82 + 0.18 * wG1.b ) * mix( vec3( 1.0 ), vec3( 1.0, 0.93, 0.82 ), wFade ), wDecalA );
  }
}
#endif
vec3 wBare = mix( uPrimerCol, vec3( 0.40, 0.39, 0.37 ), step( 0.55, wG1.a ) * uW3.z );
wCol = mix( wCol, wBare, wChip );
float wR = max( wRust, wChipRust );
wCol = mix( wCol, uRustCol * ( 0.55 + 0.9 * wG1.r ), wR );
wCol = mix( wCol, uRustCol * 0.75, wStreak * 0.55 * ( 1.0 - wR ) );
wCol = mix( wCol, mix( uPrimerCol, vec3( 0.47, 0.46, 0.44 ), smoothstep( 0.6, 0.9, wPol ) ), wThru * ( 1.0 - wR ) );
wCol *= 1.0 + wPol * uW4.w;
#ifdef W_VINYL
vec4 wV = texture2D( uVinyl, wP.zy * 0.8 ) * wB.x + texture2D( uVinyl, wP.xz * 0.8 ) * wB.y + texture2D( uVinyl, wP.xy * 0.8 ) * wB.z;
float wCrack = smoothstep( 0.25, 0.7, wV.r );
wCol = mix( wCol, wCol * 0.35 + vec3( 0.03 ), wCrack );
wCol = mix( wCol, vec3( 0.62, 0.52, 0.22 ), smoothstep( 0.3, 0.7, wV.g ) * uFoam );
wCol = mix( wCol, wCol * 1.6 + 0.02, wTop * smoothstep( 0.55, 0.85, wG2.a ) * 0.6 ); 
#endif
wCol = mix( wCol, uMudCol * ( 0.75 + 0.5 * wG1.b ), wMud );
wCol = mix( wCol, uGrassCol * ( 0.65 + 0.7 * wG2.a ), wGrass );
wCol = mix( wCol, uMudCol * 1.35, wDust * 0.55 );
diffuseColor.rgb = wCol;
float wHeight = wR * ( 0.45 + 0.55 * wG1.r ) + wMud * 1.1 - wChip * 0.4 + wGrass * 0.9 + wG1.a * 0.06 * ( 1.0 - wPol ) + wStreak * 0.1 - wDecalA * 0.15 - wThru * 0.25;
#ifdef W_VINYL
wHeight -= wCrack * 0.9;
#endif
#ifdef W_MAPH
wHeight += dot( sampledDiffuseColor.rgb, vec3( 0.333 ) ) * uMapH;
#endif
`,G=`
#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, 0.95, max( wR, wMud ) );
roughnessFactor = mix( roughnessFactor, 0.38, wChip * uW3.z * ( 1.0 - wR ) );
roughnessFactor = mix( roughnessFactor, 0.35, wDecalA * 0.5 );
roughnessFactor = mix( roughnessFactor, uW4.y, wPol * ( 1.0 - wR ) );
roughnessFactor = mix( roughnessFactor, 0.32, wThru * ( 1.0 - wR ) * step( 0.6, wPol ) );
roughnessFactor = clamp( roughnessFactor + wDust * 0.3 + wGrime * 0.1 + wFade * 0.28 + ( wG2.a - 0.5 ) * 0.12, 0.04, 1.0 ); 
`,_=`
#include <metalnessmap_fragment>
metalnessFactor = mix( metalnessFactor, 0.0, max( wR, max( wMud, wDust * 0.6 ) ) );
metalnessFactor = mix( metalnessFactor, 0.8, wChip * uW3.z * ( 1.0 - wR ) );
metalnessFactor = mix( metalnessFactor, 0.75, wThru * ( 1.0 - wR ) * smoothstep( 0.6, 0.9, wPol ) * uW3.z );
`,R=`
#include <normal_fragment_maps>
normal = wPerturb( - vViewPosition, normal, vec2( dFdx( wHeight ), dFdy( wHeight ) ) * uW3.w, faceDirection );
`;function L(x){const M=new a.Scene,n=new a.SphereGeometry(10,48,24),o=new a.Color(6262724),i=new a.Color(13222058),g=new a.Color(3817762),f=new a.Color(16763015),d=new a.Vector3(y.sunDir.x,y.sunDir.y,y.sunDir.z).normalize(),r=n.attributes.position,p=new Float32Array(r.count*3),C=new a.Color,w=new a.Vector3;for(let t=0;t<r.count;t++){w.set(r.getX(t),r.getY(t),r.getZ(t)).normalize(),w.y>=0?C.copy(i).lerp(o,Math.pow(w.y,.55)):C.copy(i).lerp(g,Math.min(1,Math.pow(-w.y,.4)*1.3));const e=Math.max(0,w.dot(d));C.lerp(f,Math.pow(e,4)*.5*(w.y>-.05?1:0)),p[t*3]=C.r,p[t*3+1]=C.g,p[t*3+2]=C.b}n.setAttribute("color",new a.BufferAttribute(p,3)),M.add(new a.Mesh(n,new a.MeshBasicMaterial({vertexColors:!0,side:a.BackSide})));const h=new a.Mesh(new a.SphereGeometry(.5,16,8),new a.MeshBasicMaterial({color:new a.Color(y.sunColor).multiplyScalar(18)}));h.position.copy(d).multiplyScalar(9),M.add(h);const s=new a.PMREMGenerator(x),v=s.fromScene(M,.02);return s.dispose(),n.dispose(),v.texture}const k=new Map,m=(x,M)=>{let n=k.get(x);return n||(n=M(),k.set(x,n)),n};function q(x,{zt:M=!1}={}){const n=m("grunge",O),o=m("env",()=>L(x)),i=[];let g=!0;const f=[],d=e=>new a.Color(e);function r(e){const l=new a.MeshStandardMaterial({color:e.color,roughness:e.rough??.6,metalness:e.metal??0,envMap:o,envMapIntensity:e.env??.8,map:e.map||null,side:e.side||a.FrontSide,vertexColors:!!e.vertexColors,alphaTest:e.alphaTest??0,transparent:!!e.transparent,depthWrite:!e.transparent,polygonOffset:!!e.polyOffset,polygonOffsetFactor:e.polyOffset?-2:0,polygonOffsetUnits:e.polyOffset?-2:0});l.defaultAttributeValues={wear:[0,0]},e.bumpMap&&(l.bumpMap=e.bumpMap,l.bumpScale=e.bumpScale??1);const u={uGrunge:{value:n},uW1:{value:new a.Vector4(e.rust??.2,e.scratch??.4,e.grime??.4,e.dust??.5)},uW2:{value:new a.Vector4(e.mudY??.42,e.mudFade??.25,e.mud??.8,e.fade??.3)},uW3:{value:new a.Vector4(e.streak??.4,e.grass??.4,e.chipMetal??1,e.bump??.003)},uW4:{value:new a.Vector4(e.edge??0,e.polRough??.3,e.wearThru??0,e.polBright??0)},uMapH:{value:e.mapH??0},uRustCol:{value:d(e.rustCol??6960408)},uPrimerCol:{value:d(e.primer??9211783)},uFadeCol:{value:d(e.fadeCol??11034964)},uMudCol:{value:d(e.mudCol??5654063)},uGrassCol:{value:d(e.grassCol??7306540)},uScale:{value:e.scale??1.4}};e.decal&&(u.uDecal={value:e.decal.tex},u.uDecalBox={value:new a.Vector4(...e.decal.box)},u.uDecalX={value:e.decal.minX},e.decal.split&&(u.uDecalWear={value:e.decal.wear??1})),e.vinyl&&(u.uVinyl={value:e.vinyl},u.uFoam={value:e.foam??1});const c=(e.decal?`#define W_DECAL
`:"")+(e.decal&&e.decal.split?`#define W_SIDES
`:"")+(e.vinyl?`#define W_VINYL
`:"")+(e.mapH?`#define W_MAPH
`:"");return l.onBeforeCompile=b=>{Object.assign(b.uniforms,u),b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
`+D).replace("#include <begin_vertex>",`#include <begin_vertex>
vObjPos = transformed; vObjNrm = objectNormal; vWear = wear;`),b.fragmentShader=c+b.fragmentShader.replace("#include <common>",`#include <common>
`+F).replace("#include <color_fragment>",S).replace("#include <roughnessmap_fragment>",G).replace("#include <metalnessmap_fragment>",_).replace("#include <normal_fragment_maps>",R)},l.customProgramCacheKey=()=>"cpMowerW"+c.length+(e.decal?"D":"")+(e.vinyl?"V":"")+(e.mapH?"H":""),l.userData.w=u,!e.map&&!e.decal&&!e.vinyl&&!e.mapH&&!e.bumpMap&&!e.transparent&&!e.alphaTest&&!e.polyOffset&&!e.side&&!e.vertexColors&&!e.noUni&&(l.userData.uni=f.length,f.push(l)),g||(l.envMap=null),i.push(l),l}const p={color:y.mowerPaint,rough:.57,metal:.04,rust:.2,scratch:.45,grime:.45,dust:.42,mudY:.42,mudFade:.22,mud:.85,fade:.26,fadeCol:8667962,streak:.75,grass:.5,chipMetal:1,bump:.003,env:.5},C=m("Decal",T),w=m("Vinyl",N),h=m("Atlas",A),s={color:1513238,rough:.9,metal:0,rust:0,scratch:.08,grime:.25,dust:.75,mudY:.3,mudFade:.6,mud:.55,fade:.35,fadeCol:4013113,primer:2763306,chipMetal:0,streak:0,grass:.18,grassCol:7170611,bump:.003,env:.4},v={color:16777215,map:h,alphaTest:.45,polyOffset:!0,rough:.45,metal:0,rust:0,scratch:.25,grime:.35,dust:.35,mud:.6,fade:.18,fadeCol:14207144,primer:8007720,chipMetal:0,streak:.2,grass:.3,bump:.002,env:.6},t={env:o,grunge:n,paint:r({...p,edge:.9,wearThru:1,polRough:.3}),hood:r({...p,rust:.16,scratch:.34,edge:.75,decal:{tex:C,box:[-.83,-1.19,.555,.655],minX:.2}}),deckPaint:r({...p,rust:.42,scratch:.7,mudY:.2,mudFade:.18,mud:1,grass:1,fade:.35,dust:.9,scale:1.7,edge:1}),black:r({color:1907999,rough:.6,metal:0,rust:.05,scratch:.35,grime:.45,dust:.85,mud:.7,fade:.25,fadeCol:5657935,primer:5000008,chipMetal:0,streak:.15,bump:.002,edge:.6,polRough:.35,polBright:.5}),frame:r({color:2302757,rough:.55,metal:.1,rust:.4,scratch:.5,grime:.55,dust:.6,mud:.9,mudY:.5,fade:.2,fadeCol:4868678,streak:.6,bump:.004,edge:1}),steel:r({color:9408136,rough:.42,metal:.85,rust:.38,scratch:.2,grime:.55,dust:.4,mud:.6,fade:0,streak:.5,chipMetal:1,bump:.003,env:1}),alu:r({color:6184796,rough:.6,metal:.6,rust:.05,scratch:.2,grime:.7,dust:.5,mud:.8,mudY:.45,fade:0,chipMetal:1,bump:.002}),cream:r({color:10128230,rough:.62,metal:.05,rust:.5,scratch:.6,grime:.85,dust:.6,mudY:.06,mudFade:.2,mud:.9,fade:.15,fadeCol:10720368,streak:.6,bump:.003,env:.5,scale:4.2,edge:.8}),chrome:r({color:13224388,rough:.24,metal:1,rust:.12,scratch:.2,grime:.35,dust:.3,mud:.2,fade:0,chipMetal:1,bump:.0015,env:1.2}),rubber:r({...s,polRough:.5,polBright:.6}),tire:r({...s,color:2763304,map:m("TireText",P),mapH:.9,bump:.0035,scale:3.2,mud:.85,mudFade:.5,mudCol:6181440,dust:.95,grass:.38,fade:.45,fadeCol:4604991}),rubberClean:r({color:1579032,rough:.75,metal:0,rust:0,scratch:.1,grime:.4,dust:.3,mud:0,fade:.2,fadeCol:3881527,primer:3355443,chipMetal:0,streak:0,grass:0,bump:.0015,env:.5}),grip:r({color:1381653,rough:.55,metal:0,rust:0,scratch:.25,grime:.6,dust:.25,mud:0,fade:.22,fadeCol:4077618,primer:3813417,chipMetal:0,streak:0,grass:0,bump:.002,env:.6,vinyl:w,foam:0,scale:5.5,polRough:.22,polBright:.55}),vinyl:r({color:1315860,rough:.36,metal:0,rust:0,scratch:.15,grime:.5,dust:.45,mud:0,fade:.35,fadeCol:3814961,primer:3025446,chipMetal:0,streak:0,grass:.3,mudY:.75,bump:.0025,vinyl:w,scale:2.2,env:.75}),yellow:r({color:14260756,rough:.42,metal:0,rust:0,scratch:.3,grime:.6,dust:.3,mud:0,fade:.3,fadeCol:13215077,primer:7035450,chipMetal:0,streak:0,grass:0,bump:.001}),tape:r({color:8224636,rough:.6,metal:.3,rust:0,scratch:.1,grime:.8,dust:.6,mud:0,fade:0,chipMetal:0,streak:0,grass:0,bump:.002}),wire:r({color:9051154,rough:.5,metal:0,rust:0,scratch:.1,grime:.5,dust:.4,mud:0,fade:.2,chipMetal:0,streak:0,grass:0,bump:.001}),blackClean:r({color:1776413,rough:.5,metal:0,rust:0,scratch:.3,grime:.5,dust:.25,mud:0,grass:0,fade:.25,fadeCol:5065542,primer:5000008,chipMetal:0,streak:0,bump:.0015,edge:.5,polRough:.3,polBright:.4}),dash:r({color:16777215,map:m("Dash",z),rough:.66,metal:0,rust:0,scratch:.12,grime:.3,dust:.7,mud:0,fade:.08,fadeCol:7828330,primer:3947580,chipMetal:0,streak:0,grass:0,bump:.0012,env:.6,scale:3}),decal:r(v),chromeClean:r({color:12895422,rough:.26,metal:1,rust:.1,scratch:.25,grime:.45,dust:.1,mud:0,grass:0,fade:0,chipMetal:1,streak:0,bump:.001,env:1.2}),...M?{ztPaint:r({...p,color:14263572,fadeCol:14205562,primer:9079424,rust:.12,scratch:.35,edge:.8,wearThru:1,polRough:.3}),ztDeck:r({...p,color:13211152,fadeCol:13217898,rust:.38,scratch:.7,mudY:.2,mudFade:.18,mud:1,grass:1,fade:.3,dust:.9,scale:1.7,edge:1}),ztFrame:r({color:2105378,rough:.52,metal:.12,rust:.2,scratch:.5,grime:.5,dust:.55,mud:.75,mudY:.26,mudFade:.18,fade:.2,fadeCol:4868678,primer:5920850,streak:.4,bump:.004,edge:.85,chipMetal:1,polRough:.3,polBright:.6}),ztOrange:r({color:12866076,rough:.42,metal:0,rust:0,scratch:.35,grime:.6,dust:.45,mud:.2,fade:.25,fadeCol:12618336,primer:7031354,chipMetal:0,streak:0,grass:0,bump:.001}),ztAmber:r({color:13208090,rough:.18,metal:0,rust:0,scratch:.05,grime:.3,dust:.2,mud:0,fade:0,chipMetal:0,streak:0,grass:0,bump:5e-4,env:1.1}),ztTire:r({...s,color:2763304,map:m("ZtTireText",()=>P(["TROMPO","TURF TRAC","22x10.50-12","4 PLY  TUBELESS"])),mapH:.9,bump:.0035,scale:3.2,mud:.85,mudFade:.5,mudCol:6181440,dust:.95,grass:.38,fade:.45,fadeCol:4604991})}:{},steelClean:r({color:9408136,rough:.4,metal:.85,rust:.2,scratch:.2,grime:.5,dust:.2,mud:0,grass:0,fade:0,streak:.2,chipMetal:1,bump:.002,env:1}),marble:new a.MeshStandardMaterial({map:m("Marble",H),roughness:.22,metalness:0,envMap:o,envMapIntensity:1}),lens:new a.MeshStandardMaterial({color:15920863,roughness:.12,metalness:.1,envMap:o,envMapIntensity:1.4}),lensDark:new a.MeshStandardMaterial({color:10130308,roughness:.3,metalness:.2,envMap:o,envMapIntensity:1}),reflector:new a.MeshStandardMaterial({color:7998474,roughness:.22,metalness:.1,emissive:1704450,envMap:o,envMapIntensity:1.2}),glass:new a.MeshStandardMaterial({color:987152,roughness:.04,metalness:0,envMap:o,envMapIntensity:1.8,transparent:!0,opacity:.28,depthWrite:!1}),stain:new a.MeshStandardMaterial({map:h,transparent:!0,depthWrite:!1,roughness:.32,metalness:0,envMap:o,envMapIntensity:.9,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),lamp:new a.MeshStandardMaterial({color:9053202,map:h,emissive:16734750,emissiveMap:h,emissiveIntensity:0,roughness:.15,metalness:0,envMap:o,envMapIntensity:1.3}),needle:new a.MeshStandardMaterial({color:15226396,roughness:.45,metalness:0,envMap:o,envMapIntensity:.6}),grille:new a.MeshStandardMaterial({map:m("Grille",I),roughness:.7,metalness:.3,envMap:o,envMapIntensity:.6}),rag:new a.MeshStandardMaterial({map:m("Rag",j),roughness:.95,metalness:0,side:a.DoubleSide,envMap:o,envMapIntensity:.4}),bungee:new a.MeshStandardMaterial({map:m("Bungee",V),roughness:.75,metalness:0,envMap:o,envMapIntensity:.5}),clump:new a.MeshStandardMaterial({vertexColors:!0,roughness:.95,metalness:0,envMap:o,envMapIntensity:.3}),blur:new a.MeshBasicMaterial({map:m("BladeBlur",U),transparent:!0,depthWrite:!1,opacity:0,side:a.DoubleSide,forceSinglePass:!0}),puff:new a.MeshBasicMaterial({map:m("Puff",Y),transparent:!0,depthWrite:!1,color:9079432,opacity:.5}),sticker:e=>new a.MeshStandardMaterial({map:m("sticker:"+e,()=>E(e)),alphaTest:.35,roughness:.55,metalness:0,side:a.DoubleSide,envMap:o,envMapIntensity:.6,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})};for(const e of["marble","lens","lensDark","reflector","glass","grille","rag","bungee","clump","stain","lamp","needle"])i.push(t[e]);return Object.assign(t,B(f,n,o)),i.push(t.uni),t.bungee.map.repeat.set(6,1),t.all=i,M&&(t.ztMapped=e=>{if(!e.map&&!e.decal&&!e.vinyl)throw new Error("ztMapped: sin textura");return r(e)}),t.mapped=e=>{if(!e.map&&!e.decal&&!e.vinyl)throw new Error("mapped: sin textura");return r(e)},t.skinKit={env:o,paintBase:p,decalOpts:v,uniList:f,weathered:r,unify:e=>B(e,n,o),track:e=>(g||(e.envMap=null),i.push(e),e)},t.syncEnv=e=>{const l=!e.environment;if(l!==g){g=l;for(const u of i)u.envMap=l?o:null,u.needsUpdate=!0}},t}const W=11;function B(x,M,n){const o=Math.max(1,x.length),i=new Float32Array(W*o*4),g=(s,v,t,e,l,u)=>{const c=(s*W+v)*4;i[c]=t,i[c+1]=e,i[c+2]=l,i[c+3]=u};x.forEach((s,v)=>{const t=s.userData.w;g(v,0,s.color.r,s.color.g,s.color.b,s.roughness),g(v,1,s.metalness,s.envMapIntensity,t.uScale.value,0);const e=(u,c)=>g(v,u,c.x,c.y,c.z,c.w);e(2,t.uW1.value),e(3,t.uW2.value),e(4,t.uW3.value),e(5,t.uW4.value);const l=(u,c)=>g(v,u,c.r,c.g,c.b,0);l(6,t.uRustCol.value),l(7,t.uPrimerCol.value),l(8,t.uFadeCol.value),l(9,t.uMudCol.value),l(10,t.uGrassCol.value)});const f=new a.DataTexture(i,W,o,a.RGBAFormat,a.FloatType);f.minFilter=f.magFilter=a.NearestFilter,f.generateMipmaps=!1,f.needsUpdate=!0;const d=new a.MeshStandardMaterial({color:16777215,roughness:1,metalness:0,envMap:n,envMapIntensity:1});d.name="mower_uni";const r={uGrunge:{value:M},uWP:{value:f}},p=F.replace(/uniform (vec4 uW[1-4];)/g,"$1").replace("uniform vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;","vec3 uRustCol, uPrimerCol, uFadeCol, uMudCol, uGrassCol;").replace("uniform float uScale;",`float uScale;
uniform highp sampler2D uWP;
varying float vMid;`),C=`
{
  int wi = int( vMid + 0.5 );
  vec4 t0 = texelFetch( uWP, ivec2( 0, wi ), 0 ), t1 = texelFetch( uWP, ivec2( 1, wi ), 0 );
  diffuse = t0.rgb; roughness = t0.a; metalness = t1.x; uScale = t1.z;
  #ifdef USE_ENVMAP
  envMapIntensity = t1.y;
  #endif
  uW1 = texelFetch( uWP, ivec2( 2, wi ), 0 ); uW2 = texelFetch( uWP, ivec2( 3, wi ), 0 );
  uW3 = texelFetch( uWP, ivec2( 4, wi ), 0 ); uW4 = texelFetch( uWP, ivec2( 5, wi ), 0 );
  uRustCol = texelFetch( uWP, ivec2( 6, wi ), 0 ).rgb; uPrimerCol = texelFetch( uWP, ivec2( 7, wi ), 0 ).rgb;
  uFadeCol = texelFetch( uWP, ivec2( 8, wi ), 0 ).rgb; uMudCol = texelFetch( uWP, ivec2( 9, wi ), 0 ).rgb;
  uGrassCol = texelFetch( uWP, ivec2( 10, wi ), 0 ).rgb;
}
#include <clipping_planes_fragment>
`;d.onBeforeCompile=s=>{Object.assign(s.uniforms,r),s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
`+D+`attribute float aMid;
varying float vMid;
`).replace("#include <begin_vertex>",`#include <begin_vertex>
vObjPos = transformed; vObjNrm = objectNormal; vWear = wear; vMid = aMid;`),s.fragmentShader=s.fragmentShader.replace("uniform vec3 diffuse;","vec3 diffuse;").replace("uniform float roughness;","float roughness;").replace("uniform float metalness;","float metalness;").replace("#include <envmap_common_pars_fragment>",a.ShaderChunk.envmap_common_pars_fragment.replace("uniform float envMapIntensity;","float envMapIntensity;")).replace("#include <common>",`#include <common>
`+p).replace("#include <clipping_planes_fragment>",C).replace("#include <color_fragment>",S).replace("#include <roughnessmap_fragment>",G).replace("#include <metalnessmap_fragment>",_).replace("#include <normal_fragment_maps>",R)},d.customProgramCacheKey=()=>"cpMowerUni",d.userData.uniMats=x;const w={value:1},h=new a.MeshDepthMaterial({depthPacking:a.RGBADepthPacking});return h.onBeforeCompile=s=>{s.uniforms.uMinCast=w,s.vertexShader=s.vertexShader.replace("#include <common>",`#include <common>
attribute float aCast;
uniform float uMinCast;`).replace("#include <project_vertex>",`#include <project_vertex>
if ( aCast < uMinCast ) gl_Position = vec4( 0.0, 0.0, -2.0, 1.0 );`)},h.customProgramCacheKey=()=>"cpMowerUniDepth",{uni:d,uniDepth:h,setUniCast:s=>{w.value=s?2:1}}}export{q as createMaterials};

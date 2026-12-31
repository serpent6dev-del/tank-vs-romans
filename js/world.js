/* Draws the battle: sky, ground, crowd (GPU instancing), flat sun shadows, particles, tank, and the turret interior. */
(function (root) {
  'use strict';
  const T = root.TVR, THREE = root.THREE, M = T.models, { ST } = T;
  const V3 = (a) => new THREE.Vector3(...a), rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

  const FOG = `float fogOf(float d){float q=uFogD*d;return 1.-exp(-q*q);}`;
  const AIM = `uniform vec4 uAim,uAim2;float aimAt(vec2 p){if(uAim.w<.5)return 0.;vec2 d=p-uAim.xy;if(uAim.w<1.5)return 1.-smoothstep(uAim.z*.94,uAim.z,length(d));float a=dot(d,uAim2.xy),s=abs(dot(d,vec2(uAim2.y,-uAim2.x)));return step(3.,a)*step(a,uAim2.z)*step(s,a*uAim2.w+.8);}`; // the place that the next round will hit
  const END = `\n#include <colorspace_fragment>\n`;

  class World {
    constructor(canvas) {
      const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' }));
      r.setClearColor('#d6a676'); r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
      this.pr = Math.min(root.devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
      this.cam = new THREE.PerspectiveCamera(42, 1, 0.5, 1800); this.scene = new THREE.Scene(); this.shake = 0; this.time = 0;
      const c = () => ({ value: new THREE.Color() }), n = (value) => ({ value });
      this.U = { uSun: n(new THREE.Vector3()), uSunC: c(), uAmb: c(), uFog: c(), uFogD: n(0.003), uS: n(new THREE.Vector2()), uSh: c(), uT: n(0), uNoise: n(this.noise()), uFlash: n(new THREE.Vector4(0, 0, 0, 0)), uNear: n(8), uGore: n(0), uAim: n(new THREE.Vector4(0, 0, 0, 0)), uAim2: n(new THREE.Vector4(0, 1, 0, 0)), uAimK: n(0), uRiver: n(new THREE.Vector4(0, 0, 0, 0)), uPond: n(new THREE.Vector4(0, 0, 0, 0)) };
      this.mats(); this.makeSky(); this.makeGround(); this.makeDecals(); this.makeParticles(); this.makeBlood(); this.makeStreaks(); this.makeWeather();
      this.tank = M.tank({ camo: this.lit({ map: M.camo(), dust: 1, spec: 0.25, gore: 1 }), plain: this.lit({ dust: 0.6, spec: 0.3, gore: 1 }), track: [0, 1].map(() => { const t = M.treads(); const m = this.lit({ map: t, dust: 0.5, gore: 1.5 }); m.tex = t; return m; }) });
      this.scene.add(this.tank.root); this.tank.root.traverse((o) => { if (o.isMesh) (this.tankMeshes = this.tankMeshes || []).push(o); });
      for (const o of this.tankMeshes) { const s = new THREE.Mesh(o.geometry, this.shadowM); s.renderOrder = 2; s.frustumCulled = false; o.add(s); }
      this.makeMarks(); this.makeInterior(); this.dyn = new THREE.Group(); this.scene.add(this.dyn);
      this.o3 = new THREE.Object3D(); this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3();
    }

    noise() { // four tiling value-noise channels
      const n = 256, d = new Uint8Array(n * n * 4), oct = (per, seed) => { const g = new Float32Array(per * per); for (let i = 0; i < g.length; i++) g[i] = Math.random(); return (x, y) => { const u = (x / n) * per, v = (y / n) * per, i = u | 0, j = v | 0, a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), G = (k, l) => g[(k % per) + (l % per) * per]; return (G(i, j) * (1 - p) + G(i + 1, j) * p) * (1 - q) + (G(i, j + 1) * (1 - p) + G(i + 1, j + 1) * p) * q; }; };
      const L = [[4, 8, 16], [8, 16, 32], [16, 32, 64], [64, 128, 256]].map((a) => a.map((p, i) => oct(p, i)));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) L.forEach((o, c) => { d[(y * n + x) * 4 + c] = 255 * Math.min(1, Math.max(0, (o[0](x, y) * 0.55 + o[1](x, y) * 0.3 + o[2](x, y) * 0.15 - 0.5) * 1.5 + 0.5)); });
      const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
    }

    /* ---------- materials ---------- */
    lit({ map = null, dust = 0, spec = 0, inside = false, gore = 0 } = {}) {
      const m = new THREE.ShaderMaterial({
        uniforms: { ...this.U, map: { value: map }, uDust: { value: dust }, uSpec: { value: spec }, uGoreK: { value: gore }, uOff: { value: 0 }, uGround: this.gCol || (this.gCol = { value: new THREE.Color() }), uLamp: this.lamp || (this.lamp = { value: new THREE.Vector3(0, 1, 1) }) },
        defines: { ...(map ? { MAP: 1 } : {}), ...(inside ? { INSIDE: 1 } : {}) }, side: THREE.DoubleSide,
        vertexShader: `attribute vec3 color;varying vec3 vC,vN,vW,vL;varying vec2 vUv;varying float vD;uniform float uOff;
          void main(){mat4 m=modelMatrix;
          #ifdef USE_INSTANCING
          m=modelMatrix*instanceMatrix;
          #endif
          vec4 w=m*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(m)*normal);vC=color;
          #ifdef MAP
          vUv=uv+vec2(0.,uOff);
          #endif
          vec4 q=viewMatrix*w;vD=-q.z;gl_Position=projectionMatrix*q;}`,
        fragmentShader: `uniform vec3 uSun,uSunC,uAmb,uFog,uGround,uLamp;uniform vec4 uFlash;uniform float uFogD,uDust,uSpec,uGore,uGoreK;uniform sampler2D map,uNoise;varying vec3 vC,vN,vW,vL;varying vec2 vUv;varying float vD;${FOG}
          void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC;
          #ifdef MAP
          c*=texture2D(map,vUv).rgb;
          #endif
          vec3 V=normalize(cameraPosition-vW);
          #ifdef INSIDE
          vec3 l=uLamp-vW;float d=length(l);l/=d;float a=max(dot(n,l),0.)*2.1/(1.+d*d*.55)+.2;
          c*=vec3(1.,.95,.84)*a+uFlash.a*vec3(1.,.55,.2)*.8;c+=pow(max(dot(reflect(-l,n),V),0.),24.)*uSpec*.6;gl_FragColor=vec4(c,1.);
          #else
          c=mix(c,uGround*.9,uDust*.62*smoothstep(1.9,.1,vW.y));float gs=0.;if(uGoreK>0.){float g=texture2D(uNoise,vL.zx*.21+vL.y*.33).b*.6+texture2D(uNoise,vL.zy*.55+vL.x*.4).a*.4,m=uGore*uGoreK*(1.15-.42*vW.y);gs=smoothstep(1.-m,1.12-m,g+.12);c=mix(c,vec3(.3,.008,.006),gs*.93);}
          float s=max(dot(n,-uSun),0.);vec3 k=uAmb*(.72+.28*n.y)+uSunC*s;
          float f=uFlash.a/(1.+.02*dot(vW-uFlash.xyz,vW-uFlash.xyz));k+=vec3(1.6,1.,.45)*f;
          c=c*k+uSunC*pow(max(dot(reflect(uSun,n),V),0.),20.)*(uSpec+gs*.5);gl_FragColor=vec4(mix(c,uFog,fogOf(vD)),1.);
          #endif
          ${END}}`
      });
      return m;
    }
    mats() {
      const st = { stencilWrite: true, stencilFunc: THREE.NotEqualStencilFunc, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp };
      const frag = `uniform vec3 uSh;uniform float uFogD;varying float vD;${FOG}void main(){gl_FragColor=vec4(uSh,.62*(1.-fogOf(vD)));${END}}`;
      this.shadowM = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...st, fragmentShader: frag,
        vertexShader: `uniform vec2 uS;varying float vD;void main(){mat4 m=modelMatrix;
          #ifdef USE_INSTANCING
          m=modelMatrix*instanceMatrix;
          #endif
          vec4 w=m*vec4(position,1.);w.xz+=uS*max(w.y,0.);w.y=.05;vec4 q=viewMatrix*w;vD=-q.z;gl_Position=projectionMatrix*q;}` });
      const man = `attribute vec4 iA,iB;attribute vec2 iR;attribute vec3 part;uniform float uHip;
        void rx(inout vec3 p,inout vec3 n,float a,float y,float z){float s=sin(a),c=cos(a);vec2 q=vec2(p.y-y,p.z-z);p.y=y+c*q.x-s*q.y;p.z=z+s*q.x+c*q.y;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
        void pose(inout vec3 p,inout vec3 n){float t=part.x,w=sin(iB.y)*iB.z;
          if(t>.5&&t<1.5)rx(p,n,w*uHip,part.y,part.z);else if(t>1.5&&t<2.5)rx(p,n,-w*uHip,part.y,part.z);
          else if(t>2.5&&t<3.5){if(iB.w>1.5)p=vec3(0.,1.,0.);else if(iR.x>.22){rx(p,n,-1.45*min(iB.w,1.),part.y,part.z);p.y+=.8*iB.w;p.z-=.35*iB.w;}}
          else if(t>3.5){if(iB.w>1.5)p=vec3(0.,1.,0.);else rx(p,n,iR.y+w*.22,part.y,part.z);}
          if(t<.5||t>2.5)p.y+=abs(cos(iB.y))*iB.z*.07;
          float v=iA.y>.4?.9:.18;rx(p,n,iB.x,v,0.);
          float s=sin(iA.w),c=cos(iA.w);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);n.xz=vec2(n.x*c+n.z*s,-n.x*s+n.z*c);p*=.96+.09*iR.x;p+=iA.xyz;}`;
      this.crowdM = (hip, ally) => new THREE.ShaderMaterial({ uniforms: { ...this.U, uHip: { value: hip }, uAlly: { value: ally ? 1 : 0 } }, side: THREE.DoubleSide,
        vertexShader: `attribute vec3 color;varying vec3 vC,vN,vW;varying float vD,vA;${AIM}${man}void main(){vec3 p=position,n=normal;pose(p,n);vN=n;vC=color*(.84+.32*fract(iR.x*7.3))*mix(1.,.62,step(1.3,abs(iB.x)));vC=mix(vC,vec3(.36,.01,.008),step(1.3,abs(iB.x))*.88*step(.38,fract(iR.x*13.+position.y*2.3+position.x*1.7)));vA=aimAt(iA.xz)*step(abs(iB.x),1.3);vW=p;vec4 q=viewMatrix*vec4(p,1.);vD=-q.z;gl_Position=projectionMatrix*q;}`,
        fragmentShader: `uniform vec3 uSun,uSunC,uAmb,uFog;uniform vec4 uFlash;uniform float uFogD,uAlly,uAimK,uT;varying vec3 vC,vN,vW;varying float vD,vA;${FOG}void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float s=max(dot(n,-uSun),0.);vec3 k=uAmb*(.95+.35*n.y)+uSunC*s;k+=vec3(1.6,1.,.45)*uFlash.a/(1.+.02*dot(vW-uFlash.xyz,vW-uFlash.xyz));vec3 o=mix(vC*k,uFog,fogOf(vD));o=mix(o,mix(vec3(1.,.42,.04),vec3(.2,.62,1.),uAlly)*(.75+.5*max(n.y,0.)+.3*s),vA*uAimK*mix(1.,.55,uAlly)*(.4+.1*sin(uT*7.)+.35*pow(1.-abs(dot(n,normalize(cameraPosition-vW))),2.)));gl_FragColor=vec4(o,1.);${END}}` });
      this.crowdS = (hip) => new THREE.ShaderMaterial({ uniforms: { ...this.U, uHip: { value: hip } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...st, fragmentShader: frag,
        vertexShader: `uniform vec2 uS;varying float vD;${man}void main(){vec3 p=position,n=normal;pose(p,n);p.xz+=uS*max(p.y,0.);p.y=iA.y<-20.?-90.:.05;vec4 q=viewMatrix*vec4(p,1.);vD=-q.z;gl_Position=projectionMatrix*q;}` });
    }

    makeSky() {
      this.skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, uSun: this.U.uSun, uSunC: this.U.uSunC, uFog: this.U.uFog, uNoise: this.U.uNoise, uT: this.U.uT };
      const m = new THREE.ShaderMaterial({ uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, depthTest: false,
        vertexShader: `varying vec3 vP;void main(){vP=position;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;}`,
        fragmentShader: `uniform vec3 top,low,uSun,uSunC,uFog;uniform sampler2D uNoise;uniform float uT;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=max(d.y,0.);vec3 c=mix(uFog,low,smoothstep(0.,.1,h));c=mix(c,top,smoothstep(.06,.55,h));
          vec2 p=d.xz/(d.y+.18);float n=texture2D(uNoise,p*.09+uT*.0006).r*.65+texture2D(uNoise,p*.27+uT*.001).g*.35;c=mix(c,mix(low,vec3(1.),.35),smoothstep(.52,.86,n)*smoothstep(.02,.2,h)*.55);
          float s=max(dot(d,-uSun),0.);c+=uSunC*(pow(s,700.)*2.+pow(s,14.)*.22);gl_FragColor=vec4(c,1.);${END}}` });
      const s = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), m); s.renderOrder = -10; s.frustumCulled = false; this.scene.add(s);
      const p = []; for (let L = 0; L < 3; L++) for (let i = 0; i < 160; i++) { const q = (k) => { const a = (k / 160) * 6.28318, R = 430 + L * 140; const f = 0.42 + 0.27 * Math.sin(a * (4 + L) + L * 2.1) + 0.17 * Math.sin(a * (9 + L * 2) + L) + 0.08 * Math.sin(a * 21 + L * 5) + 0.05 * Math.sin(a * 47 + L); return [Math.sin(a) * R, Math.cos(a) * R, f, L]; }, a = q(i), b = q(i + 1); for (const [v, t] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) p.push(v[0], t * (0.25 + v[2]), v[1], v[3]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 4 < 3), 3)); g.setAttribute('lay', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 4 === 3), 1));
      this.farU = { uFog: this.U.uFog, uC: { value: new THREE.Color() }, uH: { value: 60 } };
      const f = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.farU, side: THREE.DoubleSide, vertexShader: `attribute float lay;uniform float uH;varying float vL,vH;void main(){vL=lay;vH=position.y;vec3 p=position;p.y=p.y*uH*(1.+lay*.75)-1.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform vec3 uFog,uC;varying float vL,vH;void main(){gl_FragColor=vec4(mix(uC,uFog,.34+vL*.2+.3*(1.-min(vH*1.6,1.))),1.);${END}}` })); f.frustumCulled = false; this.scene.add(f);
    }
    makeGround() {
      this.gU = { ...this.U, g0: { value: new THREE.Color() }, g1: { value: new THREE.Color() }, g2: { value: new THREE.Color() }, uWet: { value: 0 }, uSky: this.skyU.low };
      const m = new THREE.ShaderMaterial({ uniforms: this.gU, vertexShader: `varying vec3 vW;varying float vD;void main(){vW=position;vec4 q=viewMatrix*vec4(position,1.);vD=-q.z;gl_Position=projectionMatrix*q;}`,
        fragmentShader: `uniform vec3 g0,g1,g2,uSun,uSunC,uAmb,uFog,uSky;uniform vec4 uFlash;uniform float uFogD,uWet,uT,uAimK;uniform vec4 uRiver,uPond;uniform sampler2D uNoise;varying vec3 vW;varying float vD;${AIM}${FOG}
          void main(){vec2 p=vW.xz;vec4 A=texture2D(uNoise,p*.0043),B=texture2D(uNoise,p*.019),C=texture2D(uNoise,p*.09),D=texture2D(uNoise,p*.37);
          float near=1./(1.+vD*.012);vec3 c=mix(g0,g1,smoothstep(.3,.72,A.r*.6+B.g*.4));c=mix(c,g2,smoothstep(.55,.85,B.b*.55+C.g*.45)*.65);
          vec2 e=normalize(uSun.xz);float r=texture2D(uNoise,p*.09+e*.012).b-C.b,r2=texture2D(uNoise,p*.37+e*.03).a-D.a;
          c*=1.+r*1.5*near+r2*.9*near;c*=.9+.2*D.b;c=mix(c,g2*.55,step(.9,D.a)*near*.7);
          vec3 k=uAmb*.92+uSunC*max(-uSun.y,0.);float f=uFlash.a/(1.+.012*dot(vW-uFlash.xyz,vW-uFlash.xyz));k+=vec3(1.6,1.,.45)*f;c*=k;
          float w=uWet*smoothstep(.36,.26,B.g*.6+C.r*.4);c=mix(c,uSky*.5,w*.5);c*=1.-uWet*.12;
          float wt=0.,e2=(B.r-.5)*9.+(C.g-.5)*2.;if(uRiver.z>.5)wt=smoothstep(uRiver.x+e2-1.6,uRiver.x+e2+1.6,p.y)*(1.-smoothstep(uRiver.y+e2-1.6,uRiver.y+e2+1.6,p.y));if(uPond.w>.5)wt=max(wt,1.-smoothstep(uPond.z-1.5,uPond.z+1.5,length(p-uPond.xy)+e2*.6));
          if(wt>0.){vec2 fl=p*vec2(.02,.055);float w1=texture2D(uNoise,fl+vec2(uT*.012,uT*.004)).b,w2=texture2D(uNoise,fl*2.7+vec2(-uT*.02,uT*.013)).g;vec3 V=normalize(cameraPosition-vW),N=normalize(vec3((w1-.5)*.5,1.,(w2-.5)*.5));float fr=pow(1.-max(dot(V,N),0.),3.);vec3 wc=mix(g2*.35+uSky*.12,uSky*(uAmb+uSunC*.35),.25+.7*fr)+uSunC*pow(max(dot(reflect(uSun,N),V),0.),90.)*1.6;c=mix(c*mix(1.,.55,smoothstep(0.,.35,wt)),wc,smoothstep(.35,.7,wt));}
          float am=aimAt(p);if(uAim.w>.5){vec2 q=p-uAim.xy;float ed;if(uAim.w<1.5){float l=length(q),w0=max(.55,vD*.012);ed=smoothstep(w0,0.,abs(l-uAim.z+w0));}else{float a=dot(q,uAim2.xy),s=abs(dot(q,vec2(uAim2.y,-uAim2.x))),w0=max(.22,vD*.004);ed=smoothstep(w0,0.,abs(s-a*uAim2.w-.8))*step(3.,a)*step(a,uAim2.z);}c=mix(c,vec3(1.,.42,.04),clamp(am*(uAim.w<1.5?.3:.14)+ed*.85,0.,1.)*uAimK);}
          gl_FragColor=vec4(mix(c,uFog,fogOf(vD)),1.);${END}}` });
      const g = new THREE.PlaneGeometry(2600, 2600); g.rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -5; this.scene.add(o);
    }
    inst(geo, mat, n, attrs, order) { // instanced quad or box with extra per-instance attributes
      const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); const A = {};
      for (const [k, s] of Object.entries(attrs)) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); }
      g.instanceCount = n; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order || 0; this.scene.add(m); m.A = A; m.n = n; m.at = 0; return m;
    }
    makeDecals() {
      const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2);
      const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false,
        vertexShader: `attribute vec4 dA;attribute vec4 dB;varying vec2 vU;varying vec4 vB;varying float vD;void main(){float s=sin(dA.z),c=cos(dA.z);vec2 p=vec2(position.x*dA.w,position.z*dB.x);vU=vec2(position.x,position.z)*2.;vB=dB;vec3 w=vec3(dA.x+p.x*c+p.y*s,.02,dA.y-p.x*s+p.y*c);vec4 v=viewMatrix*vec4(w,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
        fragmentShader: `uniform vec3 uSh,uFog,uSunC;uniform float uFogD;uniform sampler2D uNoise;varying vec2 vU;varying vec4 vB;varying float vD;${FOG}void main(){float a;vec3 c=uSh;
          if(vB.y<.5){a=.42*smoothstep(1.,.8,abs(vU.x))*(.45+.55*step(.0,sin(vU.y*9.4)));if(vB.y>.1){c=vec3(.3,.008,.006);a*=2.1;}}
          else{float n=texture2D(uNoise,vU*.13+vB.zz).b;float d=length(vU)*(1.+(n-.5)*.9);if(vB.y<1.5){a=.8*smoothstep(1.,.35,d);c=mix(uSh*.7,uSunC*.55,smoothstep(.5,.72,d)*.55);}else{a=.7*smoothstep(1.,.2,d);c=vec3(.03,.025,.02);}}
          gl_FragColor=vec4(c,a*vB.w*(1.-fogOf(vD)));${END}}` });
      this.decals = this.inst(q, m, 1500, { dA: 4, dB: 4 }, 1);
    }
    makeBlood() { // pools that spread on the ground, and a second particle store so that blood never pushes out smoke
      const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2);
      const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false,
        vertexShader: `attribute vec4 dA,dB;uniform float uT;varying vec2 vU;varying vec4 vB;varying float vD;varying vec3 vW;void main(){float s=sin(dA.z),c=cos(dA.z),k=dB.w*(.3+.7*(1.-exp(-(uT-dB.y)*.9)));vec2 p=vec2(position.x*dA.w,position.z*dB.x)*k;vU=vec2(position.x,position.z)*2.;vB=dB;vec3 w=vec3(dA.x+p.x*c+p.y*s,.03,dA.y-p.x*s+p.y*c);vW=w;vec4 v=viewMatrix*vec4(w,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
        fragmentShader: `uniform vec3 uSun,uSunC,uAmb;uniform float uFogD;uniform sampler2D uNoise;varying vec2 vU;varying vec4 vB;varying float vD;varying vec3 vW;${FOG}void main(){float n=texture2D(uNoise,vU*.11+vB.zz).b,n2=texture2D(uNoise,vU*.27+vB.zz*3.).g,l=length(vU),d=l*(1.+(n-.5)*1.7);
          float a=max(smoothstep(.72,.6,d),step(.8,n2)*smoothstep(1.,.75,l));if(a<.02)discard;vec3 c=mix(vec3(.42,.008,.006),vec3(.17,.003,.004),smoothstep(.55,.1,d))*(uAmb+uSunC*max(-uSun.y,0.));
          vec3 V=normalize(cameraPosition-vW);c+=uSunC*pow(max(dot(reflect(uSun,normalize(vec3((n-.5)*.35,1.,(n2-.5)*.35))),V),0.),40.)*.45;gl_FragColor=vec4(c,a*.94*(1.-fogOf(vD)));${END}}` });
      this.pools = this.inst(q, m, 4200, { dA: 4, dB: 4 }, 1.5); this.gorep = this.inst(new THREE.PlaneGeometry(2, 2), this.parts.material, 4200, { pA: 4, pV: 4, pC: 4, pS: 4 }, 6); this.wet = 0;
    }
    pool(x, z, w, l = w, rot = rand(6.283)) { const D = this.pools, i = D.at; D.at = (i + 1) % D.n; D.A.dA.setXYZW(i, x, z, rot, w); D.A.dB.setXYZW(i, l, this.time, Math.random(), 1); D.dirty = true; }
    blood(e) {
      const k = this.sim.tank, t = e.why === 'track', cd = Math.hypot(e.x - this.cam.position.x, e.z - this.cam.position.z), far = cd > 210, q = 1 + Math.min(cd, 260) / 110, n = (t ? 16 : e.why === 'shell' ? 9 : e.why === 'mg' ? 11 : 7) * (e.big > 1 ? 2.2 : 1) * (far ? 0.4 : 1), y = (e.y || 0) + (t ? 0.5 : 1.15), G = { pool: 1 };
      for (let i = 0; i < n; i++) { const s = t ? 6.5 : 3.6; this.puff(e.x + rand(-0.3, 0.3), y + rand(-0.3, 0.4), e.z + rand(-0.3, 0.3), (e.vx || 0) * rand(0.2, 1.1) + rand(-s, s), rand(1, t ? 8 : 6), (e.vz || 0) * rand(0.2, 1.1) + rand(-s, s), rand(0.55, 1.15), rand(0.1, 0.26) * q, 0.07 * q, i % 3 ? '#a30a07' : '#6d0504', { g: 15, drag: 0.5, ...G }); }
      for (let i = 0; i < (t ? 4 : 2) * (e.big > 1 ? 2 : 1); i++) this.puff(e.x, y, e.z, (e.vx || 0) * 0.35 + rand(-1.4, 1.4), rand(0.4, 2.2), (e.vz || 0) * 0.35 + rand(-1.4, 1.4), rand(0.4, 0.85), 0.35 * q, rand(0.9, 1.7) * q, '#8f0806', { drag: 2.5, ...G });
      if (e.wound) return; const b = e.big > 1 ? 1.9 : 1;
      if (t) { const f = Math.sign(k.v) || 1; this.pool(e.x + Math.sin(k.h) * f * 1.2, e.z + Math.cos(k.h) * f * 1.2, rand(1.7, 2.8) * b, rand(4, 7.5) * b, k.h); this.wet = Math.min(60, Math.max(0, this.wet) + 12); this.U.uGore.value = Math.min(1, this.U.uGore.value + 0.022); }
      else if (!e.fly) this.pool(e.x + rand(-0.4, 0.4), e.z + rand(-0.4, 0.4), rand(2.2, 4) * b);
      if (e.why === 'mg') this.pool(e.x + (e.vx || 0) * 0.28, e.z + (e.vz || 0) * 0.28, 1.2, 3.4, Math.atan2(e.vx || 0, e.vz || 0));
    }
    decal(x, z, rot, w, l, type, a = 1) { const D = this.decals, i = D.at; D.at = (i + 1) % D.n; D.A.dA.setXYZW(i, x, z, rot, w); D.A.dB.setXYZW(i, l, type, Math.random(), a); D.A.dA.needsUpdate = D.A.dB.needsUpdate = true; }
    makeParticles() {
      const q = new THREE.PlaneGeometry(2, 2);
      const m = new THREE.ShaderMaterial({ uniforms: this.U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
        vertexShader: `attribute vec4 pA,pV,pC,pS;uniform float uT;varying vec2 vU;varying vec4 vC;varying float vK,vD,vR;void main(){float t=uT-pA.w,k=t/pV.w;if(k<0.||k>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
          float e=pS.w>0.?(1.-exp(-pS.w*t))/pS.w:t;vec3 p=pA.xyz+pV.xyz*e;p.y-=.5*pS.z*t*t;if(pS.z>0.)p.y=max(p.y,.05);float s=mix(pS.x,pS.y,1.-(1.-k)*(1.-k));float h=fract(pA.w*13.7+pA.x*3.1)*6.28,a=h+t*(fract(h)-.5)*.8;vR=h;
          vec2 c=position.xy;vU=c;c=vec2(c.x*cos(a)-c.y*sin(a),c.x*sin(a)+c.y*cos(a))*s;vec4 v=viewMatrix*vec4(p,1.);v.xy+=c;vK=k;vD=-v.z;vC=pC;gl_Position=projectionMatrix*v;}`,
        fragmentShader: `uniform vec3 uSunC,uAmb,uFog;uniform float uFogD,uNear;uniform sampler2D uNoise;varying vec2 vU;varying vec4 vC;varying float vK,vD,vR;${FOG}void main(){float d=length(vU);if(d>1.)discard;float n=texture2D(uNoise,vU*.16+vR).b*.6+texture2D(uNoise,vU*.33-vR).b*.4;
          float a=smoothstep(1.,.15,d+(n-.5)*1.1)*(1.-vK)*smoothstep(0.,.06,vK+.02);float f=fogOf(vD);vec3 c;float w;
          if(vC.a>.5){a*=mix(.02,1.,smoothstep(uNear*.12,uNear*.8,vD));c=vC.rgb*a*(1.-f*.5)*mix(vec3(1.),vec3(1.,.45,.2),vK);w=a*.25;}else{a*=.75*smoothstep(uNear*.12,uNear,vD);c=mix(vC.rgb*(uAmb*.9+uSunC*(.45+.5*n)),uFog,f)*a;w=a;}
          gl_FragColor=vec4(c,1.);${END}
          if(vC.a<=.5&&a>0.)gl_FragColor.rgb=vec3(0.);gl_FragColor.a=w;
          if(vC.a<=.5){vec3 q=mix(vC.rgb*(uAmb*.9+uSunC*(.45+.5*n)),uFog,f);gl_FragColor.rgb=pow(max(q,0.),vec3(1./2.2))*a;}}` });
      this.parts = this.inst(q, m, 3200, { pA: 4, pV: 4, pC: 4, pS: 4 }, 6);
      for (let i = 0; i < 3200; i++) { this.parts.A.pA.setW(i, -99); this.parts.A.pV.setW(i, 1); }
    }
    puff(x, y, z, vx, vy, vz, life, s0, s1, col, o = {}) {
      const P = o.pool ? this.gorep : this.parts, i = P.at, A = P.A, c = Array.isArray(col) ? col : M.rgb(col); P.at = (i + 1) % P.n;
      A.pA.setXYZW(i, x, y, z, this.time + (o.wait || 0)); A.pV.setXYZW(i, vx, vy, vz, life); A.pC.setXYZW(i, c[0], c[1], c[2], o.fire ? 1 : 0); A.pS.setXYZW(i, s0, s1, o.g || 0, o.drag === undefined ? 1.6 : o.drag); P.dirty = true;
    }
    makeStreaks() { // tracers, javelins, bolts
      const g = new THREE.BoxGeometry(1, 1, 1), I = (mat, n) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.count = 0; this.scene.add(m); return m; };
      this.tr = I(new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.7, 0.5), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), 120); this.tr.list = [];
      this.jav = I(new THREE.MeshBasicMaterial({ color: '#4a3220' }), 460);
    }
    makeWeather() {
      const n = 1100, p = [], e = []; for (let i = 0; i < n; i++) { const a = [rand(80), rand(40), rand(80)]; for (const k of [0, 1]) { p.push(...a); e.push(k); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('end', new THREE.Float32BufferAttribute(e, 1));
      this.wU = { uT: this.U.uT, uV: { value: new THREE.Vector3() }, uL: { value: 0.03 }, uC: { value: new THREE.Vector4() } };
      this.wx = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: this.wU, transparent: true, depthWrite: false, vertexShader: `attribute float end;uniform float uT,uL;uniform vec3 uV;varying float vA;void main(){vec3 b=vec3(80.,40.,80.);vec3 p=mod(position+uV*uT-cameraPosition,b)-b*.5;vA=1.-smoothstep(20.,40.,length(p));p+=cameraPosition+uV*uL*end+vec3(0.,.04*end,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `uniform vec4 uC;varying float vA;void main(){gl_FragColor=vec4(uC.rgb,uC.a*vA);${END}}` })); this.wx.frustumCulled = false; this.wx.renderOrder = 7; this.scene.add(this.wx);
    }
    makeMarks() {
      const ring = (r, w, seg = 64) => { const g = new THREE.RingGeometry(r - w, r, seg); g.rotateX(-Math.PI / 2); return g; }, mat = (c, o = 0.9) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
      const add = (g, m) => { const o = new THREE.Mesh(g, m); o.renderOrder = 8; o.visible = false; o.frustumCulled = false; this.scene.add(o); return o; };
      this.mark = add(ring(5, 0.5), mat('#ffffff')); this.aimR = add(ring(1, 0.06), mat('#ffffff', 0.8)); this.dest = add(ring(3.2, 0.35, 6), mat('#ffd27a'));
      const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(98 * 3), 3)); fg.setAttribute('kind', new THREE.BufferAttribute(new Float32Array(98), 1));
      this.flags = new THREE.Points(fg, new THREE.ShaderMaterial({ uniforms: { uPx: { value: 1 } }, transparent: true, depthTest: false, depthWrite: false, vertexShader: `attribute float kind;uniform float uPx;varying float vK;void main(){vK=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=(kind>1.5?30.:17.)*uPx;}`, // unit signs for the commander
        fragmentShader: `varying float vK;void main(){vec2 p=gl_PointCoord*2.-1.;float d=vK>.5?max(abs(p.x),abs(p.y))*1.35:abs(p.x)+abs(p.y);if(d>1.)discard;if(vK>1.5){float a=atan(p.y,p.x),r=length(p),st=.52+.3*cos(a*5.+1.5708);if(r>st+.12)discard;gl_FragColor=vec4(r>st?vec3(.05,.12,.25):vec3(1.,.82,.3),1.);return;}vec3 c=vK>.5?vec3(.16,.5,.86):vec3(.82,.1,.06);gl_FragColor=vec4(d>.72?vec3(1.):c,.95);${END}}` })); this.flags.frustumCulled = false; this.flags.renderOrder = 10; this.scene.add(this.flags);
      // curtain of light around the place of impact, an arrow above it, and the light of the eagle
      const glow = (o) => new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(o.c) }, uK: { value: 1 }, uT: this.U.uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, vertexShader: `varying float vH;varying vec2 vP;void main(){vH=position.y;vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform vec3 uC;uniform float uK,uT;varying float vH;varying vec2 vP;void main(){float a=pow(1.-vH,${o.p})*(.8+.2*sin(vP.x*${o.w}+uT*${o.v}));gl_FragColor=vec4(uC,a*uK);${END}}` });
      const tube = (r0, r1, n) => { const g = new THREE.CylinderGeometry(r1, r0, 1, n, 1, true); g.translate(0, 0.5, 0); return g; };
      this.curtain = add(tube(1, 1, 48), glow({ c: '#ff7a14', p: '1.6', w: '125.', v: '5.' })); this.beam = add(tube(1, 0.45, 16), glow({ c: '#58c6ff', p: '1.1', w: '25.', v: '3.', add: 1 })); this.beam2 = add(tube(0.35, 0.1, 10), glow({ c: '#e8fbff', p: '1.', w: '6.', v: '4.', add: 1 }));
      const ar = new THREE.ConeGeometry(0.62, 1.1, 4); ar.rotateX(Math.PI); ar.translate(0, 0.55, 0); this.arrow = add(ar, mat('#ff8a1e', 1)); const ar2 = new THREE.Mesh(ar, mat('#2a1206', 0.9)); ar2.scale.set(1.32, 1.28, 1.32); ar2.position.y = -0.12; ar2.renderOrder = 7.5; this.arrow.add(ar2);
      this.warn = Array.from({ length: 10 }, () => add(ring(1, 0.05, 48), mat('#ff4a2a', 0.95)));
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uT: this.U.uT, uNoise: this.U.uNoise }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `varying vec3 vN,vV,vP;void main(){vP=position;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`, fragmentShader: `uniform float uK,uT;uniform sampler2D uNoise;varying vec3 vN,vV,vP;void main(){float r=1.-abs(dot(vN,vV));float n=texture2D(uNoise,vP.xy*.5+uT*.7).b,b=smoothstep(.06,.0,abs(n-.5));gl_FragColor=vec4((vec3(.35,.7,1.)*pow(r,2.2)*1.3+vec3(.8,.95,1.)*b)*uK,1.);${END}}` })); s.visible = false; s.renderOrder = 9; this.scene.add(s); this.bubble = s;
    }
    makeInterior() {
      this.inScene = new THREE.Scene(); this.inCam = new THREE.PerspectiveCamera(62, 1, 0.05, 20);
      this.vis = new THREE.WebGLRenderTarget(512, 128, { stencilBuffer: true }); this.visCam = new THREE.PerspectiveCamera(16, 4, 0.5, 1800);
      const I = (this.inside = M.interior({ plain: this.lit({ inside: true, spec: 0.5 }) }, this.lit({ inside: true, spec: 0.7 }))); this.inScene.add(I.scene);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.42), new THREE.ShaderMaterial({ uniforms: { map: { value: this.vis.texture } }, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform sampler2D map;varying vec2 vUv;void main(){vec2 e=smoothstep(vec2(0.),vec2(.03,.1),vUv)*smoothstep(vec2(0.),vec2(.03,.1),1.-vUv);gl_FragColor=vec4(texture2D(map,vUv).rgb*e.x*e.y*1.05,1.);${END}}` })); w.position.set(-0.25, 0.78, -1.72); this.inScene.add(w);
      const fr = new THREE.Mesh(new M.Geo().box(2.2, 0.62, 0.05, -0.25, 0.78, -1.77, '#23261f').build(), this.lit({ inside: true })); this.inScene.add(fr);
    }

    /* ---------- a new battle ---------- */
    load(def, sim) {
      this.def = def; this.sim = sim; this.arrive = 0; this.bubble.visible = false; const L = def.look, U = this.U, col = (u, h) => u.value.set(h);
      const s = V3(L.sun).normalize(); U.uSun.value.copy(s); U.uS.value.set(s.x / -s.y, s.z / -s.y); col(U.uSunC, L.sunC); U.uSunC.value.multiplyScalar(1.12); col(U.uAmb, L.amb); U.uAmb.value.multiplyScalar(1.25); col(U.uFog, L.fog); U.uFogD.value = L.fogD; col(U.uSh, L.shadow);
      col(this.skyU.top, L.sky[0]); col(this.skyU.low, L.sky[1]); col(this.gU.g0, L.ground[0]); col(this.gU.g1, L.ground[1]); col(this.gU.g2, L.ground[2]); col(this.gCol, L.ground[1]); this.gU.uWet.value = L.weather === 'rain' ? 1 : 0; col(this.farU.uC, L.farC); this.farU.uH.value = { dunes: 30, mountains: 104, hills: 58, highlands: 86 }[L.far]; U.uRiver.value.set(def.river ? def.river.z0 : 0, def.river ? def.river.z1 : 0, def.river ? 1 : 0, 0); U.uPond.value.set(...(L.pond || [0, 0, 0, 0])); this.volcano(L.volcano); U.uAim.value.w = 0;
      const W = this.wU, w = L.weather; this.wx.visible = w !== 'none'; W.uV.value.set(...(w === 'rain' ? [-4, -34, 3] : w === 'embers' ? [2, 1.4, -1.5] : w === 'snow' ? [3, -4.5, 2] : w === 'leaves' ? [4, -2, 2] : w === 'ash' ? [2.4, -1.5, -1] : w === 'sand' ? [15, -0.6, 5] : [5, -0.3, 2])); W.uL.value = w === 'rain' ? 0.028 : w === 'leaves' ? 0.05 : w === 'snow' ? 0.02 : w === 'ash' ? 0.04 : w === 'sand' ? 0.03 : 0.014; W.uC.value.set(...(w === 'rain' ? [0.55, 0.62, 0.66, 0.5] : w === 'embers' ? [2, 0.7, 0.2, 0.8] : w === 'mist' ? [0.8, 0.85, 0.8, 0.16] : w === 'snow' ? [1, 1, 1, 0.95] : w === 'leaves' ? [0.95, 0.42, 0.08, 0.95] : w === 'ash' ? [1.3, 0.5, 0.2, 0.75] : w === 'sand' ? [1, 0.78, 0.5, 0.55] : [0.95, 0.75, 0.5, 0.35]));
      this.dyn.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); this.dyn.clear(); this.crowd(); this.scenery();
      this.decals.A.dB.array.fill(0); this.decals.A.dB.needsUpdate = true; this.parts.A.pA.array.fill(-99); this.parts.dirty = true; this.gorep.A.pA.array.fill(-99); this.gorep.dirty = true; this.pools.A.dB.array.fill(0); this.pools.dirty = true; U.uGore.value = 0; this.wet = 0; this.tr.list.length = 0; this.jav.count = 0; this.lastDist = [0, 0]; this.shake = 0; U.uFlash.value.w = 0;
      this.dustC = L.dust;
    }
    volcano(on) { // Vesuvius behind the Roman camp: cone, lava, and a cloud of smoke
      if (!on) { if (this.volc) this.volc.visible = false; return; }
      if (!this.volc) {
        const g = new THREE.CylinderGeometry(30, 270, 200, 90, 24, true), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i) + 100, t = y / 200, q = Math.atan2(a.getZ(i), a.getX(i)), k = Math.pow(1 - t, 0.55) * 0.55 + (1 - t) * 0.45, r = (30 + 240 * k * k * (1.1 - 0.1 * t)) * (1 + 0.05 * Math.sin(q * 9 + t * 3) * (1 - t) + 0.03 * Math.sin(q * 23)); a.setXYZ(i, Math.cos(q) * r, y + (t > 0.99 ? 6 * Math.sin(q * 5) : 0), Math.sin(q) * r); } g.computeVertexNormals();
        const v = (this.volc = new THREE.Group()); v.position.set(95, -4, -620); this.scene.add(v);
        const cone = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...this.U, uC: this.farU.uC }, side: THREE.DoubleSide, vertexShader: `varying vec3 vP,vN;void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform vec3 uC,uFog,uSun,uSunC;uniform float uT;uniform sampler2D uNoise;varying vec3 vP,vN;void main(){float h=vP.y/200.,q=atan(vP.z,vP.x);float s=max(dot(normalize(vN),-uSun),0.);vec3 c=uC*(.45+.75*s)*(.8+.4*texture2D(uNoise,vec2(q*1.2,h*1.4)).b);c=mix(c,uFog,smoothstep(.75,.0,h)*.85);
          float w=(texture2D(uNoise,vec2(h*.9,q*.2)).g-.5)*.5,l=0.;for(int i=0;i<5;i++){float f=float(i),a=1.15+f*.32+w*(1.2-h);l+=smoothstep(.02+.012*(1.-h),.0,abs(q-a))*smoothstep(.28+f*.05,.95,h);}l*=.65+.35*texture2D(uNoise,vec2(q*3.,h*2.+uT*.02)).b;
          c+=vec3(3.2,.75,.12)*l+vec3(1.4,.36,.07)*pow(h,9.);gl_FragColor=vec4(c,1.);${END}}` }));
        const sm = new THREE.Mesh(new THREE.PlaneGeometry(760, 460), new THREE.ShaderMaterial({ uniforms: { ...this.U }, transparent: true, depthWrite: false, vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `uniform vec3 uSunC;uniform float uT;uniform sampler2D uNoise;varying vec2 vU;void main(){vec2 p=vec2(vU.x-.5,vU.y);float bend=p.y*p.y*.22;p.x+=bend;float w=.035+p.y*.3+p.y*p.y*.18;vec2 q=vec2(p.x*1.6,p.y*1.2-uT*.012);float n=texture2D(uNoise,q*.55).b*.6+texture2D(uNoise,q*1.7+.3).g*.4;float d=abs(p.x)/w+(n-.5)*1.1;float a=smoothstep(1.,.55,d)*smoothstep(1.,.7,vU.y)*smoothstep(0.,.02,vU.y);vec3 c=mix(vec3(.05,.035,.04),vec3(.3,.17,.15),smoothstep(.35,.8,n));c+=vec3(1.9,.5,.08)*exp(-p.y*9.)*smoothstep(.75,.2,d)+vec3(.55,.16,.05)*smoothstep(.55,.9,n)*exp(-p.y*3.);gl_FragColor=vec4(c,a*.96);${END}}` })); sm.position.set(0, 415, -20); sm.renderOrder = -8; cone.renderOrder = -7; sm.frustumCulled = cone.frustumCulled = false; v.add(sm, cone);
      }
      this.volc.visible = true;
    }
    /* The crowd: each frame the men in the picture are sorted into near (full shape), far (simple shape) and shadows. */
    crowd() {
      const S = this.sim, G = this.def.gear, A = this.def.allyGear, n = S.n, W = 10; this.sets = [];
      const R = (this.rot = new Float32Array(n * 2)); for (let i = 0; i < n; i++) { const u = S.units[S.un[i]], w = S.kd[i] === 4 ? A.weapon : 'pilum'; R[i * 2] = S.r[i]; R[i * 2 + 1] = S.kd[i] === 4 ? (w === 'sarissa' ? (S.sz[i] > u.hd - 6 ? 1.42 : 0.35 + S.r[i] * 0.2) : w === 'spear' ? 0.5 : 0.7) : S.kd[i] === 3 ? 0 : 0.12; }
      const bare = !!A.bare, two = this.def.part === 2;
      const set = (a, b, make, hip, side) => {
        const full = make(0), low = make(1), q = { a, b };
        const mesh = (src, mat, order) => { const f = new Float32Array((b - a) * W), ib = new THREE.InstancedInterleavedBuffer(f, W, 1), g = new THREE.InstancedBufferGeometry(); ib.setUsage(THREE.DynamicDrawUsage); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4)); g.setAttribute('iR', new THREE.InterleavedBufferAttribute(ib, 2, 8)); g.instanceCount = 0; const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; this.dyn.add(m); return { f, ib, g, m, n: 0 }; };
        q.l = [mesh(full, this.crowdM(hip, side), 0), mesh(low, this.crowdM(hip, side), 0), mesh(low, this.crowdS(hip), 2)]; this.sets.push(q); return q;
      };
      T.KINDS.forEach((k, id) => {
        const [a, b] = S.groups[id]; if (b <= a) return; const side = S.sd[a], g = side ? A : G;
        const make = (low) => (two ? (k === 'leg' ? M.soldier(G, { low }) : k === 'std' ? M.soldier(G, { low, std: 1 }) : k === 'naf' ? M.soldier(G, { low, pot: 1 }) : k === 'ally' ? M.soldier(A, { low }) : M.horseman(g, low, k)) : k === 'leg' ? M.man(G, { low, crest: '#d2281e' }) : k === 'std' ? M.man(G, { low, std: 1, crest: '#b3201c' }) : k === 'ally' ? M.man(A, { low, bare }) : k === 'ele' ? M.elephant(g, low) : M.rider(g, low, side));
        set(a, b, make, k === 'ele' || k === 'cam' ? 0.45 : T.MOUNT[id] ? 0.75 : 0.62, side).skip = k === 'hero' ? S.hero.i : k === 'acav' ? S.twins : -1;
      });
      if (S.hero) set(S.hero.i, S.hero.i + 1, M.blackRider, 0.75, 0).skip = -1; if (S.twins >= 0) set(S.twins, S.twins + 1, M.twoRiders, 0.75, 1).skip = -1; // two shapes for one person only
    }
    place(inside) { // inside = the loader's place: his small window looks along the gun, so nothing is left out
      const S = this.sim, c = this.cam, v = c.matrixWorldInverse.elements, p = c.projectionMatrix.elements, zoom = Math.tan((c.fov * Math.PI) / 360) / 0.384, near = (this.near || 95) / zoom, dark = 210 / zoom, { x, y, z, h, tilt, ph, amp, pose } = S, R = this.rot, px = p[0], py = p[5], ox = p[8], oy = p[9], mx = 7 * px, my = 7 * py;
      for (const q of this.sets) {
        const [A, B, C] = q.l; let a = 0, b = 0, d = 0;
        for (let i = q.a; i < q.b; i++) {
          const Y = y[i]; if (Y < -20 || i === q.skip) continue; const X = x[i], Z = z[i], w = -(v[2] * X + v[6] * Y + v[10] * Z + v[14]); let far = false;
          if (!inside) { if (w < -7) continue; const cx = px * (v[0] * X + v[4] * Y + v[8] * Z + v[12]) - ox * w; if (cx > w + mx || cx < -w - mx) continue; const cy = py * (v[1] * X + v[5] * Y + v[9] * Z + v[13]) - oy * w; if (cy > w + my || cy < -w - my) continue; far = w > near; }
          const r0 = R[i * 2], r1 = R[i * 2 + 1], put = (f, o) => { f[o] = X; f[o + 1] = Y; f[o + 2] = Z; f[o + 3] = h[i]; f[o + 4] = tilt[i]; f[o + 5] = ph[i]; f[o + 6] = amp[i]; f[o + 7] = pose[i]; f[o + 8] = r0; f[o + 9] = r1; };
          if (far) put(B.f, 10 * b++); else put(A.f, 10 * a++); if (w < dark) put(C.f, 10 * d++);
        }
        for (const [k, n] of [[A, a], [B, b], [C, d]]) { k.g.instanceCount = n; k.m.visible = n > 0; if (n) { k.ib.clearUpdateRanges(); k.ib.addUpdateRange(0, n * 10); k.ib.needsUpdate = true; } }
      }
    }
    scenery() {
      const S = this.sim, plain = this.lit(), add = (geo, n) => { const m = new THREE.InstancedMesh(geo, plain, n), s = new THREE.InstancedMesh(geo, this.shadowM, n); s.instanceMatrix = m.instanceMatrix; m.frustumCulled = s.frustumCulled = false; s.renderOrder = 2; this.dyn.add(m, s); return m; };
      this.pm = {}; const by = {}; for (const p of S.props) (by[p.k] = by[p.k] || []).push(p);
      for (const k in by) { const m = (this.pm[k] = { m: add(M.PROPS[k]().build(), by[k].length), l: by[k] }); by[k].forEach((p, i) => { p.i = i; this.prop(m.m, p); }); }
      const wt = S.walls.filter((w) => w.tower), ww = S.walls.filter((w) => !w.tower); this.wall = null;
      if (S.walls.length) { const st = this.def.wall.stone, a = add(st ? M.stoneWall() : M.palisade(), ww.length + wt.length), b = add(st ? M.stoneTower() : M.tower(), wt.length); this.wall = { a, b, c: st ? add(M.rubble(), S.walls.length) : null }; S.walls.forEach((w, i) => { w.i = i; w.j = wt.indexOf(w); this.wallSet(w); }); }
      this.boxes = []; const G = { onager: M.onager(), scorp: M.scorpion() }; if (S.arts.some((a) => a.k === 'treb')) G.treb = M.trebuchet(); if (this.def.part) this.crateGeo = M.crate(); this.plain = plain;
      this.arts = S.arts.map((a) => { const [base, arm, y] = G[a.k], g = new THREE.Group(), p = new THREE.Group(); for (const [geo, to] of [[base, g], [arm, p]]) { const m = new THREE.Mesh(geo, plain), s = new THREE.Mesh(geo, this.shadowM); m.frustumCulled = s.frustumCulled = false; s.renderOrder = 2; to.add(m, s); } p.position.set(0, y, a.k === 'scorp' ? 0.75 : 0); g.add(p); g.position.set(a.x, a.y, a.z); this.dyn.add(g); return { g, p, a }; });
    }
    prop(m, p) {
      const o = this.o3 || (this.o3 = new THREE.Object3D()), low = p.k === 'tent' || p.k === 'wagon' || p.k === 'scrub' || p.k === 'reed' || p.k === 'tent2' || !!p.b, f = p.fall; o.position.set(p.x, 0, p.z); o.scale.set(p.s, p.s * (low ? 1 - f * 0.82 : 1), p.s);
      if (low || !f) o.quaternion.setFromAxisAngle(this.v3 || (this.v3 = new THREE.Vector3(0, 1, 0)), p.r); else { const ax = new THREE.Vector3(Math.cos(p.dir), 0, -Math.sin(p.dir)); o.quaternion.setFromAxisAngle(ax, f * 1.5).multiply(new THREE.Quaternion().setFromAxisAngle(this.v3, p.r)); }
      o.updateMatrix(); m.setMatrixAt(p.i, o.matrix); m.instanceMatrix.needsUpdate = true;
    }
    wallSet(w) { const o = this.o3 || (this.o3 = new THREE.Object3D()); o.quaternion.identity(); o.position.set(w.x, w.alive ? 0 : -0.2, w.z); o.scale.set(1, w.alive ? 1 : 0.1, w.alive ? 1 : 1.5); o.updateMatrix(); this.wall.a.setMatrixAt(w.i, o.matrix); this.wall.a.instanceMatrix.needsUpdate = true; if (w.tower) { o.position.y = w.alive ? 0 : -30; o.scale.set(1, 1, 1); o.updateMatrix(); this.wall.b.setMatrixAt(w.j, o.matrix); this.wall.b.instanceMatrix.needsUpdate = true; } if (this.wall.c) { if (!w.alive) { o.position.y = -40; o.updateMatrix(); this.wall.a.setMatrixAt(w.i, o.matrix); } o.position.set(w.x, w.alive ? -30 : 0, w.z); o.scale.set(1, 1, 1); o.updateMatrix(); this.wall.c.setMatrixAt(w.i, o.matrix); this.wall.c.instanceMatrix.needsUpdate = true; } }

    /* ---------- effects ---------- */
    fire(x, y, z, n, s, v = 6) { for (let i = 0; i < n; i++) this.puff(x + rand(-s, s) * 0.3, y + rand(s) * 0.4, z + rand(-s, s) * 0.3, rand(-v, v), rand(v), rand(-v, v), rand(0.25, 0.6), s * 0.4, s * rand(0.8, 1.4), [2.4, 1.25, 0.42], { fire: 1, drag: 3 }); }
    dust(x, y, z, n, s, v, o = {}) { for (let i = 0; i < n; i++) { const a = rand(6.283), q = rand(0.3, 1) * v; this.puff(x + Math.sin(a) * s * 0.3, y, z + Math.cos(a) * s * 0.3, Math.sin(a) * q, rand(o.up || v * 0.8), Math.cos(a) * q, rand(o.t || 1.6, (o.t || 1.6) * 2), s * 0.35, s * rand(1, 1.8), o.col || this.dustC, { drag: 2 }); } }
    handle(e) {
      const U = this.U, k = this.sim.tank;
      if (e.k === 'gun') { const x = e.x + e.s * 0.6, z = e.z + e.c * 0.6; U.uFlash.value.set(x, 2.4, z, 0.6); for (let i = 0; i < 16; i++) { const v = rand(8, 46); this.puff(x, 2.1, z, e.s * v + rand(-4, 4), rand(-1, 3), e.c * v + rand(-4, 4), rand(0.12, 0.34), 0.7, rand(1.6, 3), [3, 1.7, 0.6], { fire: 1, drag: 5 }); } for (let i = 0; i < 26; i++) { const v = rand(4, 30); this.puff(x, 2.1, z, e.s * v + rand(-5, 5), rand(0, 3), e.c * v + rand(-5, 5), rand(0.9, 2.4), 0.8, rand(2.5, 4.6), '#cfc6b8', { drag: 3 }); } this.dust(x, 0.3, z, 16, 3.4, 12, { up: 2.5 }); this.shake = Math.max(this.shake, 1);
        if (e.type === 'he') this.streak(x, 2.1, z, e.s, -0.004, e.c, Math.max(20, k.ar), 460, 14, 0.16); else for (let i = 0; i < 46; i++) { const a = rand(-0.085, 0.085), s = Math.sin(k.ty + a), c = Math.cos(k.ty + a); this.streak(x, 2, z, s, -0.014, c, rand(60, 300), 420, 4, 0.06); if (i % 2 || i < 20) { const d = rand(12, 290); this.puff(k.x + s * d, 0.3, k.z + c * d, 0, rand(1, 3), 0, rand(0.5, 1.1), 0.4, 1.4, this.dustC, { wait: d / 420 }); } } }
      else if (e.k === 'blood') this.blood(e); else if (e.k === 'fall') { this.pool(e.x, e.z, rand(2.2, 4)); for (let i = 0; i < 7; i++) this.puff(e.x, 0.3, e.z, rand(-3, 3), rand(1, 4), rand(-3, 3), 0.5, 0.16, 0.08, '#8f0806', { g: 15, pool: 1 }); }
      else if (e.k === 'boom') { U.uFlash.value.set(e.x, 3, e.z, 2.2); this.fire(e.x, 1.6, e.z, 22, 4.6, 15); this.dust(e.x, 0.6, e.z, 34, 5.5, 15, { up: 17, t: 1.5 }); this.dust(e.x, 1, e.z, 12, 5, 4, { up: 12, t: 2.2, col: '#4a4038' }); for (let i = 0; i < 36; i++) this.puff(e.x, 0.5, e.z, rand(-16, 16), rand(6, 24), rand(-16, 16), rand(0.8, 1.9), 0.22, 0.12, i % 3 ? '#5a4634' : '#2a211a', { g: 26, drag: 0.4 }); this.decal(e.x, e.z, rand(6), 9, 9, 1); const d = Math.hypot(e.x - k.x, e.z - k.z); this.shake = Math.max(this.shake, 0.9 / (1 + d * 0.014)); }
      else if (e.k === 'mg') { if (e.n % 2 === 0) this.streak(k.x + e.s * 3, 2.1, k.z + e.c * 3, e.s, -2 / Math.max(e.d, 6), e.c, e.d, 520, 5, 0.06); if (e.n % 3 === 0) this.puff(k.x + e.s * 3.6 + e.c * 0.3, 2.1, k.z + e.c * 3.6 - e.s * 0.3, e.s * 6, 0, e.c * 6, 0.07, 0.3, 0.55, [3, 1.8, 0.6], { fire: 1 }); if (e.n % 2) this.puff(k.x + e.s * e.d, 0.4, k.z + e.c * e.d, rand(-1, 1), rand(1, 3.4), rand(-1, 1), rand(0.5, 1), 0.25, rand(0.7, 1.3), this.dustC, { wait: e.d / 520 }); }
      else if (e.k === 'pot') { U.uFlash.value.set(e.x, 2, e.z, 1.4); const d = Math.hypot(e.x - k.x, e.z - k.z), on = d < 9; this.fire(e.x, 0.6, e.z, on ? 18 : 26, 2.6, 7); this.dust(e.x, 0.6, e.z, on ? 5 : 13, on ? 2 : 3, 5, { col: '#4a4139', up: 7, t: on ? 0.9 : 1.8 }); this.decal(e.x, e.z, rand(6), 7, 7, 2); if (d < 14) this.shake = Math.max(this.shake, 0.6); }
      else if (e.k === 'house') { this.dust(e.x, 1.6, e.z, 34, 6, 9, { up: 8, t: 1.7, col: '#d8c7a0' }); this.debris(e.x, 3, e.z, 40); this.shake = Math.max(this.shake, 0.45); }
      else if (e.k === 'spawn') { for (let i = 0; i < 6; i++) this.dust(e.x + rand(-13, 13), 0.4, e.z + rand(-8, 8), 5, 6, 5, { up: 5, t: 2.6 }); }
      else if (e.k === 'crate') { U.uFlash.value.set(e.x, 3, e.z, 1.2); for (let i = 0; i < 40; i++) { const a = rand(6.283), v = rand(3, 12); this.puff(e.x, rand(0.5, 2), e.z, Math.sin(a) * v, rand(3, 13), Math.cos(a) * v, rand(0.5, 1.2), 0.3, 0.8, [2.4, 1.9, 0.5], { fire: 1, drag: 2 }); } }
      else if (e.k === 'wreck') { this.fire(e.x, 1 + e.y, e.z, 8, 2, 6); this.dust(e.x, 1 + e.y, e.z, 12, 2.4, 6); this.debris(e.x, 1 + e.y, e.z, 26); }
      else if (e.k === 'wall') { this.dust(e.x, 1.2, e.z, 14, 3.2, 8, { up: 5, t: 0.9 }); this.debris(e.x, 2, e.z, 60); for (const q of this.sim.gaps) this.wallSet(q); this.shake = Math.max(this.shake, 0.5); }
      else if (e.k === 'crash') { this.debris(e.x, 1.2, e.z, 14); this.dust(e.x, 0.6, e.z, 8, 2.4, 4); this.shake = Math.max(this.shake, 0.25); }
      else if (e.k === 'crush') { if (Math.random() < 0.5) this.dust(e.x, 0.4, e.z, 2, 1.5, 3); this.shake = Math.max(this.shake, 0.12); }
      else if (e.k === 'smoke') for (let i = 0; i < 110; i++) { const a = rand(6.283), v = rand(9, 34); this.puff(e.x, 2.4, e.z, Math.sin(a) * v, rand(1, 6), Math.cos(a) * v, rand(5, 9), 1.4, rand(5, 9), '#dfe0dc', { drag: 1.7, wait: rand(0.4) }); }
      else if (e.k === 'thud') this.dust(e.x, 0.3, e.z, 4, 1, 3); else if (e.k === 'hit' && e.why === 'fire') this.fire(k.x, 2, k.z, 12, 2.2, 5);
      else if (e.k === 'arrive') { this.arrive = 1; this.decal(k.x, k.z, 0, 15, 15, 2, 0.8); for (let i = 0; i < 90; i++) { const a = rand(6.283), v = rand(6, 26); this.puff(k.x, rand(3), k.z, Math.sin(a) * v, rand(-1, 9), Math.cos(a) * v, rand(0.4, 1.3), 0.3, rand(0.6, 1.8), [0.5, 1.2, 2.6], { fire: 1, drag: 2 }); } this.dust(k.x, 0.4, k.z, 40, 5, 20, { up: 4 }); U.uFlash.value.set(k.x, 4, k.z, 2.6); this.shake = 1; }
      else if (e.k === 'eagle') { U.uFlash.value.set(e.x, 4, e.z, 2.4); for (let i = 0; i < 110; i++) { const a = rand(6.283), v = rand(3, 24); this.puff(e.x, rand(1, 4), e.z, Math.sin(a) * v, rand(2, 26), Math.cos(a) * v, rand(0.6, 2), 0.4, rand(0.5, 1.5), i % 3 ? [0.4, 1.4, 2.8] : [2.6, 1.9, 0.5], { fire: 1, drag: 1.6 }); } this.shake = Math.max(this.shake, 0.4); }
      else if (e.k === 'mark') { this.dest.position.set(e.x, 0.1, e.z); this.destT = 1.2; }
    }
    /* Part two: crates, fire on the ground, the burning city behind, ships that leave, dust where a new wave comes. */
    field(dt) {
      const S = this.sim, L = this.def.look, t = this.time;
      S.crates.forEach((c, i) => { let m = this.boxes[i]; if (!m) { m = this.boxes[i] = new THREE.Group(); const a = new THREE.Mesh(this.crateGeo, this.plain), s = new THREE.Mesh(this.crateGeo, this.shadowM); s.renderOrder = 2; s.frustumCulled = a.frustumCulled = false; m.add(a, s); m.position.set(c.x, 0, c.z); this.dyn.add(m); this.dust(c.x, 0.5, c.z, 14, 3, 5); } m.visible = !c.taken; m.rotation.y = 0.4; m.scale.setScalar(1.15 + 0.05 * Math.sin(t * 4)); });
      for (const b of S.burns) { const n = b.big ? 26 : 12; if (!b.seen) { b.seen = 1; this.decal(b.x, b.z, rand(6), b.r * 2.2, b.r * 2.2, 2); } if (Math.random() < dt * n) { const a = rand(6.283), q = Math.sqrt(Math.random()) * b.r; this.puff(b.x + Math.sin(a) * q, 0.3, b.z + Math.cos(a) * q, rand(-0.5, 0.5), rand(2, 5), rand(-0.5, 0.5), rand(0.5, 1), rand(0.7, 1.3), 0.4, [2.5, 1.05, 0.25], { fire: 1, drag: 0.6 }); if (Math.random() < (Math.hypot(b.x - S.tank.x, b.z - S.tank.z) < 10 ? 0.1 : 0.35)) this.puff(b.x + Math.sin(a) * q, 1.4, b.z + Math.cos(a) * q, rand(0.4, 1.4), rand(2, 4), rand(-0.4, 0.4), rand(1.4, 2.6), 0.8, 2.8, '#4a4036', { drag: 0.5 }); } }
      if (L.burning && Math.random() < dt * 7) { const i = (Math.random() * L.burning) | 0, x = -150 + i * 72, z = 128 + (i % 2) * 14; this.puff(x + rand(-5, 5), 9, z, rand(1, 4), rand(7, 12), rand(-1, 1), rand(5, 8), 5, rand(13, 19), i % 2 ? '#2c2427' : '#3a2e2c', { drag: 0.15 }); this.puff(x + rand(-6, 6), rand(5, 9), z - 5, 0, rand(3, 6), 0, rand(0.5, 1), rand(2.4, 4), 1, [2.6, 0.95, 0.2], { fire: 1 }); }
      if (L.sail && this.pm.ship) { const m = this.pm.ship; m.l.forEach((p, i) => { const go = i < S.wave * 2 - (S.wave > 2 ? 1 : 0) || S.over === 'win'; if (go && p.z < 420) { p.z += dt * (5 + i); p.x += dt * (i - 2) * 1.2; } if (go || !p.up) { p.up = 1; this.prop(m.m, p); } }); }
    }
    debris(x, y, z, n) { for (let i = 0; i < n; i++) this.puff(x + rand(-2, 2), y, z + rand(-1, 1), rand(-9, 9), rand(3, 13), rand(-9, 9), rand(0.8, 1.7), rand(0.12, 0.34), 0.1, i % 2 ? '#7a5b3a' : '#4d3824', { g: 24, drag: 0.4 }); }
    streak(x, y, z, dx, dy, dz, d, v, len, w) { if (this.tr.list.length < 118) this.tr.list.push({ x, y, z, dx, dy, dz, d, v, len, w, t: 0 }); }

    /* ---------- one frame ---------- */
    update(dt, inside) {
      const S = this.sim, k = S.tank; this.time += dt; this.U.uT.value = this.time; this.U.uFlash.value.w *= Math.exp(-dt * 11); this.shake *= Math.exp(-dt * 5);
      this.place(inside);
      if (this.def.part) this.field(dt);
      // tank
      const t = this.tank, rough = Math.min(1, Math.abs(k.v) / 10), R = t.root; R.position.set(k.x, Math.sin(k.dist * 1.3) * 0.03 * rough, k.z); this.pit = (this.pit || 0) + ((k.recoil > 0.8 ? 0.045 * Math.cos(k.ty - k.h) : 0) - ((k.v - (this.lv || 0)) / Math.max(dt, 0.004)) * 0.0035 - (this.pit || 0)) * Math.min(1, dt * 8); this.lv = k.v;
      R.rotation.set(-this.pit + Math.sin(k.dist * 0.7) * 0.008 * rough, k.h, Math.sin(k.dist * 0.93 + 1) * 0.01 * rough, 'YXZ'); t.turret.rotation.y = k.ty - k.h; const g = Math.pow(k.recoil, 2.2); t.gun.position.z = 2.2 - g * 0.75; t.gun.rotation.x = -(k.el + 0.012);
      for (const f of t.fans) f.rotation.y += dt * (7 + rough * 9);
      const turnD = k.w * 1.5 * dt; [1, -1].forEach((s, i) => { this.lastDist[i] += k.v * dt + s * turnD; t.tracks[i].material.uniforms.uOff.value = -this.lastDist[i] / 0.36; });
      this.td = (this.td || 0) + Math.abs(k.v * dt) + Math.abs(turnD); this.U.uGore.value = Math.max(0, this.U.uGore.value - dt * 0.006); if (this.td > 0.85) { this.wet -= this.td; this.td = 0; const s = Math.sin(k.h), c = Math.cos(k.h); for (const q of [-1.47, 1.47]) { const bx = k.x + c * q - s * 3.1, bz = k.z - s * q - c * 3.1; this.decal(bx, bz, k.h, 0.66, 0.95, this.wet > 0 ? 0.25 : 0, this.wet > 0 ? 0.25 + Math.min(0.75, this.wet / 26) : 0.8); if (Math.abs(k.v) > 3 && Math.random() < 0.8) this.puff(bx, 0.3, bz, rand(-1.5, 1.5) - s * k.v * 0.1, rand(0.5, 2.4), rand(-1.5, 1.5) - c * k.v * 0.1, rand(1, 2.4), 0.7, rand(1.6, 3.4) * (0.6 + rough * 0.6), this.dustC); } }
      if (k.hp < 55 && Math.random() < dt * (k.hp < 28 ? 22 : 9)) { const s = Math.sin(k.h), c = Math.cos(k.h); this.puff(k.x - s * 2.8, 2, k.z - c * 2.8, rand(-0.6, 0.6), rand(2, 4), rand(-0.6, 0.6), rand(1.5, 3), 0.6, 2.8, '#2a2622'); if (k.hp < 28) this.fire(k.x - s * 2.8, 1.8, k.z - c * 2.8, 1, 1, 1.5); }
      // props, engines, shots
      for (const q in this.pm) for (const p of this.pm[q].l) if (p.hit && p.fall < 1.01) { this.prop(this.pm[q].m, p); if (p.fall >= 1) p.fall = 1.02; }
      for (const q of this.arts) { q.g.visible = (q.a.alive || q.a.y === 0) && (q.a.wave || 0) <= S.wave; if (!q.a.alive) { q.g.scale.y = 0.25; continue; } q.g.rotation.y = q.a.h; q.p.rotation.x = q.a.k === 'treb' ? -2.15 + q.a.arm * 2.4 : q.a.k === 'onager' ? -1.35 + q.a.arm * 1.5 : 0; }
      const o = this.o3, up = this.v2.set(0, 0, 1), dir = this.v; o.quaternion.identity(); let m = 0;
      this.tr.list = this.tr.list.filter((s) => (s.t += dt) * s.v < s.d); for (const s of this.tr.list) { const a = s.t * s.v; o.position.set(s.x + s.dx * a, Math.max(0.1, s.y + s.dy * a), s.z + s.dz * a); o.quaternion.setFromUnitVectors(up, dir.set(s.dx, s.dy, s.dz).normalize()); o.scale.set(s.w, s.w, Math.min(s.len, a + 1)); o.updateMatrix(); this.tr.setMatrixAt(m++, o.matrix); } this.tr.count = m; this.tr.instanceMatrix.needsUpdate = true;
      m = 0; const arc = (p, h, len, w, y0) => { const a = Math.min(1, Math.max(0, p.t / p.T)), dx = p.x - p.x0, dz = p.z - p.z0; o.position.set(p.x0 + dx * a, y0 * (1 - a) + 4 * h * a * (1 - a) + 0.25, p.z0 + dz * a); o.quaternion.setFromUnitVectors(up, dir.set(dx, -y0 + 4 * h * (1 - 2 * a), dz).normalize()); o.scale.set(w, w, len); o.updateMatrix(); if (m < 458) this.jav.setMatrixAt(m++, o.matrix); };
      for (const p of S.pila) if (p.t > 0 && !p.gone) arc(p, 3.2, 2, 0.05, 1.6); let wi = 0;
      for (const p of S.pots) { if (p.k === 'scorp') arc(p, 0.6, 2.2, 0.1, p.y0); else { const a = p.t / p.T, x = p.x0 + (p.x - p.x0) * a, z = p.z0 + (p.z - p.z0) * a, y = 3 * (1 - a) + 4 * (p.k === 'naft' ? 6 : p.k === 'treb' ? 44 : 30) * a * (1 - a); this.puff(x, y, z, 0, 0.5, 0, 0.5, 0.9, 0.3, [2.4, 1.1, 0.3], { fire: 1 }); if (Math.random() < 0.5) this.puff(x, y, z, 0, 1, 0, 1.4, 0.5, 1.6, '#3a332d'); if (wi < 10) { const w = this.warn[wi++]; w.visible = true; w.position.set(p.x, 0.12, p.z); w.scale.setScalar((p.k === 'naft' ? 2.2 : p.k === 'treb' ? 6.5 : 4.2) + (1 - a) * (p.k === 'naft' ? 3 : 7)); } } }
      for (; wi < 10; wi++) this.warn[wi].visible = false; this.jav.count = m; this.jav.instanceMatrix.needsUpdate = true;
      const fp = this.flags.geometry.attributes; let fi = 0; for (const u of S.units) if (u.alive > 0 && u.state !== T.US.ROUT && u.state !== T.US.AWAY && fi < 96) { fp.position.setXYZ(fi, u.x, u.ele ? 8 : 5.5, u.z); fp.kind.setX(fi++, u.side); } if (!S.eagle.taken && S.st[S.eagle.i] !== ST.WAIT && fi < 97) { const i = S.eagle.i; fp.position.setXYZ(fi, S.x[i], 9, S.z[i]); fp.kind.setX(fi++, 2); } fp.position.needsUpdate = fp.kind.needsUpdate = true; this.flags.geometry.setDrawRange(0, fi); this.flags.material.uniforms.uPx.value = this.pr;
      const eg = S.eagle, on = !eg.taken && S.st[eg.i] !== ST.WAIT; this.beam.visible = this.beam2.visible = on; if (on) { const h = 26 + Math.sin(this.time * 2) * 2; for (const q of [this.beam, this.beam2]) { q.position.set(S.x[eg.i], 0, S.z[eg.i]); q.scale.set(1.5, h, 1.5); } }
      this.destT = Math.max(0, (this.destT || 0) - dt); this.dest.visible = this.destT > 0; this.dest.scale.setScalar(1 + this.destT); this.dest.rotation.y += dt * 2;
      if (this.arrive > 0) { this.arrive -= dt * 0.75; const a = 1 - this.arrive; this.bubble.visible = this.arrive > 0; this.bubble.position.set(k.x, 1.4, k.z); this.bubble.scale.setScalar(4 + a * 9); this.bubble.material.uniforms.uK.value = Math.max(0, this.arrive) * 0.75; } else this.bubble.visible = false;
      if (this.parts.dirty) { for (const q in this.parts.A) this.parts.A[q].needsUpdate = true; this.parts.dirty = false; } for (const p of [this.gorep, this.pools]) if (p.dirty) { for (const q in p.A) p.A[q].needsUpdate = true; p.dirty = false; }
    }
    /* Shows where the next round lands: type he | can, k = strength 0..1 */
    aim(type, k, far) {
      const t = this.sim.tank, U = this.U, s = Math.sin(t.ty), c = Math.cos(t.ty), x = t.x + s * t.ar, z = t.z + c * t.ar, on = k > 0 && !far; U.uAimK.value = k;
      if (type === 'can') { U.uAim.value.set(t.x, t.z, 0, k > 0 ? 2 : 0); U.uAim2.value.set(s, c, T.SPEC.canRange, T.SPEC.canHalf); } else U.uAim.value.set(x, z, T.SPEC.blast, on ? 1 : 0);
      const d = Math.hypot(x - this.cam.position.x, this.cam.position.y, z - this.cam.position.z), q = d * Math.tan((this.cam.fov * Math.PI) / 360) * 0.05; this.curtain.visible = on && type !== 'can'; this.curtain.position.set(x, 0, z); this.curtain.scale.set(T.SPEC.blast, 1.6 + q * 1.5, T.SPEC.blast); this.curtain.material.uniforms.uK.value = 0.75 * k;
      this.arrow.visible = on; this.arrow.position.set(x, 2.6 + q * (1.5 + 0.25 * Math.sin(this.time * 6)), z); this.arrow.scale.setScalar(q); this.arrow.rotation.y = this.time * 1.5; this.arrow.material.opacity = 0.35 + 0.65 * k;
    }
    render(inside) {
      const r = this.r; if (!inside) { r.render(this.scene, this.cam); return; }
      const k = this.sim.tank, c = this.visCam, f = (this.vf = (this.vf || 0) + 1);
      if (f % 2) { c.position.set(k.x + Math.sin(k.ty) * 2, 3.3, k.z + Math.cos(k.ty) * 2); c.lookAt(k.x + Math.sin(k.ty) * 60, 1.5, k.z + Math.cos(k.ty) * 60); r.setRenderTarget(this.vis); r.render(this.scene, c); r.setRenderTarget(null); }
      r.render(this.inScene, this.inCam);
    }
    /* Loader's place: the breech, the rounds and the hands follow the state of the simulation. */
    updateInside(dt) {
      const I = this.inside, k = this.sim.tank, l = k.load; this.inCam.aspect = this.cam.aspect; const tall = this.inCam.aspect < 1; this.inCam.fov = tall ? 91 : 58; const W = innerWidth, H = innerHeight; this.inCam.setViewOffset(W, H, 0, H * (tall ? 0.09 : 0.05), W, H); // the breech and the rack stay above the buttons
      const sh = this.shake; this.inCam.position.set((tall ? 0.4 : 0.3) + Math.sin(this.time * 1.3) * 0.01 + rand(-1, 1) * sh * 0.05, 0.12 + rand(-1, 1) * sh * 0.05 + Math.sin(k.dist * 1.4) * 0.012, tall ? 1.92 : 1.7); this.inCam.rotation.set(-0.04, -0.02, Math.sin(k.dist * 0.9) * 0.012 + k.w * 0.03); this.lamp.value.set(0.3, 1.15, 0.3);
      for (const t of ['he', 'can']) { I.racks[t].count = Math.max(0, Math.min(12, k[t] - (l && l.type === t ? 1 : 0) - (k.breech === t ? 1 : 0))); I.held[t].visible = false; }
      const [L, R] = I.hands, set = (h, x, y, z, a = 0) => { h.position.x += (x - h.position.x) * Math.min(1, dt * 14); h.position.y += (y - h.position.y) * Math.min(1, dt * 14); h.position.z += (z - h.position.z) * Math.min(1, dt * 14); h.rotation.set(0.25, a, 0); };
      I.block.position.set(-0.55, k.breech ? 0 : -0.62, -1.06); I.belt.visible = k.beltT > 0;
      if (l) { const o = I.held[l.type], y0 = l.type === 'he' ? 0.45 : -0.55, a = Math.min(1, l.t / 0.45), e = a * a * (3 - 2 * a); o.visible = true; let x = 1.3 + (-0.55 - 1.3) * e, y = y0 * (1 - e), z = -0.9 + Math.sin(a * Math.PI) * 0.75 + 0.3 * e; if (l.ram) { if (!this.r0) this.r0 = l.ram; z -= (1 - l.ram / this.r0) * 0.8; } else { this.r0 = 0; z += Math.sin(this.time * 7) * 0.02; } o.position.set(x, y, z); set(L, x - 0.17, y - 0.12, z + 0.12); set(R, x + 0.13, y - 0.06, z + 0.62); }
      else if (k.beltT > 0) { this.r0 = 0; const a = 1 - k.beltT / 1.6; I.belt.position.set(0.5 - a * 0.1, -0.25 + a * 0.35, -1.05); set(L, 0.32, -0.22 + a * 0.3, -0.95); set(R, 0.76, -0.25 + a * 0.3, -0.92); }
      else { this.r0 = 0; set(L, -0.62, -0.72, -0.1 + Math.sin(this.time * 2) * 0.02, -0.2); set(R, 0.82, -0.72, -0.1, 0.2); }
    }
    resize(w, h) { this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  }
  T.World = World;
})(window);

import{$ as e,E as t,F as n,G as r,I as i,K as a,L as o,Ln as s,M as c,Nn as l,Pn as u,Q as d,T as f,V as p,_ as m,a as h,at as g,bn as _,c as v,ct as y,d as b,dn as x,et as S,fn as C,ft as w,gn as T,hn as ee,ht as te,i as ne,k as re,l as E,ln as D,lt as ie,mt as ae,n as oe,o as O,p as se,pn as ce,pt as k,q as A,rn as le,rt as ue,ut as de,w as fe,xn as pe,z as j}from"./three-core-DCwEtZ-Z.js";import{n as me,t as he}from"./three-BvIAcRhD.js";import{a as ge,c as _e,d as ve,f as ye,h as be,i as xe,l as M,m as N,n as P,p as Se,r as Ce,u as F,v as we}from"./timeline-DOuDRk_L.js";function I(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+1013904223>>>0,(t>>>8)/16777216)}var Te={drywall:`textures/walls/office-drywall-gray/texture_office-drywall-gray_clean_00.png`,corridorWall:`textures/walls/office-drywall-white/texture_office-drywall-white_clean_00.png`,concrete:`textures/walls/concrete-interior/texture_concrete-interior_clean_00.png`,acoustic:`textures/walls/acoustic-panel/texture_acoustic-panel_clean_00.png`,steel:`textures/walls/industrial-steel/texture_industrial-steel_clean_00.png`,corrugated:`textures/walls/corrugated-metal/texture_corrugated-metal_clean_00.png`,paper:`textures/walls/paper-stack/texture_paper-stack_clean_00.png`,bone:`textures/walls/bone-paper/texture_bone-paper_clean_00.png`,brass:`textures/walls/brass-calculator/texture_brass-calculator_clean_00.png`,vault:`textures/walls/reserve-vault/texture_reserve-vault_clean_00.png`,archive:`textures/walls/archive-cardboard/texture_archive-cardboard_clean_00.png`,carpet:`textures/flats/commercial-carpet-charcoal/texture_commercial-carpet-charcoal_clean_00.png`,asphalt:`textures/flats/toner-sludge/texture_toner-sludge_clean_00.png`,plate:`textures/flats/loading-plate/texture_loading-plate_clean_00.png`,wax:`textures/flats/red-wax/texture_red-wax_clean_00.png`,doorOffice:`textures/doors/office-standard/door_office-standard_closed.png`,doorArchive:`textures/doors/archive-red/door_archive-red_locked.png`,warden:`enemies/desk-warden/enemy_desk-warden_idle_F_01_v01.png`,officer:`enemies/denial-officer/enemy_denial-officer_idle_F_01_v01.png`,counsel:`enemies/bad-faith-counsel/enemy_bad-faith-counsel_idle_F_01_v01.png`,apparition:`enemies/fraud-apparition/enemy_fraud-apparition_idle_F_01_v01.png`,clerk:`enemies/ember-clerk/enemy_ember-clerk_idle_F_01_v01.png`,subrogator:`enemies/subrogator/enemy_subrogator_idle_F_01_v01.png`,engine:`bosses/uninsurable/boss_uninsurable_sealed_F_01_v01.png`,title:`ui/title-screen.png`,letters:`fonts/ledger-small.png`};async function Ee(){let e=new _,t=await Promise.all(Object.entries(Te).map(async([t,n])=>{let r=await e.loadAsync(we(`public_runtime/${n}`));return r.colorSpace=D,r.wrapS=le,r.wrapT=le,r.magFilter=g,r.minFilter=A,r.anisotropy=4,[t,r]}));return Object.fromEntries(t)}var L=(e,t)=>Math.sin(e*.53+t*1.7)*.5+Math.sin(e*1.13+t*4.1)*.3+Math.sin(e*2.27+t*9.3)*.2;function De(e,t,n,r=2){let i=new ne(e,t,n),a=i.getAttribute(`uv`);return[[n,t],[n,t],[e,n],[e,n],[e,t],[e,t]].forEach(([e,t],n)=>{for(let i=0;i<4;i+=1){let o=n*4+i;a.setXY(o,a.getX(o)*e/r,a.getY(o)*t/r)}}),i}function Oe(e,t,n=2){let r=new w(e,t),i=r.getAttribute(`uv`);for(let r=0;r<i.count;r+=1)i.setXY(r,i.getX(r)*e/n,i.getY(r)*t/n);return r}var R=(e,t,n=0)=>new ue({map:e??null,color:t,emissive:n});function z(e,t,n=0,r=0,i=0){return t.position.set(n,r,i),e.add(t),t}function B(t,n,r,i,a=2){return z(t,new e(De(...r,a),n),...i)}function ke(t,n,r,i=!1){let a=t.image,o=new w(n*a.width/a.height,n);o.translate(0,n/2,0);let s={map:t,color:r,alphaTest:.5,side:2};return new e(o,i?new ue(s):new S(s))}var Ae=`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    center.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    gl_Position = projectionMatrix * center;
  }`;function V(t,n,r=1){return new e(new w(n,n),new C({transparent:!0,depthWrite:!1,blending:2,uniforms:{color:{value:t},strength:{value:r}},vertexShader:Ae,fragmentShader:`
      uniform vec3 color;
      uniform float strength;
      varying vec2 vUv;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 2.6) + 0.5 * pow(max(0.0, 1.0 - d * 3.0), 2.0);
        gl_FragColor = vec4(color * glow * strength, 1.0);
      }`}))}function je(e,t){return new C({transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:{color:{value:e},strength:{value:t},time:{value:0}},vertexShader:`
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vView;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,fragmentShader:`
      uniform vec3 color;
      uniform float strength;
      uniform float time;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vView;
      void main() {
        float facing = pow(clamp(abs(dot(normalize(vNormalView), normalize(vView))), 0.0001, 1.0), 1.6);
        float fall = pow(clamp(vUv.y, 0.0, 1.0), 1.7);
        float dust = 0.85 + 0.15 * sin(vUv.x * 40.0 + time * 0.7 + vUv.y * 9.0);
        gl_FragColor = vec4(color * strength * facing * fall * dust, 1.0);
      }`})}function Me(e,t,n){let r=new he(new w(e,t),{textureWidth:480,textureHeight:240,multisample:0,clipBias:.001,shader:{name:`OpeningWetFloor`,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},time:{value:0},ripple:{value:n.ripple},strength:{value:n.strength},puddles:{value:n.puddles}},vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 vProjected;
        varying vec3 vWorld;
        void main() {
          vProjected = textureMatrix * vec4(position, 1.0);
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,fragmentShader:`
        uniform vec3 color;
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform float ripple;
        uniform float strength;
        uniform float puddles;
        varying vec4 vProjected;
        varying vec3 vWorld;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
        }
        vec2 drops(vec2 p) {
          vec2 push = vec2(0.0);
          for (int layer = 0; layer < 2; layer++) {
            vec2 q = p * (1.6 + float(layer) * 1.3) + float(layer) * 17.0;
            vec2 cell = floor(q);
            float beat = time * (0.9 + 0.5 * hash(cell)) + hash(cell + 3.0) * 7.0;
            float age = fract(beat);
            vec2 center = vec2(hash(cell + floor(beat)), hash(cell + floor(beat) + 9.0)) * 0.6 + 0.2;
            vec2 away = fract(q) - center;
            float d = length(away);
            float ring = sin((d - age * 0.5) * 48.0) * smoothstep(0.09, 0.0, abs(d - age * 0.5)) * (1.0 - age);
            push += normalize(away + 0.0001) * ring;
          }
          return push;
        }
        void main() {
          vec3 toEye = cameraPosition - vWorld;
          float distance = length(toEye);
          float grazing = 1.0 - max(0.0, toEye.y / distance);
          float fresnel = 0.05 + 0.95 * pow(grazing, 3.0);
          vec2 uv = vProjected.xy / vProjected.w;
          float grit = noise(vWorld.xz * 5.0) - 0.5;
          vec2 push = vec2(grit * 0.006, (noise(vWorld.xz * 2.3 + 8.0) - 0.5) * 0.02);
          push += drops(vWorld.xz) * ripple * 0.03 / (1.0 + distance * 0.12);
          vec3 mirrored = vec3(0.0);
          float weight = 0.0;
          for (int i = -3; i <= 3; i++) {
            float w = 1.0 - abs(float(i)) * 0.22;
            mirrored += texture2D(tDiffuse, uv + push + vec2(0.0, float(i) * 0.0065)).rgb * w;
            weight += w;
          }
          mirrored /= weight;
          float pool = mix(1.0, smoothstep(0.32, 0.62, noise(vWorld.xz * 0.42) * 0.7 + noise(vWorld.xz * 1.7) * 0.3), puddles);
          gl_FragColor = vec4(mirrored * color * fresnel * strength * (0.22 + 0.78 * pool), 1.0);
        }`},color:n.tone}),i=r.material;return i.transparent=!0,i.depthWrite=!1,i.blending=2,r.rotation.x=-Math.PI/2,{mesh:r,uniforms:i.uniforms}}function H(e,t,n,r=!0){let i=document.createElement(`canvas`);i.width=e,i.height=t;let o=i.getContext(`2d`);if(!o)throw Error(`A 2D canvas is unavailable`);n(o);let s=new v(i);return s.colorSpace=D,s.magFilter=r?g:a,s.minFilter=A,s.anisotropy=4,s}function Ne(e,t,n,r,i){let a=r/16;e.fillStyle=i,[0,1,2].forEach(r=>{let i=t+(1+r*4.5)*a;e.beginPath(),e.moveTo(i,n+6.5*a),e.lineTo(i+3*a,n+a),e.lineTo(i+6*a,n+a),e.lineTo(i+3.4*a,n+6.5*a),e.fill()}),e.fillRect(t+2.5*a,n+8*a,11*a,7*a),e.clearRect(t+4.5*a,n+9.6*a,7*a,3.6*a)}function Pe(e,t,n,r=2.39){let i=Math.tan(t*Math.PI/360)*r,a=n>=r?i/r:i*.62/n,o=Math.max(i/r,Math.min(a,Math.tan(38*Math.PI/180)));e.fov=Math.atan(o)*360/Math.PI,e.aspect=n,e.updateProjectionMatrix()}function Fe(e){e.traverse(e=>{let t=e;t.geometry?.dispose(),(Array.isArray(t.material)?t.material:t.material?[t.material]:[]).forEach(e=>{e.map?.dispose(),e.dispose()}),typeof t.dispose==`function`&&t.dispose()})}var Ie=44100,Le=Math.PI*2,Re=.1;function ze(e,t,n,r){let i=new AudioBuffer({length:Math.ceil(t*e),numberOfChannels:n,sampleRate:e});for(let t=0;t<n;t+=1){let n=i.getChannelData(t);for(let i=0;i<n.length;i+=1)n[i]=r(i/e,t)}return i}var U=(e,t,n)=>ze(Ie,e,t,n);function Be(e,t,n){let r=I(t),i=0,a=U(e,1,()=>(i=i*n+(r()*2-1)*(1-n),i*(n?5.5:1))),o=a.getChannelData(0),s=Math.floor(Ie*Re);for(let e=0;e<s;e+=1){let t=e/s;o[o.length-s+e]=o[o.length-s+e]*(1-t)+o[e]*t}return a}var W=e=>{let t=I(e);return()=>t()*2-1},G=e=>{let t=1-Math.exp(-Le*e/Ie),n=0;return(e,r=1)=>(n+=(e-n)*Math.min(1,t*r),n)},K=(e,t)=>Math.exp(-e*t),q=(e,t)=>t.reduce((t,[n,r,i])=>t+Math.sin(Le*n*e)*r*K(e,i),0),Ve=e=>{let t=1/21,n=0;for(let r=0;r<5;r+=1){let i=Math.floor(e/t)-r;if(i<0)break;let a=e-i*t,o=i%2?1:1.247;n+=q(a,[[1046*o,.3,15],[2093*o*1.004,.16,24],[3190*o,.1,34],[5230*o,.05,60]])}return n},He=W(3),Ue=()=>U(2.6,1,e=>(e<1.9?Ve(e):q(e-1.9,[[1046,.3,5],[1304,.22,6],[2098,.1,9]]))*.8+He()*.003*K(e,1)),We=()=>U(1.3,1,e=>{let t=e<.86?e:.86+(e-.86)*(1-(e-.86)*1.5);return e>1.05?0:Ve(t)*.8*(e>1.03?(1.05-e)/.02:1)}),Ge=(e,t,n)=>{let r=[W(e),W(e+50)],i=[G(150),G(150)],a=[G(70),G(70)],o=I(e+9),s=Array.from({length:7},(e,n)=>({at:n*t*.1+o()*.4,level:.4+o()*.6,width:.3+o()*.5}));return U(t,2,(e,o)=>{let c=r[o](),l=s.reduce((t,n)=>t+n.level*Math.exp(-(((e-n.at)/n.width)**2)),0)*K(e,1.7/t*2.4),u=a[o](i[o](c,1+5*K(e,5)),1+6*K(e,4))*7;return Math.tanh(u*l*1.5+c*n*K(e,16)*(Math.sin(e*190)>-.4?1:.2))*.8*Math.min(1,(t-e)*2)})},Ke=W(9),qe=W(14),Je=G(3200),Ye=W(21),Xe=G(1900),Ze=W(33),Qe=W(41),$e=G(1500),et=W(55),tt=G(520),nt=W(61),rt=W(71),it=G(1400),at=G(320),ot=W(81),st=G(420),ct=W(91),lt=G(2400),ut=W(95),dt=[W(101),W(151)],ft=[G(260),G(260)],pt=I(131),mt=Array.from({length:26},()=>({at:pt()**1.7*2.6,level:.25+pt()*.75,side:pt()})),ht=(e,t,n,r)=>Math.sin(Le*(n*e+(t-n)*(1-Math.exp(-e*r))/r)),gt={white:()=>Be(5,11,0),brown:()=>Be(7,23,.985),ring:Ue,ringCut:We,thunderFar:()=>Ge(201,5.5,0),thunderNear:()=>Ge(301,6,.9),tick:()=>U(.09,1,e=>q(e,[[2650,.5,130],[4180,.3,170],[1220,.3,90]])+Ke()*.35*K(e,420)),key:()=>U(.07,1,e=>Je(qe())*K(e,110)*1.5+q(e,[[980,.25,120],[2350,.14,160]])),relay:()=>U(.5,1,e=>Xe(Ye())*K(e,55)*1.6+q(e,[[92,.8,16],[410,.2,40],[1730,.12,60]])),thump:()=>U(1,1,e=>ht(e,96,38,13)*K(e,5.5)*Math.min(1,e*400)),heart:()=>U(.7,1,e=>ht(e,78,44,22)*K(e,13)*.9+(e>.2?ht(e-.2,66,40,22)*K(e-.2,14)*.6:0)),lamp:()=>U(.7,1,e=>Ze()*K(e,260)*.7+q(e,[[1510,.3,55],[3240,.18,80],[212,.5,30]])+(e>.045?(Math.sin(Le*120*e)+.5*Math.sin(Le*240*e)+.3*Math.sin(Le*2060*e))*.07*K(e-.045,5):0)+(e>.045?Ze()*K(e-.045,300)*.4:0)),breaker:()=>U(1.8,1,e=>Math.tanh(($e(Qe(),1+3*K(e,40))*K(e,22)*2.6+ht(e,120,41,16)*K(e,4.6)*1.1+q(e,[[187,.4,9],[311,.26,11],[523,.2,14],[1187,.14,20],[1893,.1,26]]))*1.3)*.8),step:()=>U(.3,1,e=>tt(et())*K(e,34)*3+q(e,[[88,.5,40]])+(e>.05?et()*.05*K(e-.05,70):0)),zap:()=>U(.3,1,e=>nt()*(Math.sin(Le*120*e)>.3?1:.12)*K(e,15)*.6+Math.sign(Math.sin(Le*120*e))*.2*K(e,12)),breath:()=>U(1.5,1,e=>{let t=it(rt()),n=e<.6?Math.sin(e/.6*Math.PI)**1.5:e>.72?Math.sin((e-.72)/.78*Math.PI)**.8*.8:0;return(t-at(t))*n*1.4*(1+.25*Math.sin(e*90))}),drum:()=>U(1.3,1,e=>Math.tanh((ht(e,150,52,24)*K(e,6)*1.2+st(ot())*K(e,26)*3)*1.3)*.85),slam:()=>U(2.6,1,e=>Math.tanh((lt(ct(),.25+2*K(e,9))*K(e,6)*2.8+ht(e,170,34,11)*K(e,2.3)*1.5+q(e,[[143,.5,7],[229,.3,9],[371,.22,12],[617,.16,16]]))*1.4)*.9),cock:()=>U(.5,1,e=>(ut()*.5+q(e,[[1900,.4,1],[3100,.3,1]]))*K(e,90)+(e>.19?(ut()*.8+q(e-.19,[[820,.5,1],[1420,.4,1],[2750,.3,1]]))*K(e-.19,48):0)),collapse:()=>U(4.2,2,(e,t)=>{let n=dt[t](),r=mt.reduce((n,{at:r,level:i,side:a})=>e<r?n:n+i*K(e-r,13)*(t?a:1-a)*1.6,0);return Math.tanh(ft[t](n,1+7*K(e,2.6))*(r*3.2+3*K(e,1.7))+ht(e,90,24,2.4)*K(e,1.3)*.9)*.85})};async function _t(){let e={};for(let[t,n]of Object.entries(gt))e[t]=n(),await new Promise(e=>{globalThis.setTimeout(e,0)});return e}var vt=.45,yt=P.cards[0].at-vt*10,J=36.71,Y=e=>2**(e/12),bt=class{context;sounds;output;effects;gates;effectGates;hall;room;drive;sources=[];start=0;from=0;section=0;stopped=!1;constructor(e,t,n){this.context=e,this.sounds=n,this.output=e.createGain(),this.effects=e.createGain(),this.output.connect(t.music),this.effects.connect(t.effects),this.output.gain.value=.92,this.effects.gain.value=.8,this.gates=[0,1,2].map(()=>this.gain(1,this.output)),this.effectGates=[0,1,2].map(()=>this.gain(1,this.effects)),this.hall=this.reverb(4.6,2.3,.55),this.room=this.reverb(.7,5,.3),this.drive=e.createWaveShaper(),this.drive.curve=Float32Array.from({length:1025},(e,t)=>Math.tanh((t/512-1)*2.6)/Math.tanh(2.6))}play(e,t=0){this.start=e,this.from=t,this.sectionOne(),this.sectionTwo(),this.sectionThree()}stop(e=.35){if(this.stopped)return;this.stopped=!0;let t=this.context.currentTime;for(let n of[this.output,this.effects])n.gain.cancelScheduledValues(t),n.gain.setValueAtTime(n.gain.value,t),n.gain.linearRampToValueAtTime(0,t+e);this.sources.forEach(n=>{try{n.stop(t+e+.02)}catch{}}),globalThis.setTimeout(()=>{this.output.disconnect(),this.effects.disconnect()},(e+.1)*1e3)}sectionOne(){this.section=0;let[e,t,n]=P.lightning;this.bed(`white`,0,13.1,[[0,0],[3,.1],[12.9,.125],[13.1,0]],`bandpass`,2600,.35,.15),this.bed(`white`,0,13.1,[[0,0],[3,.035],[13,.04],[13.1,0]],`highpass`,6200,.5,-.2),this.bed(`brown`,0,13.2,[[0,0],[2.5,.3],[13,.32],[13.2,0]],`lowpass`,240,.7),this.bed(`white`,12.9,39.1,[[12.9,0],[13.2,.05],[25.5,.05],[27,.026],[38.6,.03],[39,0]],`lowpass`,620,.6),this.sound(`thunderFar`,{at:e.at+.75,level:.75,hall:.25}),this.sound(`thunderNear`,{at:t.at+.12,level:.95,hall:.4}),this.sound(`thunderFar`,{at:n.at+.5,level:.6,rate:.8,lowpass:420}),this.voice({type:`sawtooth`,at:2,until:39,pitch:J,level:[[2,0],[9,.17],[24,.14],[34,.2],[38.8,.24],[39,0]],lowpass:[[2,90],[12,170],[26,120],[38,300]],pan:-.2}),this.voice({type:`sawtooth`,at:2,until:39,pitch:J*2,detune:7,level:[[2,0],[9,.08],[24,.07],[38.8,.12],[39,0]],lowpass:[[2,120],[12,260],[26,170],[38,420]],pan:.25,hall:.2}),this.voice({type:`sawtooth`,at:10.7,until:15,pitch:J*Y(1),level:[[10.7,0],[11.4,.22],[15,0]],lowpass:[[10.7,90],[11.4,420],[15,90]],hall:.4}),this.voice({at:10.8,until:14.5,pitch:55,glide:[[10.8,62],[14.4,27]],level:[[10.8,0],[10.95,.5],[14.5,0]]}),this.motif([[2.7,0],[4.1,3],[5.5,1],[8.9,0],[10.2,-4]],.15);for(let[e,t]of P.rings.entries()){let n=e===P.rings.length-1;this.sound(n?`ringCut`:`ring`,{at:t.at,level:.62,room:.5,hall:.06,pan:.12})}for(let e=13.5;e<24;e+=1)this.sound(`tick`,{at:e,level:.085,room:.7,pan:-.35});this.voice({type:`sawtooth`,at:19.4,until:24.4,pitch:J*4*Y(1),level:[[19.4,0],[21.6,.032],[24,.05],[24.4,0]],lowpass:[[19.4,300],[24,900]],detune:-9,hall:.6,pan:.4}),this.sound(`relay`,{at:P.terminalWake,level:.5,room:.4,pan:-.2}),this.voice({type:`sawtooth`,at:P.terminalWake,until:39,pitch:60,level:[[24.2,0],[24.5,.035],[38.9,.035],[39,0]],lowpass:[[24.2,500],[39,500]]}),this.voice({at:P.terminalWake,until:26,pitch:300,glide:[[24.2,240],[25.4,3900]],level:[[24.2,0],[24.3,.02],[26,0]],pan:-.2});let r=I(77);P.noticeLines.forEach((e,t)=>{let{label:n,value:i}=xe[t],a=i?n.padEnd(17)+i:n;[...a].forEach((t,n)=>{t!==` `&&this.sound(`key`,{at:e+n/26,level:.13+r()*.06,rate:.85+r()*.35,room:.25,pan:(n/a.length-.5)*.5})});let o=e+a.length/26;this.sound(`thump`,{at:o,level:.2+t*.07,hall:.3})});for(let e=0;e<12;e+=1)this.sound(`tick`,{at:27.2+e,level:.12+e*.018,room:.4});for(let e=0;e<7;e+=1)this.sound(`tick`,{at:37.7+e*.18,level:.3,room:.3,rate:1.1});[0,1,6,7].forEach((e,t)=>this.voice({type:`sawtooth`,at:32.6,until:39,pitch:J*8*Y(e),detune:t*5-8,pan:t/2-.75,level:[[32.6,0],[36,.013],[38.7,.05],[39,0]],lowpass:[[32.6,500],[36,900],[38.9,3200]],hall:.4})),this.sound(`relay`,{at:P.clockTurn,level:.55,room:.3,hall:.2}),this.sound(`thump`,{at:P.clockTurn,level:.8,hall:.3}),this.sound(`lamp`,{at:P.watcherLamp,level:.85,room:.4,hall:.3,pan:.35}),this.shriek(P.watcherLamp+.02,39,.085);let i=P.lampsOut.map((e,t)=>[e,.05*(1-(t+1)/11)]),a=[[39,0],[39.15,.05]];i.forEach(([e,t],n)=>a.push([e-.01,n?i[n-1][1]:.05],[e,t])),P.lastLampStutter.forEach(e=>a.push([e,.016],[e+.01,.002],[e+.23,.002],[e+.24,.02])),a.push([50.09,.02],[50.1,0]),this.voice({type:`sawtooth`,at:39,until:50.2,pitch:120,level:a,lowpass:[[39,2600],[50,1400]]}),this.voice({type:`square`,at:39,until:50.2,pitch:240.7,level:a.map(([e,t])=>[e,t*.28]),lowpass:[[39,5200],[50,2600]]});for(let e=0;e<5;e+=1)this.sound(`step`,{at:39.3+e*.571,level:.3-e*.02,room:.5,hall:.12,pan:e%2?.1:-.1,rate:e%2?1.06:1});P.lampsOut.forEach((e,t)=>{let n=t/(P.lampsOut.length-1);this.sound(`breaker`,{at:e,level:.4+n*.55,hall:.55-n*.3,lowpass:700+n*n*7e3,rate:.92+n*.1})}),this.voice({type:`sawtooth`,at:41.4,until:50.1,pitch:J,level:[[41.4,0],[45,.16],[50,.3],[50.1,0]],lowpass:[[41.4,90],[50,520]]});for(let e=0;e<5;e+=1){let t=J*2*Y(e*5+e%2);this.voice({type:`sawtooth`,at:43.4,until:50.1,pitch:t,glide:[[43.4,t],[50.05,t*Y(13)]],detune:e*6-12,pan:e/2-1,level:[[43.4,0],[46.5,.018],[49.9,.055],[50.1,0]],lowpass:[[43.4,260],[47,900],[50,4200]],hall:.25})}let o=43.8;for(;o<49.9;)this.sound(`heart`,{at:o,level:.34+(o-43.8)*.06}),o+=Math.max(.42,.92-(o-43.8)*.09);P.lastLampStutter.forEach((e,t)=>{this.sound(`zap`,{at:e,level:.4,room:.5}),this.shriek(e+.24,e+.8,.035+t*.025),this.sound(`thump`,{at:e+.24,level:.6+t*.2,hall:.2})}),this.sound(`breaker`,{at:P.lastLampOut-.01,level:1,hall:.12}),this.close(0,P.lastLampOut+.5,.5)}sectionTwo(){this.section=1,this.sound(`breath`,{at:51.3,level:.34,room:.35}),this.sound(`heart`,{at:51.5,level:.4}),this.sound(`heart`,{at:52.3,level:.4}),P.eyes.forEach((e,t)=>this.sound(`lamp`,{at:e,level:.8,hall:.5,pan:[0,-.4,.45,-.75][t],rate:1-t*.03})),this.sound(`lamp`,{at:P.eyes[3]+.12,level:.7,hall:.5,pan:.75});let e=I(12);for(let t=0;t<34;t+=1){let n=t/34;this.sound(`lamp`,{at:P.eyesFlood+t*.05+e()*.03,level:.62*(1-n*.75),hall:.35+n*.5,pan:e()*1.8-.9,rate:.9+e()*.25,lowpass:9e3-n*6500})}[[0,-.6],[7,.6],[12,-.3],[13,.3],[19,0],[24,-.8],[25,.8]].forEach(([e,t],n)=>this.voice({type:`sawtooth`,at:54,until:59.1,pitch:J*2*Y(e),detune:n*4-12,pan:t,level:[[54,0],[55.6,.01],[57.6,.045],[58.9,.07],[59.1,0]],lowpass:[[54,200],[57.6,1300],[59,2600]],hall:.7})),this.voice({at:52.6,until:59,pitch:J,level:[[52.6,0],[55,.16],[58.9,.42],[59,0]]}),this.sound(`breaker`,{at:P.eyesRed,level:1,hall:.6,rate:.7}),this.braam(P.eyesRed,1.5,.5,[0,12,13]),this.bed(`brown`,57.7,60.2,[[57.7,0],[59,1],[60.2,0]],`lowpass`,300,.8),this.sound(`collapse`,{at:58.92,level:1,hall:.35}),this.bed(`white`,59,70,[[59,0],[61.8,.16],[63.6,.18],[66.6,.06],[68,.05],[69.9,.22],[70,0]],`bandpass`,500,.8,0,[[59,260],[61.8,1500],[63.6,1700],[66.6,620],[69.9,2400]]);let t=[0,0,1,0,0,3,1,0];for(let e=0;yt+e*vt/4<69.9;e+=1){let n=yt+e*vt/4;if(n<59.2)continue;let r=Math.min(1,(n-58)/6),i=J*2*Y(t[e%8]);this.voice({type:`sawtooth`,at:n,until:n+.12,pitch:i,level:[[n,0],[n+.008,.13*r],[n+.11,.015],[n+.12,0]],lowpass:[[n,500+r*1900],[n+.1,260]],pan:e%2?.3:-.3,hall:.08}),e%4==0&&this.sound(`drum`,{at:n,level:(e%8==0?.62:.4)*r,hall:.16}),e%16==14&&this.sound(`drum`,{at:n,level:.32*r,rate:1.35,hall:.16})}P.cards.forEach(({at:e},t)=>{this.braam(e,1.55,.82+t*.09,[[0,12,19,24],[0,12,15,24],[1,13,20,25]][t]),this.sound(`slam`,{at:e,level:.9,hall:.35})});for(let e=0;e<6;e+=1){let t=J*4*Y([0,3,7,12,13,19][e]);this.voice({type:`sawtooth`,at:P.irisOpen,until:70,pitch:t,glide:[[68.05,t],[69.98,t*Y(12)]],detune:e*7-18,pan:e/2.5-1,level:[[68.05,0],[68.4,.035],[69.95,.1],[70,0]],lowpass:[[68.05,700],[70,7e3]],hall:.3})}this.close(1,70,.05)}sectionThree(){this.section=2,this.sound(`tick`,{at:70.75,level:.34,room:.25}),this.sound(`tick`,{at:71.5,level:.3,room:.25,rate:.94}),this.sound(`cock`,{at:72,level:.42,room:.35});let e=P.titleSlam;this.sound(`slam`,{at:e,level:1.15,hall:.6}),this.sound(`drum`,{at:e,level:1,rate:.7,hall:.5}),this.sound(`thunderNear`,{at:e+.05,level:.6,hall:.3}),this.voice({at:e,until:e+3.6,pitch:60,glide:[[e,74],[e+3.4,26]],level:[[e,0],[e+.012,.75],[e+3.6,0]]}),this.braam(e,4.2,1,[0,12,19,24,27]),this.motif([[74.9,0],[76.1,3],[77.3,1],[79.1,0]],.13),[[75,12],[76.2,15],[77.4,13],[79.2,12]].forEach(([e,t],n,r)=>{let i=n===r.length-1?83.6:r[n+1][0]+.5;[0,7].forEach(r=>this.voice({type:`sawtooth`,at:e,until:i,pitch:J*Y(t+r*(n===2?0:1)),detune:r-4,pan:r?.35:-.35,level:[[e,0],[e+.35,.075],[i-.6,.06],[i,0]],lowpass:[[e,260],[e+.6,720],[i,220]],hall:.45}))}),this.voice({type:`sawtooth`,at:74,until:ge,pitch:J,level:[[74,0],[76,.15],[81,.13],[84,0]],lowpass:[[74,160],[79,240],[84,90]]}),this.bed(`brown`,73,84,[[73,0],[74.5,.16],[81,.14],[84,0]],`lowpass`,190,.7)}motif(e,t){for(let[n,r]of e){let e=J*8*Y(r);[[1,1,3.4],[2.01,.32,1.9],[3.02,.12,1.1],[5.4,.05,.5]].forEach(([i,a,o])=>this.voice({at:n,until:n+o,pitch:e*i,level:[[n,0],[n+.006,t*a],[n+.16,t*a*.5],[n+o,0]],hall:.9,pan:r/12}))}}braam(e,t,n,r){let{context:i}=this,a=i.createBiquadFilter();a.type=`lowpass`,a.Q.value=.8,this.keys(a.frequency,[[e,160],[e+.07,2300],[e+t*.4,760],[e+t,120]]);let o=this.gain(0);this.keys(o.gain,[[e,0],[e+.02,n*.8],[e+t*.35,n*.55],[e+t,0]]);let s=i.createWaveShaper();s.curve=this.drive.curve,a.connect(s).connect(o),o.connect(this.gates[this.section]),o.connect(this.gain(.45,this.hallInput())),r.forEach((n,r)=>{for(let o of[-11,9]){let s=i.createOscillator();s.type=`sawtooth`,s.frequency.value=J*Y(n),s.detune.value=o+r*3,s.connect(this.gain(.19/Math.sqrt(r+1),a)),this.run(s,e,e+t+.02)}})}shriek(e,t,n){[0,1,2.4,6].forEach((r,i)=>this.voice({type:`sawtooth`,at:e,until:t,pitch:1174.7*Y(r),glide:[[e,1174.7*Y(r-.6)],[t,1174.7*Y(r+.5)]],detune:i*11,pan:i/1.5-1,level:[[e,0],[e+.015,n],[e+(t-e)*.5,n*.55],[t,0]],lowpass:[[e,5200],[t,2600]],hall:.35}))}voice(e){if(e.until<=this.from)return;let{context:t}=this,n=t.createOscillator();n.type=e.type??`sine`,n.frequency.value=e.pitch,e.glide&&this.keys(n.frequency,e.glide,!0),n.detune.value=e.detune??0;let r=this.gain(0);this.keys(r.gain,e.level);let i=n;if(e.lowpass){let r=t.createBiquadFilter();r.type=`lowpass`,this.keys(r.frequency,e.lowpass,!0),i=n.connect(r)}i.connect(r),this.route(r,this.gates[this.section],e.pan??0,e.hall??0,0),this.run(n,e.at,e.until+.02)}sound(e,t){if(t.at<this.from)return;let n=this.context.createBufferSource();n.buffer=this.sounds[e],n.playbackRate.value=t.rate??1;let r=this.gain(t.level);if(t.lowpass){let e=this.context.createBiquadFilter();e.type=`lowpass`,e.frequency.value=t.lowpass,n.connect(e).connect(r)}else n.connect(r);this.route(r,this.effectGates[this.section],t.pan??0,t.hall??0,t.room??0),this.run(n,t.at)}bed(e,t,n,r,i,a,o,s=0,c){let l=this.context.createBufferSource();l.buffer=this.sounds[e],l.loop=!0,l.loopStart=Re,l.loopEnd=this.sounds[e].duration;let u=this.context.createBiquadFilter();u.type=i,u.frequency.value=a,u.Q.value=o,c&&this.keys(u.frequency,c,!0);let d=this.gain(0);this.keys(d.gain,r),l.connect(u).connect(d),this.route(d,this.effectGates[this.section],s,0,0),this.run(l,t,n+.02)}route(e,t,n,r,i){let a=e;if(Math.abs(n)>.01&&typeof this.context.createStereoPanner==`function`){let t=this.context.createStereoPanner();t.pan.value=Math.max(-1,Math.min(1,n)),a=e.connect(t)}a.connect(t),r>0&&a.connect(this.gain(r,this.hallInput())),i>0&&a.connect(this.gain(i,this.roomInput()))}wet=new Map;hallInput(){return this.wetInput(`hall`,this.hall,this.gates)}roomInput(){return this.wetInput(`room`,this.room,this.effectGates)}wetInput(e,t,n){let r=`${e}${this.section}`,i=this.wet.get(r);if(!i){i=this.gain(1);let e=this.context.createConvolver();e.normalize=!1,e.buffer=t.buffer,i.connect(e).connect(n[this.section]),this.wet.set(r,i)}return i}close(e,t,n){for(let r of[this.gates[e],this.effectGates[e]])r.gain.setValueAtTime(1,this.when(t-n)),r.gain.linearRampToValueAtTime(0,this.when(t))}run(e,t,n){n!==void 0&&n<=this.from||(e.start(this.when(t)),n!==void 0&&e.stop(this.when(n)),this.sources.push(e))}when(e){return Math.max(0,this.start+e)}gain(e,t){let n=this.context.createGain();return n.gain.value=e,t&&n.connect(t),n}keys(e,t,n=!1){t.forEach(([t,r],i)=>{let a=this.when(t);i===0?e.setValueAtTime(r,a):n?e.exponentialRampToValueAtTime(Math.max(.001,r),a):e.linearRampToValueAtTime(r,a)})}reverb(e,t,n){let r=this.context.createConvolver(),i=[I(501),I(907)],a=[0,0];r.normalize=!1;let o=ze(this.context.sampleRate,e,2,(n,r)=>{let o=n/e,s=.25+o*.68;return a[r]=a[r]*s+(i[r]()*2-1)*(1-s),a[r]*Math.exp(-o*t*2.6)*Math.min(1,n*90)*(1-o)});for(let e=0;e<2;e+=1){let t=o.getChannelData(e),r=Math.sqrt(t.reduce((e,t)=>e+t*t,0));for(let e=0;e<t.length;e+=1)t[e]*=n/r}return r.buffer=o,r}},xt=21,St=13,X=(e,t,n,r)=>e.fillRect(t,n,r,St),Ct=(e,t,n=0,r=100)=>e.fillRect(t-xt/2,n,xt,r-n),wt=(e,t,n)=>{e.lineWidth=t,e.beginPath(),n(),e.stroke()},Tt=(e,t,n,r,i)=>{let a=(n+r)/2,o=(r-n)/2,s=i-o*.86;e.beginPath(),e.moveTo(t,n),e.lineTo(s,n),e.ellipse(s,a,i-s,o,0,-Math.PI/2,Math.PI/2),e.lineTo(t,r),e.closePath(),e.moveTo(t,n+St),e.lineTo(t,r-St),e.lineTo(s-4,r-St),e.ellipse(s-4,a,i-s-xt+4,o-St,0,Math.PI/2,-Math.PI/2,!0),e.closePath(),e.fill(`evenodd`)},Et={R:{width:84,draw:e=>{Ct(e,23),X(e,2,0,34),X(e,2,87,44),Tt(e,20,0,58,78),e.beginPath(),e.moveTo(40,50),e.lineTo(64,50),e.lineTo(84,100),e.lineTo(60,100),e.fill(),X(e,60,87,26)}},E:{width:76,draw:e=>{Ct(e,23),X(e,2,0,70),X(e,2,87,72),X(e,20,43,36),e.fillRect(60,0,12,30),e.fillRect(62,68,12,32),e.fillRect(48,34,10,31)}},D:{width:84,draw:e=>{Ct(e,23),X(e,2,0,38),X(e,2,87,38),Tt(e,20,0,100,82)}},L:{width:74,draw:e=>{Ct(e,25),X(e,2,0,46),X(e,2,87,70),e.fillRect(60,62,12,38)}},G:{width:86,draw:e=>{wt(e,xt,()=>e.ellipse(44,50,32,40,0,-Math.PI*.3,-Math.PI*1.7,!0)),e.fillRect(60,56,xt,41),X(e,46,52,40),e.fillRect(62,2,11,30)}},V:{width:88,draw:e=>{e.beginPath(),e.moveTo(10,0),e.lineTo(34,0),e.lineTo(48,66),e.lineTo(60,0),e.lineTo(78,0),e.lineTo(56,100),e.lineTo(36,100),e.fill(),X(e,0,0,42),X(e,52,0,36)}},Y:{width:86,draw:e=>{e.beginPath(),e.moveTo(8,0),e.lineTo(32,0),e.lineTo(45,36),e.lineTo(58,0),e.lineTo(76,0),e.lineTo(54,60),e.lineTo(33,60),e.fill(),Ct(e,43,48),X(e,0,0,40),X(e,50,0,36),X(e,22,87,42)}},O:{width:88,draw:e=>wt(e,xt,()=>e.ellipse(44,50,32,41,0,0,Math.PI*2))},S:{width:76,draw:e=>{wt(e,xt-3,()=>{e.moveTo(64,30),e.bezierCurveTo(60,2,12,2,13,28),e.bezierCurveTo(14,54,64,44,64,72),e.bezierCurveTo(64,100,14,98,11,68)}),e.fillRect(60,2,10,32),e.fillRect(5,66,10,32)}},M:{width:104,draw:e=>{Ct(e,21),Ct(e,83),e.beginPath(),e.moveTo(10,0),e.lineTo(34,0),e.lineTo(52,46),e.lineTo(70,0),e.lineTo(94,0),e.lineTo(60,78),e.lineTo(44,78),e.fill(),X(e,0,0,32),X(e,72,0,32),X(e,0,87,42),X(e,62,87,42)}},U:{width:88,draw:e=>{wt(e,xt,()=>{e.moveTo(21,0),e.lineTo(21,62),e.bezierCurveTo(21,98,67,98,67,62),e.lineTo(67,0)}),X(e,2,0,38),X(e,50,0,36)}},T:{width:82,draw:e=>{Ct(e,41),X(e,3,0,76),e.fillRect(3,0,12,34),e.fillRect(67,0,12,34),X(e,19,87,44)}},B:{width:80,draw:e=>{Ct(e,23),X(e,2,0,36),X(e,2,87,36),Tt(e,20,0,54,72),Tt(e,20,46,100,78)}},A:{width:92,draw:e=>{e.beginPath(),e.moveTo(34,0),e.lineTo(58,0),e.lineTo(84,100),e.lineTo(60,100),e.lineTo(43,28),e.lineTo(28,100),e.lineTo(10,100),e.fill(),X(e,24,58,44),X(e,22,0,32),X(e,0,87,38),X(e,52,87,40)}},J:{width:72,draw:e=>{wt(e,xt,()=>{e.moveTo(49,0),e.lineTo(49,66),e.bezierCurveTo(49,98,14,98,13,66)}),X(e,28,0,42)}}," ":{width:46,draw:()=>void 0}},Dt=7;function Ot(e){return[...e].reduce((e,t)=>e+(Et[t]?.width??0)+Dt,-7)}function kt(e,t,n,r,i,a){e.save(),e.translate(n,r),e.scale(i/100,i/100),e.fillStyle=a,e.strokeStyle=a,e.lineCap=`butt`,e.lineJoin=`miter`;for(let n of t){let t=Et[n];t&&(t.draw(e),e.translate(t.width+Dt,0))}e.restore()}var At=`
  uniform float time;
  uniform float flash;
  uniform vec2 strike;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float clouds(vec2 p) {
    float sum = 0.0; float scale = 0.5;
    for (int i = 0; i < 5; i++) { sum += noise(p) * scale; p = p * 2.03 + vec2(1.7, -0.6); scale *= 0.5; }
    return sum;
  }
  void main() {
    vec2 p = vUv * vec2(7.0, 3.4);
    p.x += time * 0.035;
    vec2 warp = vec2(clouds(p * 0.7 + time * 0.012), clouds(p * 0.7 + 9.0));
    float mass = clouds(p + warp * 2.2);
    float folds = clouds(p * 2.1 + warp * 3.0 + 4.0);
    float body = smoothstep(0.32, 0.72, mass);
    float edge = smoothstep(0.11, 0.0, abs(mass - 0.5 + (folds - 0.5) * 0.3)) * 0.6;
    float low = exp(-max(0.0, vUv.y - 0.08) * 5.5);
    vec3 color = mix(vec3(0.012, 0.03, 0.038), vec3(0.034, 0.044, 0.05), body);
    color += vec3(0.02, 0.13, 0.16) * low * (1.25 - body * 0.75);
    color += vec3(0.04, 0.062, 0.07) * edge * (0.5 + low);
    float reach = exp(-length((vUv - strike) * vec2(2.4, 1.5)) * 2.6);
    color += vec3(0.62, 0.86, 1.0) * flash * (0.08 + reach * 1.5) * (0.12 + 0.9 * (1.0 - body) + edge * 0.5);
    gl_FragColor = vec4(color, 1.0);
  }`,jt=5,Mt=15,Nt=3,Pt=3.7,Ft=-22;function It(){let t=I(93),n=[],r=(e,i,a,o,s)=>{let c=e,l=i;for(;l>a;){let e=c+(t()-.5)*7+s,i=l-2.5-t()*3.5;n.push(c-o,l,0,c+o,l,0,e-o,i,0,c+o,l,0,e+o,i,0,e-o,i,0),o>.2&&t()>.74&&r(e,i,i-12-t()*14,o*.45,(t()-.5)*5),c=e,l=i}};r(-46,74,4,.34,.4);let i=new O;return i.setAttribute(`position`,new h(new Float32Array(n),3)),new e(i,new S({color:new b(5,6.5,8),fog:!1,transparent:!0,blending:2,side:2}))}function Lt(e){let t=I(17),n=new Float32Array(e*2*4);for(let r=0;r<e;r+=1){let e=t(),i=t(),a=t(),o=.8+t()*.4;n.set([e,i,a,o,e,i,a,-o],r*8)}let i=new O;i.setAttribute(`position`,new h(new Float32Array(e*6),3)),i.setAttribute(`seed`,new h(n,4));let a=new r(i,new C({transparent:!0,depthWrite:!1,blending:2,uniforms:{time:{value:0},flash:{value:0},lamp:{value:[-14.1,6.6,9]},center:{value:[0,0,0]}},vertexShader:`
      attribute vec4 seed;
      uniform float time;
      uniform float flash;
      uniform vec3 lamp;
      uniform vec3 center;
      varying float vLight;
      void main() {
        float speed = abs(seed.w);
        vec3 box = vec3(34.0, 13.0, 34.0);
        float y = fract(seed.y - time * speed * 1.25);
        vec3 p = vec3((seed.x - 0.5) * box.x, y * box.y, -seed.z * box.z) + vec3(center.x, -0.4, center.z);
        p.x += y * 1.1;
        if (seed.w < 0.0) p += vec3(0.055, 0.62, 0.0) * speed;
        float near = exp(-distance(p, lamp) * 0.42);
        vLight = 0.03 + near * 0.8 + flash * 0.1;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,fragmentShader:`
      varying float vLight;
      void main() { gl_FragColor = vec4(vec3(0.62, 0.8, 0.88) * vLight, 1.0); }`}));return a.frustumCulled=!1,a}function Rt(t){let r=new n,i=Mt*Nt,a=19.9,o=R(t.concrete,9279638),s=R(t.steel,4936792);B(r,R(void 0,197894),[i-.6,a-.4,13],[0,a/2,-7.3]);let c=H(Mt*16,jt*16,e=>{let t=I(5);for(let n=0;n<jt;n+=1)for(let r=0;r<Mt;r+=1){let i=16+t()*20;e.fillStyle=`rgb(${i*.35},${i*.85},${i})`,e.fillRect(r*16,n*16,16,16),e.fillStyle=`rgba(150,190,200,${.05+t()*.1})`,e.fillRect(r*16+2,n*16+2,5+t()*8,7),t()>.55&&(e.fillStyle=`rgba(2,4,5,.8)`,e.fillRect(r*16,n*16,16,3+Math.floor(t()*9)))}e.fillStyle=`#7a1018`,e.fillRect(54,53,3,2),e.fillRect(217,21,3,2)});z(r,new e(new w(i-.6,jt*Pt),new S({map:c,color:9413288})),0,jt*Pt/2,-.7);let l=new d,u=new j(De(i,1.15,.9),o,6);for(let e=0;e<=jt;e+=1)u.setMatrixAt(e,l.makeTranslation(0,e*Pt+(e===0?.3:0),-.35));let f=new j(De(.42,a-.6,.7),o,16);for(let e=0;e<=Mt;e+=1)f.setMatrixAt(e,l.makeTranslation(-45/2+e*Nt,a/2-.3,-.3));let p=new j(new w(.07,jt*Pt),new S({color:329480}),Mt);for(let e=0;e<Mt;e+=1)p.setMatrixAt(e,l.makeTranslation(-45/2+(e+.5)*Nt,jt*Pt/2,-.6));return r.add(u,f,p),B(r,o,[45.8,1.7,1.5],[0,a-.2,-.3]),B(r,R(void 0,9180704,1179907),[45.84,.34,1.52],[0,a-.55,-.3]),B(r,s,[6,2.6,5],[-12,21.7,-6]),B(r,s,[3.4,1.8,3],[-4,21.299999999999997,-7]),B(r,s,[.16,9,.16],[-13.5,26.9,-6]),B(r,R(void 0,7148057,655361),[8.4,.42,3.6],[4.5,3.5,1.6]),[-3.7,3.7].forEach(e=>B(r,s,[.18,3.4,.18],[4.5+e,1.7,3.1])),z(r,new e(new w(6.6,3),new S({color:395530})),4.5,1.6,.12),r}function zt(){let t=new n,r=new ce;r.moveTo(-2.2,.35),[[-2.25,.85],[-1.9,1],[-1.15,1.05],[-.55,1.5],[.75,1.52],[1.45,1.08],[2.1,.98],[2.25,.7],[2.2,.35]].forEach(([e,t])=>r.lineTo(e,t)),z(t,new e(new re(r,{depth:1.7,bevelEnabled:!0,bevelSize:.07,bevelThickness:.07,bevelSegments:1}),R(void 0,2830902)),0,0,-.85);let i=new m(.34,.34,.24,12);i.rotateX(Math.PI/2);for(let n of[-1.35,1.4])for(let r of[-.86,.86])z(t,new e(i,R(void 0,526602)),n,.34,r);return z(t,new e(new w(1.7,.34),new S({color:1055004})),.12,1.27,.94),t}function Bt(t){let n=new x;n.fog=new c(330767,.0115);let r=new de(30,2.39,.1,400),i=z(n,new e(new w(420,150),new C({uniforms:{time:{value:0},flash:{value:0},strike:{value:[.36,.34]}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:At})),0,62,-170),a=z(n,It(),0,0,-150),o=z(n,new e(new w(104,95),new S({map:t.engine,color:264459,transparent:!0,fog:!1,depthWrite:!1})),-63,42,-165),s=z(n,V(new b(1,.05,.06),20,0),-63,41,-160),l=z(n,Rt(t),7,0,Ft),u=R(t.concrete,2567470);B(n,u,[24,8,12],[-32,4,-34]),B(n,u,[30,12,14],[56,6,-44]),B(n,u,[60,6,10],[-58,3,-76]);let d=12.950000000000001,f=z(l,new e(new w(Nt-.5,Pt-1.2),new S({map:H(32,32,e=>{e.fillStyle=`#ffdf9e`,e.fillRect(0,0,32,32),e.fillStyle=`rgba(120,70,20,.55)`;for(let t=0;t<15;t+=2)e.fillRect(0,t,32,1);e.fillStyle=`#3a2410`,e.fillRect(15,0,1,32),e.fillRect(20,21,9,11),e.fillRect(5,25,7,7)}),color:new b(1.5,1.2,.78),fog:!1})),-6,d,-.55),p=z(l,V(new b(1,.62,.26),9,.2),-6,d,.8),h=z(l,new k(16760944,26,14),-6,d,1.6),g=z(l,new e(new w(4.6,4.6),new S({map:H(64,64,e=>Ne(e,0,0,64,`#ffffff`)),color:new b(2.4,.16,.2),transparent:!0,fog:!1,side:2})),17,23.099999999999998,.4);B(l,R(void 0,1316890),[.2,2,.2],[15.4,20.5,.3]),B(l,R(void 0,1316890),[.2,2,.2],[18.6,20.5,.3]);let _=z(l,V(new b(1,.06,.08),20,.3),17,23.099999999999998,.9),v=z(l,new k(16719920,60,26),17,21.9,3),y=z(l,V(new b(1,.1,.08),4.6,1),-13.5,31.5,-6);B(n,R(t.asphalt,3160123),[160,.1,110],[0,-.06,-18],3);let ee=new S({color:3356986});for(let t=0;t<12;t+=1){let r=z(n,new e(new w(.13,5.4),ee),-20+t*3.1,.003,7.4);r.rotation.x=-Math.PI/2}let te=Me(150,90,{ripple:1,strength:2.3,tone:14083306,puddles:.85});z(n,te.mesh,0,.012,-14);let ne=z(n,zt(),-9.4,0,8.2);ne.rotation.y=.32;let re=R(t.steel,1777956),E=[-15,6.6,9];for(let[t,r,i]of[[E[0],E[2],!0],[17,-4,!1],[-29,-10,!1],[37,-9,!1]])z(n,new e(new m(.07,.11,7,6),re),t,3.5,r),B(n,re,[1.5,.12,.3],[t+.6,7,r]),i&&(z(n,new e(new w(.9,.22),new S({color:new b(5,6,6),side:2})),t+.9,6.92,r).rotation.x=Math.PI/2);let D=new b(.62,.86,.95),ie=z(n,new T(11131110,260,30,.74,.8,1.6),E[0]+.9,6.9,E[2]);ie.target.position.set(E[0]+1.1,0,E[2]-.2),n.add(ie.target);let ae=z(n,V(D,7,.55),E[0]+.9,6.85,E[2]),O=z(n,new e(new se(4.4,6.9,24,1,!0),je(D,.085)),E[0]+.9,3.45,E[2]),ce=new S({map:H(96,96,e=>{let t=I(31);e.fillStyle=`#ffffff`,e.fillRect(46,48,4,48);for(let n=0;n<260;n+=1){let n=t()*Math.PI*2,r=Math.sqrt(t())*36,i=3+t()*6;e.fillRect(48+Math.cos(n)*r*.95-i/2,40+Math.sin(n)*r-i/2,i,i*.7)}}),color:264202,alphaTest:.5,side:2});for(let[t,r,i]of[[-19,-17,9],[-25,-19,11],[-33,-15,10],[33,-18,11],[38,-15,9],[-14.6,-19.5,6]])z(n,new e(new w(i,i),ce),t,i/2-.1,r);let A=Lt(1900);n.add(A);let le=z(n,new oe(7313317,.5)),ue=z(n,new fe(8366520,1),-34,30,34),pe=z(n,new fe(13626111,0),-50,46,6);return[i,o,a].forEach(e=>{e.renderOrder=-1}),a.renderOrder=0,o.renderOrder=-1,i.renderOrder=-2,{scene:n,camera:r,pose(e,t,n,c){let l=ve(e,n.flashes),u=P.lightning[0].at,d=P.lightning[1].at,m=N(-1,14,e)*n.motion+(1-n.motion)*.5;r.position.set(-9+m*2.4+L(e,1)*.05*n.motion,1.5+m*.2+L(e,2)*.03*n.motion,38-m*11),Pe(r,38-m*3,c),r.lookAt(-1.5+m*2,4.3+m*3.1,Ft),i.material.uniforms.time.value=e,i.material.uniforms.flash.value=l,i.material.uniforms.strike.value=e<d-.5?[.39,.34]:[.31,.36],a.visible=n.flashes&&e>=u&&e<u+.34,a.material.opacity=M(e,u,7),o.visible=e>d-.2,o.material.opacity=Math.min(1,l*1.6),s.material.uniforms.strength.value=o.visible?Math.min(1,l*1.3):0,pe.intensity=l*3.4,pe.position.x=-50,le.intensity=.5+l*.7,ue.intensity=1;let b=.92+.08*Math.sin(e*47)*Math.sin(e*3.1),x=e>8.2&&e<8.9?Math.sin(e*53)>.1?1:.18:1,S=b*(n.flashes?x:1);g.material.color.setRGB(2.4*S,.16*S,.2*S),_.material.uniforms.strength.value=.3*S,v.intensity=60*S;let C=N(.1,.3,Math.sin(e*2.4));y.material.uniforms.strength.value=.15+C*1.1,p.material.uniforms.strength.value=.2,f.material.color.setRGB(1.5,1.2,.78),h.intensity=26,ae.material.uniforms.strength.value=.5+.05*Math.sin(e*31),O.material.uniforms.time.value=e,A.material.uniforms.time.value=e,A.material.uniforms.flash.value=l,A.material.uniforms.center.value=[r.position.x+2,0,r.position.z-1.5],te.uniforms.time.value=e,t.fade=be(e,[[.5,1],[3.6,0]]),t.exposure=1.5,t.bloom=.85,t.vignette=.55,t.flash=l*.015,t.flashColor=[.7,.9,1]}}}var Vt=2.7,Z=2.75,Ht=4.6,Ut=P.lampsOut.length+1,Wt=e=>-1.6-e*Ht,Gt=Wt(Ut-1)-3.2,Kt=e=>e===0?P.lastLampOut:P.lampsOut[Ut-1-e];function qt(e,t,n){let r=Kt(e);if(t>=r)return 0;let i=.95+.05*Math.sin(t*58+e);if(e===0){let e=t<P.lastLampStutter[0]?1:.72;return n?P.lastLampStutter.some(e=>t>=e&&t<e+.24)?0:e*i:e*(1-N(r-1.4,r,t))}return n&&t>r-.2&&t<r-.11?.12:i}function Jt(t){let n=new x;n.fog=new c(132101,.012);let r=new de(46,2.39,.05,90),i=-Gt+6,a=Gt/2+3,o=R(t.corridorWall,12174015),s=R(void 0,1711905);B(n,o,[.1,Z,i],[-2.7/2-.05,Z/2,a],1.38),B(n,o,[.1,Z,i],[1.4000000000000001,Z/2,a],1.38),[-1,1].forEach(e=>B(n,s,[.03,.14,i],[e*(Vt/2-.012),.07,a])),B(n,R(t.acoustic,8358537),[Vt,.1,i],[0,2.8,a],1.2),B(n,R(t.carpet,5594979),[Vt,.1,i],[0,-.05,a],1.35),B(n,o,[Vt,Z,.1],[0,Z/2,Gt],1.38);let l=Me(Vt,i,{ripple:0,strength:.85,tone:13621978,puddles:.2});z(n,l.mesh,0,.006,a);let u=new S().color.setHex(9410710);for(let r=0;r<Ut-1;r+=1){let i=Wt(r)-Ht/2,a=r%2==0?-1:1,o=new e(new w(1.14,2.16),R(t.doorOffice,u));z(n,o,a*(Vt/2-.006),1.08,i).rotation.y=-a*Math.PI/2,[-.6,.6].forEach(e=>B(n,s,[.05,2.2,.06],[a*(Vt/2-.02),1.1,i+e])),B(n,s,[.05,.06,1.26],[a*(Vt/2-.02),2.22,i]),B(n,s,[Vt,.035,.05],[0,Z-.01,i])}z(n,new e(new w(1.24,2.3),R(t.doorArchive,10134433)),0,1.15,Gt+.06);let d=z(n,new e(new w(.66,.2),new S({map:H(66,20,e=>{e.fillStyle=`#3a0407`,e.fillRect(0,0,66,20),e.fillStyle=`#ffffff`,e.font=`bold 17px "Courier New", monospace`,e.textBaseline=`middle`,e.fillText(`EXIT`,12,11)}),color:new b(2.2,.2,.22),fog:!1})),0,2.5,Gt+.07),f=z(n,V(new b(1,.07,.08),2.6,.5),0,2.45,Gt+.2),p=Array.from({length:Ut},(t,r)=>{let i=Wt(r);B(n,s,[.66,.05,1.34],[0,Z-.01,i]);let a=z(n,new e(new w(.54,1.2),new S({color:16777215,fog:!1})),0,Z-.04,i);return a.rotation.x=Math.PI/2,{index:r,tube:a,light:z(n,new k(14479337,0,9.5,1.35),0,Z-.3,i),glow:z(n,V(new b(.72,.92,.9),2.1,0),0,Z-.16,i)}}),m=[`officer`,`warden`,`counsel`,`clerk`,`subrogator`],h=I(26),g=Array.from({length:Ut-1},(e,r)=>{let i=r+1,a=Wt(i);return{index:i,light:z(n,new k(16718884,0,7,1.3),i%2?1.05:-1.05,2.25,a-1.5),glow:z(n,V(new b(1,.06,.07),1.7,0),i%2?1.18:-1.18,2.3,a-1.5),figures:(i%2?[-.82,.06,.84]:[-.42,.5]).map((e,r)=>{let o=m[(i*2+r)%m.length],s=ke(t[o],1.86+h()*.22,3882816,!0);return z(n,s,e+(h()-.5)*.14,0,a+.3+h()*.9)})}}),_=z(n,ke(t.officer,2.08,2106922,!0),.06,0,-6),v=z(n,new oe(6258052,.1));return{scene:n,camera:r,pose(e,t,n,i){let a=N(38.4,41.9,e),o=(1-N(41.2,41.9,e))*n.motion,s=N(43.6,47.2,e)*n.motion,c=Math.sin((e-39)*Math.PI*1.75),u=1-Math.min(1,i/2.39);r.position.set(c*.022*o+L(e,9)*.02*n.motion,1.56+Math.abs(c)*.034*o+L(e,8)*.012*n.motion,2.7-a*2.1*n.motion+s*2.5),Pe(r,47-s*17+u*6,i),r.lookAt(r.position.x*.4+L(e,10)*.05*n.motion,1.4,Gt),r.rotation.z+=s*.012,p.forEach(({index:t,tube:r,light:i,glow:a})=>{let o=qt(t,e,n.flashes);r.material.color.setRGB(.02+o*2.5,.025+o*2.9,.03+o*2.8),i.intensity=o*2.9,a.material.uniforms.strength.value=o*.26}),g.forEach(({index:t,light:n,glow:r,figures:i})=>{let a=e-Kt(t),o=N(.22,.62,a)*(1-N(P.lastLampOut-.06,P.lastLampOut,e));n.intensity=o*1.5,r.material.uniforms.strength.value=o*.5,i.forEach(e=>{e.visible=a>.2})});let[m,h,y]=P.lastLampStutter;_.visible=e>m+.12,_.position.z=e<h+.12?-4.1:e<y+.12?-1.7:.95,_.position.x=e<h+.12?.34:e<y+.12?-.2:.1,l.uniforms.time.value=e;let b=e>=P.lastLampOut;v.intensity=b?0:.1;let x=+!b;d.visible=!b,f.material.uniforms.strength.value=.5*x,t.exposure=1.18,t.bloom=.7,t.vignette=.75,t.split=.02+s*.05,t.grain=.05+s*.02,t.fade=b?1:be(e,[[39,.6],[39.5,0]]),t.shake=P.lampsOut.reduce((t,n)=>t+M(e,n,9)*.16,0)}}}var Yt=2,Xt=.872;function Zt(){let e=I(64),t=[{x:.15,z:-4.2,at:P.eyes[0],size:1},{x:-2.3,z:-5.6,at:P.eyes[1],size:1.03},{x:2.7,z:-6.3,at:P.eyes[2],size:.98},{x:-5,z:-7.8,at:P.eyes[3],size:1},{x:4.9,z:-8.4,at:P.eyes[3]+.12,size:1.02}];for(let n=0;n<30;n+=1){let r=-9.5-n*2.5,i=13+Math.floor(n*2.2);for(let a=0;a<i;a+=1){let o=(a-(i-1)/2)*2.45+(e()-.5)*1.1;t.push({x:o,z:r+(e()-.5)*1.4,at:P.eyesFlood+n*.05+Math.abs(o)*.012+e()*.16,size:.95+e()*.12})}}return t}function Qt(t){let n=new x;n.fog=new c(66051,.02);let r=new de(34,2.39,.05,160),i=Zt();B(n,R(t.carpet,5002585),[150,.1,120],[0,-.05,-40],2);let a=Me(150,110,{ripple:0,strength:1.1,tone:12175048,puddles:.25});z(n,a.mesh,0,.008,-40);let s=t.warden.image,l=new w(Yt*s.width/s.height,Yt);l.translate(0,Yt/2,0);let u=new o(new Float32Array(i.length),1);u.setUsage(f),l.setAttribute(`power`,u);let p={value:0},m=new j(l,new C({uniforms:{map:{value:t.warden},alert:p},vertexShader:`
      attribute float power;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vUv = uv;
        vPower = power;
        vec4 view = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }`,fragmentShader:`
      uniform sampler2D map;
      uniform float alert;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vec4 texel = texture2D(map, vUv);
        if (texel.a < 0.5) discard;
        vec2 toFace = (vUv - vec2(0.5, ${Xt})) * vec2(0.8, 1.3);
        float spill = exp(-length(toFace) * 5.2) * 1.5 + 0.05;
        vec3 cold = mix(vec3(1.0, 0.9, 0.72), vec3(1.0, 0.05, 0.06), alert);
        vec3 color = texel.rgb * cold * spill * vPower;
        gl_FragColor = vec4(color * exp(-vDepth * 0.03), 1.0);
      }`}),i.length),h=new w(1,1);h.setAttribute(`power`,u);let g=new j(h,new C({transparent:!0,depthWrite:!1,blending:2,uniforms:{alert:p},vertexShader:`
      attribute float power;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        vUv = uv;
        vPower = power;
        vec4 center = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vDepth = -center.z;
        center.z += 0.12;
        center.xy += position.xy * (1.15 + vDepth * 0.012);
        gl_Position = projectionMatrix * center;
      }`,fragmentShader:`
      uniform float alert;
      varying vec2 vUv;
      varying float vPower;
      varying float vDepth;
      void main() {
        float d = length(vUv - 0.5) * 2.0;
        float glow = pow(max(0.0, 1.0 - d), 3.0) * 0.55 + smoothstep(0.17, 0.1, d) * 5.0;
        vec3 color = mix(vec3(1.0, 0.9, 0.72), vec3(1.0, 0.06, 0.07), alert);
        gl_FragColor = vec4(color * glow * vPower * exp(-vDepth * 0.017), 1.0);
      }`}),i.length),_=new d;i.forEach(({x:e,z:t,size:n},r)=>{m.setMatrixAt(r,_.makeScale(n,n,n).setPosition(e,0,t)),g.setMatrixAt(r,_.makeScale(1,1,1).setPosition(e,Yt*Xt*n,t+.02))}),m.frustumCulled=!1,g.frustumCulled=!1,n.add(m,g);let v=i.slice(0,5).map(({x:e,z:t})=>z(n,new k(16769712,0,6.5,1.4),e,1.5,t+.8)),y=z(n,new oe(16769712,0)),T=z(n,new e(new w(400,100),new S({color:0,fog:!1})),0,0,-120);T.renderOrder=-1;let ee=new b(16769712),te=new b(16717856);return{scene:n,camera:r,pose(e,t,n,o){let s=u.array;i.forEach(({at:t},r)=>{let i=e-t,a=n.flashes&&i>.05&&i<.11?.15:1;s[r]=i<=0?0:a*(1+(n.flashes?.8*Math.exp(-i*9):0))*Math.min(1,i*24)}),u.needsUpdate=!0;let c=N(P.eyesRed,P.eyesRed+.07,e);p.value=c,v.forEach((e,t)=>{e.intensity=s[t]*1.5,e.color.copy(ee).lerp(te,c)});let l=N(P.eyesFlood,P.eyesFlood+1.7,e);y.intensity=l*.12,y.color.copy(ee).lerp(te,c);let d=N(55.2,58.6,e)*n.motion,f=N(51.8,55.4,e)*n.motion;r.position.set(.1+L(e,12)*.03*n.motion,1.62+d*2.5+L(e,13)*.02*n.motion,1.6-f*.5+d*1.6),Pe(r,34+d*9,o),r.lookAt(.1,1.42-d*.3,-14-d*6),a.uniforms.time.value=e,t.exposure=1.25,t.bloom=.9,t.vignette=.7,t.grain=.055,t.shake=M(e,P.eyesRed,5)*.5+N(58.2,59,e)*.7,t.fade=be(e,[[52.2,1],[52.5,0]]),t.split=.02+N(58.3,59,e)*.2}}}var $t=59,en=70,Q=11,tn=34,nn=(()=>{let e=[0];for(let t=1;t<=(en-$t)*60;t+=1){let n=be($t+t/60,[[59,0],[59.5,3],[61.8,46],[63.4,46],[66.4,15],[68,6],[70,11]]);e.push(e[t-1]+n/60)}return t=>{let n=_e((t-$t)/(en-$t))*(e.length-1),r=Math.min(e.length-2,Math.floor(n));return F(e[r],e[r+1],n-r)}})(),rn=3-nn(en)-9.5,an=`
  uniform float time;
  uniform float open;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    vec2 ring = vec2(cos(a), sin(a));
    float fibre = noise(ring * 9.0 + r * 1.4 - time * 0.3) * 0.6 + noise(ring * 24.0 + r * 3.0) * 0.4;
    float cells = noise(p * 7.0 + time * 0.8);
    float pupil = smoothstep(0.2 + open * 0.06, 0.3 + open * 0.1, r);
    vec3 color = mix(vec3(0.5, 0.012, 0.02), vec3(2.6, 0.24, 0.12), pow(fibre, 1.6)) * (0.5 + cells * 0.7);
    color += vec3(3.4, 0.9, 0.35) * exp(-abs(r - 0.34 - open * 0.08) * 15.0) * (0.5 + 0.5 * fibre);
    color *= pupil * 0.98 + 0.02;
    color += vec3(5.0, 2.4, 1.5) * exp(-r * 15.0) * smoothstep(0.55, 1.0, open);
    color *= smoothstep(1.0, 0.86, r);
    gl_FragColor = vec4(color * (0.6 + open * 1.1), 1.0);
  }`,on=[{wall:`drywall`,tint:7306624,lamp:10475234},{wall:`archive`,tint:8221536,lamp:14861450},{wall:`paper`,tint:10130570,lamp:14210244},{wall:`vault`,tint:10521186,lamp:15247690},{wall:`brass`,tint:11901544,lamp:16753978},{wall:`brass`,tint:10517592,lamp:16738874},{wall:`vault`,tint:9263944,lamp:16726574},{wall:`wax`,tint:8145480,lamp:16719912},{wall:`wax`,tint:6961720,lamp:16719912}];function sn(r){let i=new x,a=new c(461067,.02);i.fog=a;let o=new de(62,2.39,.1,260),s=I(303),f=3-rn;for(let t=0;t*tn<f+20;t+=1){let{wall:n,tint:a}=on[Math.min(on.length-1,t)],o=R(r[n],a),s=-t*tn-tn/2;for(let t=0;t<4;t+=1){let n=new e(Oe(Q*2,tn,3.2),o),r=t*Math.PI/2;z(i,n,Math.sin(r)*Q,s,Math.cos(r)*Q).rotation.y=r+Math.PI}}let h=new d,g=new u,_=new te,v=new t,y=new u(1,1,1),T=(e,t,n,r,i,a=0,o=0,s=0,c=1,l=1,u=1)=>{e.setMatrixAt(t,h.compose(g.set(n,r,i),_.setFromEuler(v.set(a,o,s)),y.set(c,l,u)))},ee=new j(De(Q*2,.5,2.2,2.4),R(r.concrete,7436922),72),E=0;for(let e=0;e<18;e+=1)for(let t=0;t<4;t+=1){let n=t*Math.PI/2,r=Q-.4-s()*.9;T(ee,E,Math.sin(n)*r,-3-e*5.6,Math.cos(n)*r,0,n,(s()-.5)*.02),E+=1}i.add(ee);let D=new j(De(1.5,1.05,2,1.5),R(r.steel,9148315),420);for(let e=0;e<420;e+=1){let t=Math.floor(s()*4)*Math.PI/2,n=(s()-.5)*Q*1.9,r=Q-s()*s()*2.6;T(D,e,Math.sin(t)*r+Math.cos(t)*n,-8-s()*(f-40),Math.cos(t)*r-Math.sin(t)*n,0,t,0,.7+s()*.9,.6+s()*1.4,.6+s()*.9)}i.add(D);let ie=new j(De(1.6,5,1.6,1.4),R(r.bone,11117974),90);for(let e=0;e<90;e+=1){let t=Math.floor(s()*4)*Math.PI/2,n=(s()-.5)*Q*1.8;T(ie,e,Math.sin(t)*(Q-1.2)+Math.cos(t)*n,-44-s()*(f-90),Math.cos(t)*(Q-1.2)-Math.sin(t)*n,(s()-.5)*.16,t,(s()-.5)*.16,.8+s()*.7,.5+s(),.8+s()*.7)}i.add(ie);let ae=R(r.vault,10258007),O=R(void 0,5522730);for(let e=0;e<13;e+=1){let t=z(i,new n,0,-24-e*15.5-s()*5,0);t.rotation.y=s()*Math.PI;let r=(e%2?1:-1)*(3.6+s()*3);B(t,ae,[Q*2.9,.3,1.5],[0,0,r],1.8),[-.7,.7].forEach(e=>{B(t,O,[Q*2.9,.08,.08],[0,1.05,r+e]);for(let n=-6;n<=6;n+=1)B(t,O,[.07,1,.07],[n*2.1,.55,r+e])})}let se=R(r.wax,13186108,2360069);for(let t=0;t<11;t+=1){let t=s()*Math.PI*2,n=Q-.9-s()*1.2,r=.13+s()*.24;z(i,new e(new m(r,r,f-30,7,1,!0),se),Math.max(-10.5,Math.min(Q-.5,Math.cos(t)*n*1.25)),-30-(f-30)/2,Math.max(-10.5,Math.min(Q-.5,Math.sin(t)*n*1.25)))}on.forEach(({lamp:e},t)=>{for(let n=0;n<5;n+=1){let n=Math.floor(s()*4)*Math.PI/2,r=(s()-.5)*Q*1.6;z(i,V(new b(e),3.2+s()*2,.55),Math.sin(n)*(Q-.8)+Math.cos(n)*r,-t*tn-5-s()*26,Math.cos(n)*(Q-.8)-Math.sin(n)*r)}});let A=z(i,new n,0,rn,0),le=R(r.brass,14203e3,1182210),fe=R(void 0,13081160,1313538),pe=R(r.vault,9337944),me=[{inner:3.5,outer:4.5,y:.5,teeth:24,turn:.34},{inner:4.8,outer:6.1,y:1.1,teeth:32,turn:-.22},{inner:6.5,outer:8,y:2,teeth:44,turn:.15},{inner:8.4,outer:10.4,y:3.2,teeth:56,turn:-.1},{inner:10.8,outer:14,y:4.8,teeth:64,turn:.06}].map(({inner:t,outer:r,y:i,teeth:a,turn:o},s)=>{let c=z(A,new n,0,i,0),u=new p([new l(t,-.4),new l(t,.16),new l(t+.16,.26),new l(r-.16,.26),new l(r,.16),new l(r,-.4)],72),d=u.getAttribute(`uv`);for(let e=0;e<d.count;e+=1)d.setXY(e,d.getX(e)*Math.round(t*1.7),d.getY(e)*1.2);let f=new e(u,s%2?pe:le);f.material.side=2,c.add(f);let m=new j(new ne(.2,.34,.5),fe,a);for(let e=0;e<a;e+=1){let t=e/a*Math.PI*2,n=e%4==0?1.5:1;T(m,e,Math.sin(t)*(r-.3),.3,Math.cos(t)*(r-.3),0,t,0,1,1,n)}c.add(m);for(let e=0;e<3+s;e+=1){let n=e/(3+s)*Math.PI*2,i=B(c,fe,[.34,.22,r-t+.8],[Math.sin(n)*(t+r)/2,.3,Math.cos(n)*(t+r)/2]);i.rotation.y=n}return{dial:c,turn:o}}),he=z(A,new e(new w(7.4,7.4),new C({uniforms:{time:{value:0},open:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:an})),0,-.5,0);he.rotation.x=-Math.PI/2;let ge=new ce;ge.moveTo(0,0),ge.quadraticCurveTo(-2.2,-.4,-3.75,-2.35),ge.quadraticCurveTo(-3,-3,-2.2,-3.3),ge.quadraticCurveTo(-1.4,-1.6,.95,-1.25),ge.lineTo(0,0);let ve=new re(ge,{depth:.03,bevelEnabled:!0,bevelSize:.025,bevelThickness:.02,bevelSegments:1});ve.rotateX(Math.PI/2);let ye=R(r.steel,9405544,656642),xe=Array.from({length:9},(t,r)=>{let i=r/9*Math.PI*2,a=z(A,new n,Math.cos(i)*3.62,.02+r*.012,Math.sin(i)*3.62);a.rotation.y=-i;let o=new e(ve,ye);return a.add(o),o}),Se=z(A,V(new b(1,.1,.07),26,.2),0,1.6,0),Ce=z(A,new k(16722464,60,60,1.25),0,5,0),we=z(A,new k(16757850,70,26,1.5),7,9,-5),Te=new j(De(2.6,.34,2.1,1.3),R(r.carpet,10134953),44),Ee=new j(De(.62,1.35,.7,1.4),R(r.steel,11056312),16),ke=Array.from({length:60},()=>({x:(s()-.5)*17,z:(s()-.5)*15,ahead:2.5+s()*15,spin:(s()-.5)*2.6,tilt:(s()-.5)*2.2,phase:s()*6,size:.5+s()*.9}));Te.frustumCulled=!1,Ee.frustumCulled=!1,i.add(Te,Ee);let Ae=new j(new w(.36,.5),new ue({color:13617851,side:2,emissive:855308}),620);Ae.frustumCulled=!1;let je=Array.from({length:620},()=>{let e=s()*Math.PI*2,t=1.4+Math.sqrt(s())*9;return{x:Math.cos(e)*t,z:Math.sin(e)*t,y:s()*70,lift:2+s()*5,a:s()*6,b:s()*6,rate:.6+s()*2.2}});i.add(Ae);let Me=z(i,new k(12180450,60,70,1.3),0,0,0),H=z(i,new k(16724e3,0,70,1.2),0,0,0),Ne=z(i,new oe(7307912,.3)),Fe=new b(660761),Ie=new b(2294532);return i.add(new e(new w(1,1),new S({visible:!1}))),{scene:i,camera:o,pose(e,t,n,r){let i=n.motion<1,s=i?f-58+(e-$t)*3.6:nn(e),c=3-s,l=_e(s/(f-20)),u=N(P.irisOpen,69.7,e),d=1-l*.75;o.position.set(L(e*1.4,21)*1.3*d*n.motion,c,L(e*1.4,22)*1.3*d*n.motion);let p=(e-$t)*.1*n.motion+N(59,62.5,e)*.5*n.motion;o.up.set(Math.sin(p),0,-Math.cos(p));let m=(1-N(59,60.1,e))*n.motion;o.lookAt(0,c-20,-m*26),Pe(o,66-l*18,r,1.9),a.color.copy(Fe).lerp(Ie,N(.25,.95,l)),a.density=F(.017,.0155,l),Me.position.set(3,c-7,-2),Me.intensity=F(210,40,l),H.position.set(0,c-42,0),H.intensity=N(.12,.7,l)*190,Ne.intensity=F(1.05,.35,l);let{uniforms:h}=he.material;h.time.value=e,h.open.value=u;let g=F(.02,1.02,N(P.irisOpen,P.irisOpen+1.1,e))+Math.sin(e*1.7)*.012;xe.forEach(e=>{e.rotation.y=-g}),me.forEach(({dial:t,turn:n})=>{t.rotation.y=(e-$t)*n*(1+u*3)}),Se.material.uniforms.strength.value=.16+u*.5,Ce.intensity=60+u*420,we.intensity=70,ke.forEach(({x:t,z:n,ahead:r,spin:i,tilt:a,phase:o,size:s},l)=>{let u=r+N(59.2,62.6,e)*(18+r*2.4),d=N(59,60.4,e);T(l<44?Te:Ee,l<44?l:l-44,t*(1-d*.12),c-u-1,n*(1-d*.12),a*d*(e-$t)+o*.02,o,i*d*(e-$t),s,s,s)}),Te.instanceMatrix.needsUpdate=!0,Ee.instanceMatrix.needsUpdate=!0,Te.visible=e<63.4&&!i,Ee.visible=Te.visible,je.forEach((t,n)=>{let r=((t.y+e*t.lift+s)%70+70)%70;T(Ae,n,t.x+Math.sin(e*t.rate+t.a)*.7,c-66+r,t.z+Math.cos(e*t.rate+t.b)*.7,t.a+e*t.rate*1.3,t.b+e*t.rate,t.a*2)}),Ae.instanceMatrix.needsUpdate=!0,t.card=P.cards.findIndex(({at:t,until:n})=>e>=t&&e<n),t.exposure=1.25,t.bloom=.8+u*.5,t.vignette=.75-u*.3,t.split=.03+N(60,62,e)*(1-N(63.5,66,e))*.24+u*.16,t.shake=(1-N(59,61,e))*.9+N(60,62,e)*(1-N(63,65,e))*.32+u*.55+P.cards.reduce((t,{at:n})=>t+M(e,n,7)*.8,0),t.flash=N(68.6,69.95,e)**2*1.5,t.flashColor=[1,.13,.09],t.fade=be(e,[[59,.5],[59.3,0]])}}}var cn=.75,ln=new b(1,.07,.08),un=`
  uniform float time;
  uniform float flash;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main() {
    vec3 color = mix(vec3(0.055, 0.2, 0.25), vec3(0.03, 0.07, 0.09), smoothstep(0.0, 0.9, vUv.y));
    float runs = 0.0;
    for (int i = 0; i < 3; i++) {
      float columns = 34.0 + float(i) * 19.0;
      float id = floor(vUv.x * columns);
      float h = hash(vec2(id, float(i)));
      float head = fract(h * 9.0 - time * (0.09 + h * 0.2));
      float trail = smoothstep(0.24, 0.0, vUv.y - head) * step(head, vUv.y);
      runs += trail * step(0.45, h) * smoothstep(0.5, 0.1, abs(fract(vUv.x * columns) - 0.5));
    }
    color *= 1.0 + runs * 0.9;
    color += vec3(0.7, 0.92, 1.0) * flash * 1.7;
    gl_FragColor = vec4(color * 1.6, 1.0);
  }`;function dn(){let t=new n,r=R(void 0,3883590),i=R(void 0,12172210),a=B(t,r,[.23,.045,.21],[0,.024,0]);a.rotation.x=.12,B(t,r,[.075,.035,.19],[-.075,.055,0]).rotation.x=.12;for(let e=0;e<4;e+=1)for(let n=0;n<3;n+=1){let r=B(t,e===3&&n!==1?R(void 0,10165286):i,[.022,.011,.017],[.012+n*.032,.057-e*.0035,-.055+e*.029]);r.rotation.x=.12}let o=new n,s=R(void 0,4541778);return B(o,s,[.036,.026,.15],[0,.028,0]),B(o,s,[.052,.036,.05],[0,.012,-.085]),B(o,s,[.052,.036,.05],[0,.012,.085]),z(t,o,-.075,.078,0).rotation.x=.12,{group:t,handset:o,lens:z(t,new e(new ee(.0095,10,8),new S({color:3147015})),.095,.066,-.082)}}function fn(){return new e(new w(.46,.46),new S({transparent:!0,map:H(96,96,e=>{e.translate(48,48),e.fillStyle=`#14191b`,e.beginPath(),e.arc(0,0,47,0,7),e.fill(),e.fillStyle=`#b9bdb4`,e.beginPath(),e.arc(0,0,41,0,7),e.fill(),e.fillStyle=`#1d2023`;for(let t=0;t<12;t+=1)e.rotate(Math.PI/6),e.fillRect(-1.5,-38,3,t%3==2?9:5);let t=(t,n,r,i)=>{e.save(),e.rotate(t),e.fillStyle=i,e.fillRect(-r/2,-n,r,n+6),e.restore()};t(3.3/12*Math.PI*2,21,5,`#1d2023`),t(18/60*Math.PI*2,33,3.4,`#1d2023`),t(Math.PI*1.72,35,1.6,`#d9232e`)}),color:4872284}))}function pn(t){let r=new x;r.fog=new c(264459,.1);let i=new de(32,2.39,.02,60),a=R(t.drywall,6911610),o=R(t.carpet,7897735),s=R(t.steel,6121324),l=R(void 0,1053718),d=B(r,o,[16,.1,16],[0,-.05,-3],1.6);d.receiveShadow=!0,B(r,a,[16,3,.1],[0,1.5,-6.6],1.6),B(r,a,[.1,3,16],[-4.6,1.5,-2],1.6),B(r,R(t.acoustic,3950153),[16,.1,16],[0,2.95,-3],1.2);let f=z(r,new e(new w(4.4,1.9),new C({uniforms:{time:{value:0},flash:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:un})),1.3,1.62,-6.52),p=R(void 0,2304814),h=new n;for(let e=0;e<26;e+=1){let t=B(h,p,[4.4,.008,.062],[0,.93-e*.073,0]);t.rotation.x=.5,t.castShadow=!0}z(r,h,1.3,1.62,-6.4),[-.9,1.3,3.5].forEach(e=>B(r,R(void 0,2107178),[.09,2,.12],[e,1.62,-6.44]));let g=z(r,new T(8835040,60,16,.62,.5,1.1),2.4,3.6,-11);g.target.position.set(.4,.2,0),g.castShadow=!0,g.shadow.mapSize.set(1024,1024),g.shadow.camera.near=3,g.shadow.camera.far=16,g.shadow.bias=-.002,r.add(g.target);let _=z(r,new e(new se(2.2,6.6,20,1,!0),je(new b(.3,.72,.82),.05)),1,1.5,-3.8);_.rotation.x=1.36;let v=R(t.acoustic,5661535),y=I(8);for(let[e,t]of[[-3.1,-3.2],[-.7,-3.7],[1.9,-3.4],[-2.2,-5.2],[.8,-5.3],[3.4,-5]])B(r,v,[1.9,1.24,.06],[e,.62,t],1.2).castShadow=!0,B(r,v,[.06,1.24,1.2],[e+.95,.62,t+.6],1.2).castShadow=!0,B(r,s,[1.7,.05,.7],[e,.74,t+.4]),B(r,l,[.42,.34,.3],[e-.3+y()*.4,.94,t+.3]).rotation.y=y()-.5;for(let e=0;e<4;e+=1){let t=z(r,new n,-3.6+e*.56,0,-1.7);B(t,s,[.5,1.32,.6],[0,.66,0],1.4).castShadow=!0;for(let n=0;n<4;n+=1){let r=e===2&&n===1?.2:0;B(t,s,[.45,.29,.03+r],[0,.19+n*.32,.31+r/2],1.4),B(t,R(void 0,10856608),[.12,.03,.02],[0,.23+n*.32,.335+r])}}let te=z(r,fn(),-1.95,2.18,-6.53),ne=z(r,ke(t.apparition,1.86,725524),.12,0,-6),re=B(r,R(t.steel,7103062),[1.9,.05,.86],[0,cn-.025,0],1.7);re.receiveShadow=!0,re.castShadow=!0,B(r,s,[.5,.7,.78],[-.66,.35,0],1.4).castShadow=!0,B(r,s,[.05,.7,.78],[.92,.35,0],1.4).castShadow=!0,B(r,l,[1.3,.5,.03],[.2,.42,-.36]);let D=dn();z(r,D.group,.42,cn,.08).rotation.y=-.32,D.group.traverse(e=>{e.castShadow=!0});let ie=z(r,new k(16719400,0,2.4,1.6),.55,.89,.06),ae=z(r,V(ln,.5,0),.5,.8200000000000001,.03),O=new n,ce=R(void 0,9277320),A=new E([new u(.47,.762,.16),new u(.6,.758,.27),new u(.655,.76,.38),new u(.668,.754,.428),new u(.67,cn-.04,.442)]);r.add(new e(new pe(A,28,.0042,6),ce));let le=new E([new u(0,0,0),new u(.004,-.1,.006),new u(-.006,-.2,.002),new u(.01,-.29,.008),new u(0,-.345,.004)]);O.add(new e(new pe(le,28,.0042,6),ce)),B(O,R(void 0,14214372,2765878),[.026,.05,.018],[0,-.37,.004]),B(O,R(void 0,13081144,4862725),[.019,.018,.0195],[0,-.388,.004]),z(r,O,.67,cn-.038,.442);let ue=z(r,new n,-.12,1.18,-.06),fe=new e(new m(.035,.1,.13,14,1,!0),R(void 0,7148057));fe.material.side=2,ue.add(fe);let j=z(ue,new e(new ee(.03,10,8),new S({color:new b(4,2.9,1.6)})),0,-.045,0);ue.rotation.z=-.22,B(r,l,[.014,.42,.014],[-.27,.96,-.2]).rotation.z=-.05,B(r,l,[.2,.014,.014],[-.19,1.2,-.14]).rotation.y=-.65,B(r,l,[.15,.02,.15],[-.27,.76,-.2]);let me=z(r,new T(16761466,2.6,3,.86,.55,1.5),-.11,1.17,-.06);me.target.position.set(.02,cn,.06),me.castShadow=!0,me.shadow.mapSize.set(512,512),me.shadow.camera.near=.05,me.shadow.bias=-.002,r.add(me.target);let he=z(r,new k(16754784,.32,3,1.6),0,.95,.1),ge=z(r,new e(new se(.42,.4,24,1,!0),je(new b(1,.66,.34),.16)),-.06,.96,0);ge.rotation.z=-.1;let _e=R(void 0,13223350),xe=I(44);for(let e=0;e<9;e+=1){let t=B(r,_e,[.21,.0035,.29],[-.02+xe()*.02,.752+e*.0036,.14+xe()*.015]);t.rotation.y=.16+(xe()-.5)*.12,t.receiveShadow=!0}let Se=B(r,_e,[.21,.002,.29],[.16,.752,-.2]);Se.rotation.y=-.5,B(r,R(t.paper,13223350),[.24,.2,.31],[.76,.85,-.2],.3).castShadow=!0;let Ce=z(r,new e(new m(.036,.034,.085,14),R(void 0,11448488)),.17,.793,.29);Ce.castShadow=!0;let we=z(r,new n,-.62,cn,-.08);we.rotation.y=.5;let Te=R(void 0,7173232);B(we,Te,[.4,.33,.3],[0,.2,-.06]).castShadow=!0,B(we,Te,[.3,.26,.16],[0,.19,-.26]),B(we,Te,[.42,.03,.2],[0,.02,.22]);let Ee=z(we,new e(new w(.31,.23),new S({color:329994})),0,.21,.0925),De=z(we,new k(4640742,0,4,1.5),0,.24,.34),Oe=z(we,V(new b(.22,.8,.95),.9,0),0,.21,.12),Ae=z(r,new n,.14,0,-.95),Me=R(void 0,2896694);B(Ae,Me,[.5,.09,.48],[0,.5,0]).castShadow=!0;let H=B(Ae,Me,[.48,.7,.08],[0,.93,.24]);H.rotation.x=.1,H.castShadow=!0,B(Ae,l,[.06,.3,.06],[0,.3,0]),[-.28,.28].forEach(e=>B(Ae,Me,[.05,.04,.3],[e,.72,.04]));let Ne=new n,Fe=I(71),Ie=new S({color:new b(1,.74,.45),transparent:!0,opacity:.5,blending:2,depthWrite:!1}),Le=Array.from({length:46},()=>{let t=new e(new w(.0024,.0024),Ie);return Ne.add(t),{mote:t,x:(Fe()-.5)*.8,y:Fe()*.5,z:(Fe()-.5)*.7,seed:Fe()*20}});z(r,Ne,0,cn,0);let Re=z(r,new k(7324630,0,2.2,1.4),1.25,.5,.95),ze=z(r,new oe(5207940,.32)),U=new u,Be=new u;return{scene:r,camera:i,pose(e,t,n,r){let a=ve(e,n.flashes),o=ye(e),s=P.terminalWake,c=N(13,20,e),l=N(19.9,21.9,e)*(1-N(23.6,25.4,e)),u=N(23.7,25.9,e);if(U.set(F(1.5,1.16,c)-u*.62,1.14-c*.06-l*.33-u*.02,F(1.72,1.36,c)-u*.28),Be.set(F(.18,.4,c)+l*.22-u*.86,F(1,.87,c)-l*.43+u*.06,F(-.6,0,c)+l*.3-u*.2),n.motion<1){let t=e<20.4?0:e<24?1:2;U.set([1.3,1.16,.56][t],[1.1,.78,1.05][t],[1.5,1.4,1.1][t]),Be.set([.3,.62,-.45][t],[.92,.46,.96][t],[-.3,.3,-.2][t])}i.position.set(U.x+L(e,3)*.012*n.motion,U.y+L(e,4)*.009*n.motion,U.z),Pe(i,30,r),i.lookAt(Be.x+L(e,5)*.008*n.motion,Be.y,Be.z),f.material.uniforms.time.value=e,f.material.uniforms.flash.value=a,g.intensity=60+a*420,_.material.uniforms.strength.value=.05+a*.3,ze.intensity=.32+a*.5,Re.intensity=l*.75,ne.visible=a>.09&&e>19&&e<21;let d=o*(n.flashes?Math.sin(e*40)>-.2?1:.35:.8);D.lens.material.color.setRGB(.2+d*5,.02+d*.35,.025+d*.4),ie.intensity=d*.85,ae.material.uniforms.strength.value=d*.7,D.handset.position.x=-.075+o*Math.sin(e*131)*.0016*n.motion,D.handset.rotation.z=o*Math.sin(e*117)*.02*n.motion,O.rotation.z=Math.sin(e*1.9)*.05+o*Math.sin(e*60)*.008,O.rotation.x=Math.sin(e*1.3+1)*.03,Ae.rotation.y=2.5+N(12,19,e)*.7*n.motion,te.material.color.setHex(4872284).multiplyScalar(1+a*2.4);let p=e<s?0:n.flashes?e<s+.28?Math.sin(e*71)>0?.7:.1:1:N(s,s+.8,e),m=1-p*.93;Ee.material.color.setRGB(.015+p*.1,.025+p*.75,.03+p*.95),De.intensity=p*1.1,Oe.material.uniforms.strength.value=p*.2,me.intensity=2.6*m,he.intensity=.32*m,j.material.color.setRGB(4*m,2.9*m,1.6*m),ge.material.uniforms.strength.value=.16*m,Ie.opacity=.5*m,Le.forEach(({mote:t,x:n,y:r,z:a,seed:o})=>{t.position.set(n+Math.sin(e*.17+o)*.05,(r+e*.006+o)%.5,a+Math.cos(e*.13+o)*.04),t.quaternion.copy(i.quaternion)}),t.fade=be(e,[[13,.85],[13.9,0]]),t.exposure=1.55,t.bloom=.75,t.flash=a*.02,t.flashColor=[.7,.92,1],t.shake=M(e,s,6)*.1}}}function mn(){return{scene:new x,camera:new de,pose:(e,t)=>{t.grain=.03}}}var hn=40,gn=19,_n=6,vn=8,$=2,yn=` !"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ`,bn=`
  uniform sampler2D page;
  uniform sampler2D watcher;
  uniform float time;
  uniform float presence;
  uniform float lampOn;
  uniform float jolt;
  varying vec2 vUv;
  float hash(float n) { return fract(sin(n * 91.7) * 43758.5453); }
  void main() {
    vec2 centered = vUv - 0.5;
    vec2 uv = 0.5 + centered * (1.0 + dot(centered, centered) * 0.16);
    float tear = jolt * (hash(floor(uv.y * 38.0) + floor(time * 30.0)) - 0.5) * 0.09;
    uv.x += tear;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float ink = texture2D(page, uv).r;
    float soft = 0.0;
    for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) soft += texture2D(page, uv + vec2(float(i), float(j)) * 0.0065).r;
    soft /= 25.0;
    float scan = 0.72 + 0.28 * sin(uv.y * 304.0 * 3.14159);
    float roll = smoothstep(0.16, 0.0, abs(fract(uv.y + time * 0.11) - 0.5) - 0.02) * 0.05;
    vec3 phosphor = vec3(0.16, 0.86, 1.0);
    vec3 color = phosphor * (ink * 1.55 * scan + soft * 0.42 + 0.018 + roll * 0.4);
    color *= 1.0 - 0.75 * dot(centered, centered) * 2.0;
    color *= 0.94 + 0.06 * sin(time * 63.0);

    // Something behind the reader, caught in the glass.
    vec2 back = vec2(1.0 - (uv.x - 0.565) / 0.31, (uv.y + 0.16) / 0.92);
    vec4 shape = texture2D(watcher, clamp(back, 0.0, 1.0));
    float held = step(0.0, back.x) * step(back.x, 1.0) * step(0.0, back.y) * step(back.y, 1.0) * shape.a;
    color *= 1.0 - held * presence * 0.72;
    color += shape.rgb * held * presence * vec3(0.05, 0.09, 0.1);
    vec2 face = uv - vec2(0.716, 0.655);
    float eye = exp(-dot(face, face) * vec2(1.0, 1.0).x * 1400.0) * 5.0 + exp(-length(face * vec2(1.2, 1.0)) * 11.0) * 0.55;
    color += vec3(1.0, 0.9, 0.7) * eye * lampOn;

    float sheen = smoothstep(0.62, 0.0, length((vUv - vec2(0.2, 0.92)) * vec2(1.0, 2.2))) * 0.014;
    gl_FragColor = vec4((color + sheen) * inside, 1.0);
  }`;function xn(t){let n=new x,r=new de(30,2.39,.02,20),i=document.createElement(`canvas`);i.width=hn*_n*$,i.height=gn*vn*$;let o=i.getContext(`2d`);if(!o)throw Error(`A 2D canvas is unavailable`);let s=o;s.imageSmoothingEnabled=!1;let c=new v(i);c.magFilter=a,c.minFilter=a,c.generateMipmaps=!1;let l=t.letters.image,u=(e,t,n)=>{[...e].forEach((e,r)=>{let i=yn.indexOf(e);i<=0||s.drawImage(l,i%16*_n,Math.floor(i/16)*vn,_n,vn,(t+r)*_n*$,n*vn*$,_n*$,vn*$)})},d=``,f=e=>{let t=e>=P.clockTurn,n=xe.map(({label:n,value:r},i)=>{let a=i===xe.length-1&&t?Ce:r,o=r?n.padEnd(17)+a:n,s=Math.max(0,Math.floor((e-P.noticeLines[i])*26));return{line:o.slice(0,s),typing:s>0&&s<o.length}}),r=Math.floor(e*2.4)%2==0,a=`${n.map(({line:e})=>e).join(`|`)}${r}${t}`;if(a===d)return;d=a,s.fillStyle=`#000`,s.fillRect(0,0,i.width,i.height);let o=0;if(n.forEach(({line:e},t)=>{let n=t===0?3:4+t*2;u(e,6,n),e&&(o=t)}),n[0].line.length===xe[0].label.length&&(s.fillStyle=`#fff`,s.fillRect(6*_n*$,4.4*vn*$,28*_n*$,2)),r||n.some(({typing:e})=>e)){let e=o===0?3:4+o*2;s.fillStyle=`#fff`,s.fillRect((6+n[o].line.length)*_n*$+3,e*vn*$,9,14)}c.needsUpdate=!0},p=z(n,new e(new w(.4,.3),new C({uniforms:{page:{value:c},watcher:{value:t.warden},time:{value:0},presence:{value:0},lampOn:{value:0},jolt:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:bn})),0,0,-.012),m=(e,t,n,r)=>{let i=t/2,a=n/2;return e.moveTo(-i+r,-a),e.lineTo(i-r,-a),e.quadraticCurveTo(i,-a,i,-a+r),e.lineTo(i,a-r),e.quadraticCurveTo(i,a,i-r,a),e.lineTo(-i+r,a),e.quadraticCurveTo(-i,a,-i,a-r),e.lineTo(-i,-a+r),e.quadraticCurveTo(-i,-a,-i+r,-a),e},h=m(new ce,.8,.46,.03);h.holes.push(m(new ie,.375,.28,.03));let g=R(void 0,7173232);z(n,new e(new re(h,{depth:.03,bevelEnabled:!0,bevelSize:.008,bevelThickness:.012,bevelSegments:3}),g),0,0,-.01);let _=z(n,new e(new w(.082,.0145),new S({map:H(164,29,e=>{e.fillStyle=`#7a1018`,e.fillRect(0,0,164,29),e.fillStyle=`#c9c5b6`,e.font=`bold 17px "Courier New", monospace`,e.textBaseline=`middle`,e.fillText(`CLAIMS INTAKE`,14,16)},!1),color:6976630})),-.135,-.178,.036);_.renderOrder=1;let y=z(n,new e(new w(.007,.007),new S({color:new b(3,.2,.2)})),.17,-.178,.036),T=new S({color:197894});for(let e=0;e<11;e+=1)B(n,T,[.1,.006,.004],[.275,.13-e*.017,.033]);for(let e of[-.36,.36])for(let t of[-.19,.19])B(n,T,[.009,.009,.004],[e,t,.033]);let ee=B(n,R(t.steel,5261631),[2,.04,1.2],[0,-.26,.4],1.7);ee.receiveShadow=!0;let te=R(void 0,5857378);B(n,te,[.44,.024,.17],[0,-.225,.24]).rotation.x=.1;let ne=R(void 0,10132884);for(let e=0;e<4;e+=1)for(let t=0;t<14;t+=1)B(n,ne,[.0235,.012,.026],[-.193+t*.0285+e*.004,-.208-e*.0032,.185+e*.033]).rotation.x=.1;let E=z(n,new k(4443104,.28,2.4,1.5),0,.02,.26),D=z(n,new k(16770744,0,3,1.4),.3,.3,1);return z(n,new oe(3560540,.3)),{scene:n,camera:r,pose(e,t,n,i){f(e);let a=(e-26)/13*n.motion+(1-n.motion)*.6,o=N(35.6,38.9,e)*n.motion;r.position.set(-.07+a*.055+L(e,6)*.004*n.motion,.028-a*.012+L(e,7)*.003*n.motion,.74-a*.1-o*.055),Pe(r,24,i,2),r.lookAt(-.008+a*.012,-.008,0),r.rotation.z=-.014+a*.02;let s=P.watcherLamp,c=e<s?0:n.flashes?e<s+.22?e%.11<.055?1:.1:1:N(s,s+.5,e),{uniforms:l}=p.material;l.time.value=e,l.presence.value=N(34.9,36.9,e),l.lampOn.value=c;let u=M(e,P.clockTurn,7)+(e<26.5?1-N(26,26.5,e):0)+(e>38.6?N(38.6,39,e):0);l.jolt.value=n.flashes?u:u*.2,E.intensity=.27+.02*Math.sin(e*63),D.intensity=c*.3,y.material.color.setRGB(3,.2,.2),t.exposure=1.35,t.bloom=.6,t.split=.035+l.jolt.value*.25,t.vignette=.8,t.fade=be(e,[[26,.7],[26.4,0]])}}}var Sn=320,Cn=200,wn=[[76,73],[76,64],[80,59],[88,57],[95,60],[99,66],[98,77],[105,86],[109,95],[111,108],[112,122],[116,134],[119,145],[118,157],[122,162],[122,176],[127,186],[128,200],[115,200],[114,186],[111,178],[104,180],[103,201],[50,201],[51,178],[45,170],[42,158],[41,140],[43,122],[48,106],[54,93],[66,84],[73,80]],Tn=`
  uniform sampler2D art;
  uniform sampler2D depthMap;
  uniform vec4 crop;
  uniform vec2 sway;
  uniform float time;
  uniform float glow;
  uniform float reveal;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float smoke(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1 + 3.0) * 0.3 + noise(p * 4.3 + 7.0) * 0.2; }
  void main() {
    vec2 uv = crop.xy + vUv * crop.zw;
    // Search along the sway so near paint covers far paint instead of smearing.
    float nearest = 0.0;
    for (int i = 0; i <= 8; i++) {
      float layer = 1.0 - float(i) / 8.0;
      if (texture2D(depthMap, uv - sway * layer).r >= layer - 0.0625) { nearest = layer; break; }
    }
    vec2 at = uv - sway * nearest;
    vec3 paint = texture2D(art, at).rgb;
    float red = max(0.0, paint.r - max(paint.g, paint.b) * 1.35);
    float pit = smoothstep(0.34, 0.02, length((at - vec2(0.68, 0.14)) * vec2(1.0, 1.25)));
    float breath = 0.62 + 0.38 * sin(time * 1.55) * sin(time * 0.63 + 1.0) + 0.3 * noise(vec2(time * 2.2, at.x * 14.0));
    vec3 color = paint * (0.92 + reveal * 0.35);
    color += paint * red * pit * breath * glow * 11.0;
    color += vec3(0.5, 0.025, 0.02) * pit * pit * breath * glow * (0.12 + 0.5 * smoke(vec2(at.x * 9.0, at.y * 7.0 - time * 0.35)));
    float haze = smoke(vec2(at.x * 5.0 - time * 0.05, at.y * 6.0 + time * 0.03));
    color += vec3(0.05, 0.085, 0.1) * smoothstep(0.42, 0.85, haze) * (1.0 - nearest) * 0.4 * smoothstep(0.75, 0.1, at.x);
    gl_FragColor = vec4(color, 1.0);
  }`,En=`
  uniform sampler2D letters;
  uniform float strike;
  uniform float wear;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.3))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  void main() {
    vec4 ink = texture2D(letters, vUv);
    float grit = noise(vUv * vec2(150.0, 92.0)) * 0.6 + noise(vUv * vec2(46.0, 28.0)) * 0.4;
    float held = 1.0 - smoothstep(0.7, 0.82, grit) * wear;
    vec3 color = ink.rgb * (1.0 + strike * 2.4);
    gl_FragColor = vec4(color, ink.a * held);
  }`;function Dn(n){let r=new x,i=new de(50,2.39,.01,20),a=Math.tan(25*Math.PI/180),o=H(Sn,Cn,e=>{let t=e.createLinearGradient(0,0,Sn,0);[[0,150],[.14,105],[.33,52],[.5,22],[.72,8],[.87,60],[1,130]].forEach(([e,n])=>t.addColorStop(e,`rgb(${n},${n},${n})`)),e.fillStyle=t,e.fillRect(0,0,Sn,Cn);let n=e.createLinearGradient(0,160,0,Cn);n.addColorStop(0,`rgba(120,120,120,0)`),n.addColorStop(1,`rgba(150,150,150,.8)`),e.fillStyle=n,e.fillRect(0,160,Sn,40),e.fillStyle=`#ffffff`,e.beginPath(),wn.forEach(([t,n],r)=>{r?e.lineTo(t,n):e.moveTo(t,n)}),e.fill()});o.colorSpace=``;let s=z(r,new e(new w(2,2),new C({depthTest:!1,depthWrite:!1,uniforms:{art:{value:n.title},depthMap:{value:o},crop:{value:[0,0,1,1]},sway:{value:[0,0]},time:{value:0},glow:{value:1},reveal:{value:0}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fragmentShader:Tn})),0,0,-3);s.frustumCulled=!1,s.renderOrder=-10;let c=Ot(`LEDGER`)*150/100,l=Math.ceil(c+44),f=H(l,420,e=>{for(let[t,n]of[[7,`#4d0a10`],[5,`#7a1018`],[0,`#fffaf0`]])kt(e,`RED`,14+t,14+t,150,n),kt(e,`LEDGER`,14+t,196+t,150,n);e.fillStyle=`#d9232e`;let t=14+Ot(`RED`)*150/100+26;e.fillRect(t,126,c+14-t,13),e.fillRect(t,148,c+14-t,5),e.fillRect(14,380,c,13),e.fillRect(14,402,c,5)},!1),p=z(r,new e(new w(l/420,1),new C({transparent:!0,depthTest:!1,uniforms:{letters:{value:f},strike:{value:0},wear:{value:.85}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:En})),0,0,-1);p.renderOrder=5;let m=I(88),g=new Float32Array(520);for(let e=0;e<g.length;e+=1)g[e]=m();let _=new O;_.setAttribute(`position`,new h(new Float32Array(390),3)),_.setAttribute(`seed`,new h(g,4));let v=new ae(_,new C({transparent:!0,depthTest:!1,depthWrite:!1,blending:2,uniforms:{time:{value:0},spread:{value:1},burst:{value:0}},vertexShader:`
      attribute vec4 seed;
      uniform float time;
      uniform float spread;
      uniform float burst;
      varying float vHeat;
      void main() {
        float life = fract(seed.x + time * (0.05 + seed.y * 0.09));
        vec3 p = vec3(mix(0.02, 0.36, seed.z) * spread, -0.42 + life * 0.95, -1.0 + seed.w * 0.35);
        p.x += sin(time * (0.5 + seed.y) + seed.z * 20.0) * 0.05 + (seed.z - 0.5) * life * 0.7;
        p.y += burst * (seed.w - 0.3) * 0.1;
        vHeat = sin(life * 3.14159) * (0.4 + 0.6 * abs(sin(time * (3.0 + seed.w * 5.0) + seed.x * 30.0)));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = seed.w > 0.8 ? 3.0 : seed.w > 0.35 ? 2.0 : 1.0;
      }`,fragmentShader:`varying float vHeat; void main() { gl_FragColor = vec4(vec3(2.6, 0.62, 0.2) * vHeat, 1.0); }`}));v.frustumCulled=!1,v.renderOrder=2,r.add(v);let y=new j(new w(.034,.046),new S({color:5067348,side:2,depthTest:!1}),26);y.frustumCulled=!1,y.renderOrder=3,r.add(y);let b=Array.from({length:26},()=>({x:m(),y:m(),z:m(),rate:.4+m()*.9,a:m()*6})),T=new d,ee=new u,ne=new te,re=new t,E=new u;return{scene:r,camera:i,pose(e,t,n,r){let o=e-P.titleSlam,c=N(0,10,o);i.fov=50,i.aspect=r,i.updateProjectionMatrix();let u=Math.min(192,Sn/r),d=u*r,f=F(.875,.955,c*n.motion+(1-n.motion)),m=Math.max(0,Math.min(Sn-d,138-d/2))+d*(1-f)/2,h=(r>1.6?F(58,50,c*n.motion+(1-n.motion)):6)+u*(1-f)*.4,g=Math.min(h,Cn-2-u*f),{uniforms:_}=s.material;_.crop.value=[m/Sn,1-(g+u*f)/Cn,d*f/Sn,u*f/Cn],_.sway.value=[(F(-.016,.014,c)+L(e,31)*.002)*n.motion,(F(.008,-.004,c)+L(e,32)*.0015)*n.motion],_.time.value=e,_.glow.value=.8+M(e,P.titleSlam,1.2)*1.6,_.reveal.value=M(e,P.titleSlam,1.6);let x=N(0,.07,o),S=r>1.6,C=S?a*.98:Math.min(a*.8,a*r*1.5*420/l),w=n.motion<1?1:F(1.32,1,x)+M(e,P.titleSlam+.07,16)*-.03,te=1+c*.02*n.motion;p.scale.setScalar(C*w*te),p.position.set(S?a*r*.355:0,S?a*.3:a*-.56,-1),p.rotation.z=-.018,p.material.uniforms.strike.value=M(e,P.titleSlam,7)*(n.flashes?1:.3),v.material.uniforms.time.value=e,v.material.uniforms.spread.value=r/2.39*1.6,v.material.uniforms.burst.value=M(e,P.titleSlam,2),b.forEach((t,n)=>{let i=((t.y-e*.035*t.rate)%1+1)%1,o=-.7-t.z*.9;T.compose(ee.set((t.x-.5)*2.3*a*r*-o+Math.sin(e*t.rate+t.a)*.05,(i-.5)*2.4*a*-o,o),ne.setFromEuler(re.set(e*t.rate+t.a,e*.7*t.rate,t.a)),E.setScalar(.6+t.z*.8)),y.setMatrixAt(n,T)}),y.instanceMatrix.needsUpdate=!0,t.exposure=1.4,t.bloom=.75,t.vignette=.55,t.flash=M(e,P.titleSlam,11)*1.1,t.flashColor=[1,.85,.78],t.shake=M(e,P.titleSlam,5.5)*1.5,t.split=.015+M(e,P.titleSlam,5)*.5,t.fade=be(e,[[81.7,0],[83,1]])}}}var On=252,kn=168,An=1200,jn=502,Mn=`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,Nn=`
  uniform sampler2D source;
  uniform vec2 step;
  uniform float threshold;
  varying vec2 vUv;
  void main() {
    vec3 sum = vec3(0.0);
    float weights[5];
    weights[0] = 0.227; weights[1] = 0.194; weights[2] = 0.121; weights[3] = 0.054; weights[4] = 0.016;
    for (int i = -4; i <= 4; i++) {
      vec3 texel = min(texture2D(source, vUv + step * float(i)).rgb, vec3(12.0));
      if (threshold > 0.0) {
        float light = max(texel.r, max(texel.g, texel.b));
        texel *= max(0.0, light - threshold) / max(light, 0.0001);
      }
      sum += texel * weights[i < 0 ? -i : i];
    }
    gl_FragColor = vec4(sum, 1.0);
  }`,Pn=`
  uniform sampler2D picture;
  uniform sampler2D bloomNear;
  uniform sampler2D bloomFar;
  uniform sampler2D card;
  uniform float cardMix;
  uniform vec2 cardFit;
  uniform vec2 resolution;
  uniform vec2 shake;
  uniform float time;
  uniform float exposure;
  uniform float fade;
  uniform float flash;
  uniform vec3 flashColor;
  uniform vec3 tint;
  uniform float bloom;
  uniform float split;
  uniform float grain;
  uniform float vignette;
  varying vec2 vUv;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float bayer(vec2 p) {
    vec2 a = mod(floor(p), 4.0);
    vec2 b = mod(a, 2.0);
    vec2 c = floor(a * 0.5);
    float low = b.x * 2.0 + b.y * 3.0 - 4.0 * b.x * b.y;
    float high = c.x * 2.0 + c.y * 3.0 - 4.0 * c.x * c.y;
    return (low * 4.0 + high + 0.5) / 16.0;
  }
  vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

  void main() {
    vec2 uv = vUv + shake;
    vec2 away = uv - 0.5;
    vec2 smear = away * dot(away, away) * split;
    // Seven taps from red to blue: an edge at rest, a streak at speed.
    vec3 light = vec3(0.0);
    for (int i = 0; i < 7; i++) {
      float at = float(i) / 3.0 - 1.0;
      vec3 band = max(vec3(0.0), 1.0 - abs(vec3(0.62, 0.0, -0.62) - at) * 1.05) * 0.6 + 0.16;
      light += min(texture2D(picture, uv + smear * at).rgb, vec3(24.0)) * band;
    }
    light /= vec3(2.68, 2.86, 2.68);
    light += (texture2D(bloomNear, uv).rgb * 0.6 + texture2D(bloomFar, uv).rgb * 0.9) * bloom;
    light = light * exposure * tint + flashColor * flash;
    float corner = 1.0 - vignette * smoothstep(0.18, 0.85, length(away * vec2(1.0, 0.86)) * 1.25);
    vec3 color = pow(film(light * corner), vec3(1.0 / 2.2));
    // Shadows lean toward cold ink, as the painted scenes do.
    float luma = dot(color, vec3(0.3, 0.59, 0.11));
    color = mix(color, color * vec3(0.9, 0.99, 1.1), 1.0 - smoothstep(0.0, 0.45, luma));

    vec2 cardUv = (vUv - 0.5) * cardFit + 0.5;
    vec4 letters = texture2D(card, cardUv);
    float inside = step(0.0, cardUv.x) * step(cardUv.x, 1.0) * step(0.0, cardUv.y) * step(cardUv.y, 1.0);
    color = mix(color, letters.rgb * inside + vec3(0.018, 0.02, 0.022) * (1.0 - inside), cardMix);

    color += (hash(gl_FragCoord.xy + floor(time * 18.0) * 7.13) - 0.5) * grain * (0.35 + 0.65 * (1.0 - luma));
    color *= 1.0 - fade;
    // The painted art resolves into a short ramp with an ordered dither; so does the film.
    float levels = 21.0;
    color = floor(color * levels + mix(0.5, bayer(gl_FragCoord.xy), 0.82)) / levels;
    gl_FragColor = vec4(color, 1.0);
  }`,Fn={exposure:1,fade:0,flash:0,flashColor:[1,1,1],tint:[1,1,1],bloom:1,split:.02,grain:.045,vignette:.7,shake:0,card:-1};function In(e){return H(An,jn,t=>{t.fillStyle=`#08090a`,t.fillRect(0,0,An,jn);let n=Math.min(230,1010/Ot(e)*100),r=Ot(e)*n/100,i=(An-r)/2,a=(jn-n)/2;kt(t,e,i,a,n,`#f4f1ea`),t.fillStyle=`#d9232e`,t.fillRect(i,a+n+26,r,5),t.fillRect(i,a+n+36,r,2)},!1)}var Ln=class{textures;comfort;renderer;picture=new s(16,16,{type:i,samples:4});bloom=Array.from({length:4},()=>new s(8,8,{type:i,depthBuffer:!1}));bloomMaterial;gradeMaterial;screenScene=new x;screen;screenCamera=new y(-1,1,1,-1,0,1);cards;shots=new Map;builders;aspect=2.39;lines=On;constructor(t,n,r){this.textures=n,this.comfort=r,this.renderer=new me({canvas:t,antialias:!1,powerPreference:`high-performance`}),this.renderer.setPixelRatio(1),this.renderer.toneMapping=0,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=1,this.renderer.setClearColor(0,1);for(let e of[this.picture,...this.bloom])e.texture.magFilter=a,e.texture.minFilter=a;this.picture.texture.magFilter=g,this.cards=P.cards.map(({text:e})=>In(e)),this.bloomMaterial=new C({depthTest:!1,depthWrite:!1,uniforms:{source:{value:null},step:{value:new l},threshold:{value:0}},vertexShader:Mn,fragmentShader:Nn}),this.gradeMaterial=new C({depthTest:!1,depthWrite:!1,uniforms:{picture:{value:this.picture.texture},bloomNear:{value:this.bloom[1].texture},bloomFar:{value:this.bloom[3].texture},card:{value:this.cards[0]},cardMix:{value:0},cardFit:{value:new l(1,1)},resolution:{value:new l},shake:{value:new l},time:{value:0},exposure:{value:1},fade:{value:0},flash:{value:0},flashColor:{value:new u(1,1,1)},tint:{value:new u(1,1,1)},bloom:{value:1},split:{value:0},grain:{value:0},vignette:{value:0}},vertexShader:Mn,fragmentShader:Pn}),this.screen=new e(new w(2,2),this.gradeMaterial),this.screen.frustumCulled=!1,this.screenScene.add(this.screen),this.builders={campus:()=>Bt(this.textures),desk:()=>pn(this.textures),notice:()=>xn(this.textures),corridor:()=>Jt(this.textures),dark:()=>Qt(this.textures),descent:()=>sn(this.textures),hush:()=>mn(),title:()=>Dn(this.textures)}}warm(e,t){this.shot(e),this.render(t)}cost(e){let t=performance.now();this.render(e);let n=this.renderer.getContext();return n.readPixels(0,0,1,1,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array(4)),(performance.now()-t)/1e3}simplify(){let e=this.lines!==kn;return this.lines=kn,e}resize(e,t){let n=Math.max(1,Math.round(t/this.lines)),r=Math.max(2,Math.ceil(e/n)),i=Math.max(2,Math.ceil(t/n));this.aspect=r/i,this.renderer.setSize(r,i,!1),this.picture.setSize(r,i),this.bloom[0].setSize(r>>1,i>>1),this.bloom[1].setSize(r>>1,i>>1),this.bloom[2].setSize(r>>3,i>>3),this.bloom[3].setSize(r>>3,i>>3),this.gradeMaterial.uniforms.resolution.value.set(r,i);let a=this.aspect/(An/jn);return this.gradeMaterial.uniforms.cardFit.value.set(Math.max(1,a),Math.max(1,1/a)),{width:r,height:i,scale:n}}render(e){let t=this.shot(Se(e).id),n={...Fn};t.pose(e,n,this.comfort,this.aspect),this.renderer.setRenderTarget(this.picture),this.renderer.render(t.scene,t.camera),this.blur(this.picture.texture,0,1,.82),this.blur(this.bloom[1].texture,2,3,0),this.applyGrade(e,n),this.screen.material=this.gradeMaterial,this.renderer.setRenderTarget(null),this.renderer.render(this.screenScene,this.screenCamera)}dispose(){this.shots.forEach(e=>Fe(e.scene)),this.shots.clear(),Object.values(this.textures).forEach(e=>e.dispose()),this.cards.forEach(e=>e.dispose()),[this.picture,...this.bloom].forEach(e=>e.dispose()),this.bloomMaterial.dispose(),this.gradeMaterial.dispose(),this.screen.geometry.dispose(),this.renderer.dispose(),this.renderer.forceContextLoss()}shot(e){let t=this.shots.get(e);return t||(t=this.builders[e](),this.shots.set(e,t)),t}blur(e,t,n,r){let{uniforms:i}=this.bloomMaterial;this.screen.material=this.bloomMaterial;let a=this.bloom[t];i.source.value=e,i.threshold.value=r,i.step.value.set(1/a.width,0),this.renderer.setRenderTarget(a),this.renderer.render(this.screenScene,this.screenCamera),i.source.value=a.texture,i.threshold.value=0,i.step.value.set(0,1/a.height),this.renderer.setRenderTarget(this.bloom[n]),this.renderer.render(this.screenScene,this.screenCamera)}applyGrade(e,t){let{uniforms:n}=this.gradeMaterial,{motion:r,flashes:i,shake:a}=this.comfort;n.time.value=e,n.exposure.value=t.exposure,n.fade.value=Math.min(1,Math.max(0,t.fade)),n.flash.value=i?t.flash:t.flash*.2,n.flashColor.value.set(...t.flashColor),n.tint.value.set(...t.tint),n.bloom.value=t.bloom,n.split.value=t.split*r,n.grain.value=t.grain,n.vignette.value=t.vignette;let o=t.shake*(a&&r>=1?1:0);n.shake.value.set(Math.sin(e*71.3)*Math.sin(e*37.7)*o*.012,Math.sin(e*83.1+2)*Math.sin(e*29.9)*o*.018),n.cardMix.value=+(t.card>=0),t.card>=0&&(n.card.value=this.cards[t.card])}};export{bt as OpeningScore,Ln as OpeningStage,Ee as loadTextures,_t as renderScoreSounds};
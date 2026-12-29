import * as THREE from "three"; import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
export { THREE };
const V=(...a)=>new THREE.Vector3(...a);
export const DOIGTS=["thumb","index-finger","middle-finger","ring-finger","pinky-finger"];
const os=(d)=>d==="thumb"?["thumb-metacarpal","thumb-phalanx-proximal","thumb-phalanx-distal","thumb-tip"]:["metacarpal","phalanx-proximal","phalanx-intermediate","phalanx-distal","tip"].map(s=>`${d}-${s}`);
const deg=Math.PI/180;

/** Charge la main, la met en pose, la lisse, et rend une géométrie : doigts vers +Y, dos vers +Z, pouce vers -X. */
export async function mainPosee(pose, niveaux=3){
  const g=await new GLTFLoader().loadAsync("right.glb"); g.scene.updateMatrixWorld(true);
  let peau=null; const b={}; g.scene.traverse(o=>{ if(o.isSkinnedMesh)peau=o; b[o.name]=o; });
  const P=(n)=>b[n].getWorldPosition(V());
  const repos={}; for(const d of DOIGTS) repos[d]=os(d).map(P); repos.wrist=P("wrist");
  // Les os de ce modèle sont indépendants : quand une phalange tourne, on entraîne les suivantes.
  const W={}; for(const n in b) if(b[n].isBone||/finger|thumb|wrist/.test(n)) W[n]=b[n].matrixWorld.clone();
  const autour=(n,pivot,q)=>{ const m=new THREE.Matrix4().makeTranslation(pivot).multiply(new THREE.Matrix4().makeRotationFromQuaternion(q)).multiply(new THREE.Matrix4().makeTranslation(pivot.clone().negate())); W[n].premultiply(m); };
  for(const d of DOIGTS){ const l=os(d), p=pose[d]??{}, pouce=d==="thumb", dep=pouce?0:1, dir=repos[d].at(-1).clone().sub(repos[d][dep]).normalize();
    const flex=dir.clone().cross(pouce?V(-.62,.1,.78):V(-1,0,0)).normalize(), cumul=new THREE.Quaternion();
    const plier=(i,axe,angle)=>{ const q=new THREE.Quaternion().setFromAxisAngle(axe.clone().applyQuaternion(cumul).normalize(),angle*deg), pivot=V().setFromMatrixPosition(W[l[i]]); for(let k=i;k<l.length;k++) autour(l[k],pivot,q); cumul.premultiply(q); };
    if(p.vrille) plier(dep,dir,p.vrille);
    if(p.ecart) plier(dep,V(1,0,0),p.ecart);
    (p.flex??[]).forEach((a,i)=>a&&plier(dep+i,flex,a)); }
  for(const n in W) b[n].matrixWorld.copy(W[n]);
  peau.skeleton.update();

  // Cuire la pose, souder les sommets, enlever le bouchon du poignet.
  const geo=peau.geometry, pos=geo.attributes.position, idx=geo.index.array, cle=new Map(), carte=[], S=[], R=[];
  for(let i=0;i<pos.count;i++){ const v=V().fromBufferAttribute(pos,i), k=v.toArray().map(x=>x.toFixed(6)).join();
    if(!cle.has(k)){ cle.set(k,S.length); const w=peau.applyBoneTransform(i,v.clone()).applyMatrix4(peau.matrixWorld); S.push(w); R.push(v.clone().applyMatrix4(peau.matrixWorld)); } carte.push(cle.get(k)); }
  let F=[]; for(let i=0;i<idx.length;i+=3){ const t=[carte[idx[i]],carte[idx[i+1]],carte[idx[i+2]]]; if(new Set(t).size<3)continue; if(t.every(k=>R[k].y>.05)){ const n=R[t[1]].clone().sub(R[t[0]]).cross(R[t[2]].clone().sub(R[t[0]])).normalize(); if(n.y>.85)continue; } F.push(t); }
  // Prolonger l'avant-bras : on tire le bord du poignet, en l'élargissant peu à peu.
  const vues=new Map(); for(const t of F) for(let k=0;k<3;k++){const a=t[k],c=t[(k+1)%3]; vues.set(`${a}|${c}`,1);} 
  const suite=new Map(); for(const e of vues.keys()){const [a,c]=e.split("|").map(Number); if(!vues.has(`${c}|${a}`)) suite.set(a,c);} 
  // Le maillage a de petites coutures : on garde la boucle la plus haute et la plus longue.
  const boucles=[], vu=new Set(); for(const d0 of suite.keys()){ if(vu.has(d0))continue; const l=[d0]; vu.add(d0); let x=suite.get(d0); while(x!==undefined&&!vu.has(x)){l.push(x);vu.add(x);x=suite.get(x);} boucles.push(l); }
  console.log("bords",boucles.map(l=>l.length+"@"+R[l[0]].y.toFixed(3)).join(" "),"sommets",S.length,"faces",F.length);
  const bord=boucles.filter(l=>R[l[0]].y>.06).sort((a,b)=>b.length-a.length)[0];
  const c0=bord.reduce((s,i)=>s.add(S[i]),V()).divideScalar(bord.length), c0r=bord.reduce((s,i)=>s.add(R[i]),V()).divideScalar(bord.length);
  let prec=bord.slice(); const base=bord.map(i=>S[i].clone().sub(c0)), baser=bord.map(i=>R[i].clone().sub(c0r));
  for(let n=1;n<=13;n++){ const h=n*.022, l=1+.05*n-.0012*n*n, neuf=base.map((v,k)=>{ S.push(c0.clone().add(V(v.x*l,v.y+h,v.z*l*1.02))); R.push(c0r.clone().add(V(baser[k].x*l,baser[k].y+h,baser[k].z*l))); return S.length-1; });
    for(let k=0;k<bord.length;k++){const q=(k+1)%bord.length; F.push([prec[k],prec[q],neuf[k]].reverse(),[neuf[k],prec[q],neuf[q]].reverse());} prec=neuf; }

  for(let n=0;n<niveaux;n++) [S,R,F].length&&lisser(S,R,F,(f)=>{F=f});
  const N=S.length, tp=new Float32Array(N*3), tr=new Float32Array(N*3);
  const vers=(v)=>[v.z,-v.y,v.x]; // doigts vers le haut, dos vers nous
  for(let i=0;i<N;i++){ tp.set(vers(S[i]),i*3); tr.set(vers(R[i]),i*3); }
  const o=new THREE.BufferGeometry(); o.setAttribute("position",new THREE.BufferAttribute(tp,3)); o.setAttribute("repos",new THREE.BufferAttribute(tr,3)); o.setIndex(F.flat());
  // La normale au repos : pour savoir ce qui est « dessus » même quand le doigt est plié.
  const gr=new THREE.BufferGeometry(); gr.setAttribute("position",new THREE.BufferAttribute(tr,3)); gr.setIndex(F.flat()); gr.computeVertexNormals(); o.setAttribute("normaleRepos",gr.attributes.normal); o.computeVertexNormals();
  const joints={}; for(const d of DOIGTS) joints[d]=repos[d].map(v=>V(...vers(v)));
  return { geo:o, joints };
}

/** Une passe de subdivision de Loop : quatre triangles au lieu d'un, et des formes plus douces. */
function lisser(S,R,F,rendre){
  const ar=new Map(), vois=S.map(()=>new Set()), n0=S.length;
  F.forEach((t)=>{ for(let k=0;k<3;k++){ const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],e=a<b?`${a}|${b}`:`${b}|${a}`; if(!ar.has(e)) ar.set(e,{a,b,o:[]}); ar.get(e).o.push(c); vois[a].add(b); vois[b].add(a); } });
  const bords=S.map(()=>[]); for(const e of ar.values()) if(e.o.length===1){ bords[e.a].push(e.b); bords[e.b].push(e.a); }
  for(const A of [S,R]){ const vieux=A.slice(0,n0).map(v=>v.clone());
    for(const e of ar.values()) A.push(e.o.length===2? vieux[e.a].clone().add(vieux[e.b]).multiplyScalar(.375).addScaledVector(vieux[e.o[0]],.125).addScaledVector(vieux[e.o[1]],.125) : vieux[e.a].clone().add(vieux[e.b]).multiplyScalar(.5));
    for(let i=0;i<n0;i++){ if(bords[i].length===2){ A[i]=vieux[i].clone().multiplyScalar(.75).addScaledVector(vieux[bords[i][0]],.125).addScaledVector(vieux[bords[i][1]],.125); continue; }
      const k=vois[i].size, q=.375+.25*Math.cos(2*Math.PI/k), be=(.625-q*q)/k, s=vieux[i].clone().multiplyScalar(1-k*be); for(const j of vois[i]) s.addScaledVector(vieux[j],be); A[i]=s; } }
  let i=n0; for(const e of ar.values()) e.i=i++;
  const id=(a,b)=>ar.get(a<b?`${a}|${b}`:`${b}|${a}`).i;
  rendre(F.flatMap(([a,b,c])=>{const x=id(a,b),y=id(b,c),z=id(c,a);return [[a,x,z],[x,b,y],[z,y,c],[x,y,z]]}));
}

export const POSES={
  plate:{ thumb:{flex:[4,6,8],ecart:0}, "index-finger":{flex:[10,9,6],ecart:-3}, "middle-finger":{flex:[9,10,7]}, "ring-finger":{flex:[10,12,8],ecart:2}, "pinky-finger":{flex:[12,14,9],ecart:4} },
  pointe:{ thumb:{flex:[22,24,26]}, "index-finger":{flex:[14,8,4]}, "middle-finger":{flex:[62,84,48]}, "ring-finger":{flex:[70,90,52]}, "pinky-finger":{flex:[72,88,50]} },
  poing:{ thumb:{flex:[26,36,42]}, "index-finger":{flex:[76,96,58]}, "middle-finger":{flex:[80,98,60]}, "ring-finger":{flex:[82,98,60]}, "pinky-finger":{flex:[84,96,58]} },
};

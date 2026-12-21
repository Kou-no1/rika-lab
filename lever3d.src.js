import * as T from 'three';
window.makeLever3D=function(canvas,fail){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl)return null;
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-25,25,14,-14,1,300);
  cam.position.set(0,12,100);cam.lookAt(0,0,0);
  const steel=0xb6cbd8,navy=0x203249,cream=0xfff4cd;
  const light=new T.DirectionalLight(0xffffff,2.5);
  light.position.set(-45,80,65);scene.add(light,new T.HemisphereLight(0xffffff,0x8fa6b9,1.6));
  const rim=new T.DirectionalLight(0xb3edff,2);
  rim.position.set(50,20,-40);scene.add(rim);
  function mesh(p,g,color,x,y,z){
    const m=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness:.24,roughness:.33}));
    m.position.set(x,y,z);p.add(m);return m;
  }
  const box=(p,x,y,z,w,h,d,color)=>mesh(p,new T.BoxGeometry(w,h,d),color,x,y,z);
  const pin=(p,x,y,z,r,c)=>{const m=mesh(p,new T.CylinderGeometry(r,r,.38,24),c,x,y,z);m.rotation.x=Math.PI/2;return m};
  box(scene,0,-11.6,0,14,1,7,navy);
  box(scene,0,-10.95,0,13,.35,6.8,steel);
  box(scene,0,-4,-1.8,1.6,14,1.6,steel);
  box(scene,0,-4,-.93,.25,14,.15,navy);
  box(scene,0,-9.9,-1.8,3.2,2,3,navy);
  const beam=new T.Group();scene.add(beam);beam.position.y=3;
  box(beam,0,0,0,46.2,2.65,1.6,cream);
  box(beam,0,-1.2,0,46.2,.25,1.7,0xbb8842);
  for(let k=-12;k<=12;k++){
    box(beam,k*1.75,.85,.84,.09,k%2?.38:.87,.08,navy);
    if(k%2===0)pin(beam,k*1.75,-.35,.91,.35,navy);
  }
  pin(beam,0,0,1.1,1.15,navy);pin(beam,0,0,1.4,.64,0xffc146);
  const hangers=LabWeights.slots.map(d=>{
    const holder=new T.Group();beam.add(holder);
    holder.position.set(d*3.5,-.35,0);
    const hook=mesh(holder,new T.TorusGeometry(.52,.115,8,24,Math.PI*1.68),steel,0,-.35,1.34);
    hook.rotation.z=-.78;
    box(holder,0,-1.8,1.34,.17,2.05,.18,steel);
    const disks=Array.from({length:12},(_,i)=>mesh(holder,new T.CylinderGeometry(1,1,1.15,32),0xffffff,0,-3.32-i*1.28,1.34));
    return {d,holder,disks};
  });
  let width,height;
  function draw(loads,a,scale,offset){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(width!==w||height!==h){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
      cam.top=25*h/w;cam.bottom=-cam.top;cam.updateProjectionMatrix();
    }
    cam.zoom=scale;cam.position.y=12-offset;cam.updateProjectionMatrix();
    beam.rotation.z=a;
    for(const {d,holder,disks} of hangers){
      const mass=loads[d];
      holder.visible=!!mass;
      if(!mass)continue;
      holder.rotation.z=-a;
      disks.forEach((m,k)=>{
        m.visible=k<mass.length;if(!m.visible)return;
        m.material.color.set(LabWeights.color(mass[k]));
        m.scale.x=m.scale.z=.85+mass[k]*.003;
      });
    }
    renderer.render(scene,cam);
  }
  canvas.addEventListener('webglcontextlost',fail);
  return {draw,dispose(){
    canvas.removeEventListener('webglcontextlost',fail);
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    renderer.dispose();renderer.forceContextLoss();
  }};
};

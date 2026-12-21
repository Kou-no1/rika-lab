import "./bench3d.src.js";
import "./spring3d.src.js";
import "./lever3d.src.js";
import * as T from 'three';

// World units are centimetres. Each arm turns about its own fixed suspension point.
window.makeSwing3D = function(canvas, edit, fail, dial) {
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl) return null;
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-100,100,70,-70,1,1000);
  const up = new T.Vector3(0,1,0);
  const resources = new Set();
  const material = (color,metalness=0.15,roughness=0.34) =>
    new T.MeshStandardMaterial({color,metalness,roughness});
  function add(parent, shape, mat, x,y,z) {
    const mesh = new T.Mesh(shape,mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    resources.add(shape);resources.add(mat);
    return mesh;
  }
  const steel=material(0x9bb8c8,.55), dark=material(0x213951), ivory=material(0xf7fafc);
  const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
  const rod=(p,r,h,m,x,y,z)=>add(p,new T.CylinderGeometry(r,r,h,24),m,x,y,z);
  scene.add(new T.HemisphereLight(0xf4fcff,0x91bad6,1.75));
  for(const [x,y,z,power] of [[-65,105,80,2.35],[85,40,-45,2.5]]) {
    const light=new T.DirectionalLight(0xffffff,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const texture=new T.CanvasTexture(dial);
  resources.add(texture);texture.colorSpace=T.SRGBColorSpace;
  const disk=new T.MeshBasicMaterial({map:texture,transparent:true,alphaTest:.1,depthWrite:false});
  const rigs = [-44,44].map((x,i)=>{
    const accent=material(i?0xff8309:0x00aeef,.23,.21);
    const frame=new T.Group();
    frame.position.x=x;scene.add(frame);
    const side=i?1:-1;
    box(frame,79,4,39,dark,0,-49,-3);
    box(frame,78,1,38,steel,0,-46.5,-3);
    box(frame,77,1.5,1,accent,0,-48,16.5);
    for(const dx of [-31,31]) for(const dz of [-17,11]) rod(frame,3,2,dark,dx,-52,dz);
    const px=side*31;
    add(frame,new T.PlaneGeometry(84,42),disk,0,25,-.65);
    rod(frame,5,4,dark,px,-44,-10);
    rod(frame,1.6,95,steel,px,4,-10);
    box(frame,39,3,4,steel,side*15.5,46,-10);
    box(frame,6,7,6,accent,px,46,-10);
    rod(frame,3,14,dark,0,46,-4).rotation.x=Math.PI/2;
    rod(frame,1.6,7,accent,0,46,0).rotation.x=Math.PI/2;
    // A static scale in the plane of the string, marked every 10 cm.
    for(let k=0;k<=8;k++){
      const w=k%2?3:6;
      box(frame,w,.7,1,k%2?steel:ivory,px-side*(w/2+1),46-k*10,-10);
    }
    const arm=new T.Group();frame.add(arm);arm.position.y=46;
    const thread=rod(arm,.72,1,material(0xd93d05),0,0,0);
    const ball=add(arm,new T.SphereGeometry(1,32,24),material(0xffffff,.23,.21),0,0,0);
    const cap=rod(arm,2,2,steel,0,0,0);
    const mark=box(frame,7,1.5,2,accent,px-side*4,0,-10);
    const shade=add(frame,new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x12283f,transparent:true,opacity:.4}),0,-45.93,0);
    shade.rotation.x=-Math.PI/2;
    return {frame,arm,ball,cap,thread,mark,shade};
  });
  let zoom=false,yaw=0,pitch=0,drag=null,disposed=false;
  function draw(){
    if(disposed||!canvas.clientWidth)return;
    camera.position.set(300*Math.sin(yaw)*Math.cos(pitch),300*Math.sin(pitch),300*Math.cos(yaw)*Math.cos(pitch));
    const center=zoom?new T.Vector3(44,24,0):new T.Vector3();
    camera.position.add(center);camera.up.copy(up);camera.lookAt(center);
    renderer.render(scene,camera);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||disposed)return;
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    renderer.setSize(w,h,false);
    const scale=zoom?Math.max(90/w,60/h):Math.max(184/w,132/h);
    Object.assign(camera,{left:-w*scale/2,right:w*scale/2,top:h*scale/2,bottom:-h*scale/2});
    camera.updateProjectionMatrix();draw();
  }
  function sync(conditions,angles){
    rigs.forEach(({arm,ball,cap,thread,mark,shade},i)=>{
      const L=conditions[i].length;
      thread.scale.y=L;thread.position.y=-L/2;
      const radius=LabWeights.radius(conditions[i].mass);
      ball.material.color.set(LabWeights.color(conditions[i].mass));
      ball.scale.setScalar(radius);
      ball.position.y=-L;cap.position.y=radius-L;
      arm.rotation.z=T.MathUtils.degToRad(angles[i]);
      mark.position.y=46-L;
      shade.position.x=L*Math.sin(arm.rotation.z);
      shade.scale.setScalar(radius*.78+(80-L)/14);
      shade.material.opacity=.08+.28*L/80;
    });
    draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  function project(obj){
    const v=obj.getWorldPosition(new T.Vector3()).project(camera);
    const r=canvas.getBoundingClientRect();
    return {x:r.left+(1+v.x)*r.width/2,y:r.top+(1-v.y)*r.height/2};
  }
  canvas.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    const bob=project(rigs[1].ball);
    const x=e.clientX,y=e.clientY;
    const hit=Math.hypot(x-bob.x,y-bob.y)<Math.max(25,canvas.clientHeight*.08);
    const mode=hit&&edit();
    drag={id:e.pointerId,x,y,yaw,pitch,mode};
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(drag.mode){
      const px=canvas.clientHeight/(camera.top-camera.bottom)*Math.cos(pitch);
      if(drag.mode.angle){
        const bounds=canvas.getBoundingClientRect();
        const v=new T.Vector3(2*(e.clientX-bounds.left)/bounds.width-1,1-2*(e.clientY-bounds.top)/bounds.height,0).unproject(camera);
        const dir=camera.getWorldDirection(new T.Vector3());
        v.addScaledVector(dir,-v.z/dir.z);
        const angle=Math.atan2(Math.abs(v.x-44),Math.max(.01,46-v.y));
        edit(Math.round(angle*18/Math.PI)-1);
      }else edit(drag.mode.index+Math.round(dy/(20*px)));
    }else if(!zoom){
      yaw=T.MathUtils.clamp(drag.yaw+dx*.009,-1.05,1.05);
      pitch=T.MathUtils.clamp(drag.pitch+dy*.006,0,.66);
      draw();
    }
  };
  canvas.onlostpointercapture=()=>{if(drag?.mode)edit("release");drag=null;canvas.style.cursor='grab'};
  canvas.addEventListener('webglcontextlost',fail);
  resize();
  return {sync,resize,focus(on){
    zoom=on;rigs[0].frame.visible=!on;yaw=0;pitch=0;resize();
  },view(a,b){yaw=a;pitch=b;draw()},dispose(){
    disposed=true;observer.disconnect();
    canvas.removeEventListener('webglcontextlost',fail);
    for(const r of resources)r.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }};
};

import * as T from 'three';
window.makeSpring3D=function(canvas,fail){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,13,-13,1,100);
  camera.position.z=40;
  scene.add(new T.HemisphereLight(0xffffff,0xa2c9ee,1.6));
  const key=new T.DirectionalLight(0xffffff,3);
  key.position.set(-3,7,5);scene.add(key);
  function add(shape,color,x,y,z){
    const m=new T.Mesh(shape,new T.MeshStandardMaterial({color,metalness:.28,roughness:.27}));
    m.position.set(x,y,z);scene.add(m);return m;
  }
  const metal=0xd4ecff;
  const box=(x,y,z,w,h,d,c)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  box(-6,0,-2,.44,24,1,metal);
  box(-4,11.4,0,5.6,.65,1,metal);
  box(-5,-12,0,7,.6,2,0x85adc8);
  const points=[];
  for(let i=0;i<=400;i++){
    const theta=i*Math.PI/16;
    points.push(new T.Vector3(Math.cos(theta),-i/40,Math.sin(theta)));
  }
  const coil=add(new T.TubeGeometry(new T.CatmullRomCurve3(points),400,.125,8,false),metal,-2,11,0);
  const pointer=box(-.7,1,1.4,5,.16,.4,0xffcb4a);
  const hook=box(-2,0,0,.13,1.55,.18,metal);
  const weight=add(new T.CylinderGeometry(1.5,1.5,1.6,32),0xffffff,-2,0,0);
  let w=0,h=0;
  function draw(value,mass){
    if(!canvas.clientWidth)return;
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight;
      renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);
      camera.left=-13*w/h;camera.right=-camera.left;camera.updateProjectionMatrix();
    }
    coil.scale.y=1+value/10;
    pointer.position.y=1-value;hook.position.y=.3-value;
    weight.visible=!!mass;
    if(mass){
      weight.scale.setScalar(.6+mass/400);
      weight.material.color.set(LabWeights.color(mass));
      weight.position.y=-.4-value-.8*weight.scale.y;
    }
    renderer.render(scene,camera);
  }
  canvas.addEventListener('webglcontextlost',fail);
  return {draw,dispose(){
    canvas.removeEventListener('webglcontextlost',fail);
    scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    renderer.dispose();renderer.forceContextLoss();
  }};
};

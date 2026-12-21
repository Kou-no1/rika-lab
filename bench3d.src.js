import * as T from 'three';

// The camera looks straight at the measurement plane to avoid parallax.
window.createBench=(canvas,lost)=>{
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true});
  if(!context)return null;
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-18,18,15,-15,1,150);
  camera.position.z=70;
  const light=new T.DirectionalLight(0xffffff,2.35);
  light.position.set(-7,10,15);scene.add(light,new T.HemisphereLight(0xf8ffff,0x9ebad2,1.8));
  const shapes={box:new T.BoxGeometry(),disc:new T.CylinderGeometry(.5,.5,1,48).rotateX(Math.PI/2),
    rod:new T.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2),ball:new T.SphereGeometry(.5,32,20)};
  shapes.lens=shapes.ball;
  shapes.spot=new T.CircleGeometry(.5,96);
  const pool=[],materials=new Map();
  let w,h;
  function draw(items){
    if(!canvas.clientWidth)return;
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight;
      renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false);
    }
    items.forEach(({kind,x,y,z,a,width,height,depth,color,glow},i)=>{
      const key=color+glow+(kind==='spot'?'light':'');
      if(kind==='spot'&&!materials.has(key)){
        materials.set(key,new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      }
      if(!materials.has(key))materials.set(key,glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.26,roughness:.37}));
      const mat=materials.get(key);
      if(!pool[i]){
        pool[i]=new T.Mesh(shapes[kind],mat);scene.add(pool[i]);
      }
      const obj=pool[i];obj.visible=true;obj.geometry=shapes[kind];obj.material=mat;
      obj.position.set(x,y,z);obj.rotation.z=a;obj.scale.set(width,height,depth);
    });
    for(let i=items.length;i<pool.length;i++)pool[i].visible=false;
    renderer.render(scene,camera);
  }
  canvas.addEventListener('webglcontextlost',lost);
  return {draw,dispose(){
    canvas.removeEventListener('webglcontextlost',lost);
    for(const item of new Set([...Object.values(shapes),...materials.values()]))item.dispose();
    renderer.dispose();renderer.forceContextLoss();
  }};
};

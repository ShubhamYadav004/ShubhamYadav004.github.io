'use strict';
// A closed trefoil, swept in a moving frame. The continuous line represents the testing cycle.
function makeLoop(steps=330, sides=80) {
  const {sin,cos,PI,sqrt}=Math, tau=2*PI;
  const unit=([x,y,z])=>{const m=1/sqrt(x*x+y*y+z*z);return [x*m,y*m,z*m]};
  const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
  const diff=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]];
  function path(t){return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.18*sin(3*t)]}
  function frame(t) {
    const p=path(t), tangent=unit(diff(path(t+.0001),path(t-.0001)));
    const u=unit(cross(tangent,[0,0,1])),v=cross(tangent,u);
    return a=>{
      let w=a+t*2+.25*sin(3*t),r=.807+.127*cos(3*a-3*t)+.035*cos(2*a);
      const h=cos(w)*r, k=sin(w)*r;
      return [p[0]+u[0]*h+v[0]*k,p[1]+u[1]*h+v[1]*k,p[2]+u[2]*h+v[2]*k]
    }
  }
  const aoSamples = Array.from({length:80},(_,i)=>path(i*tau/80));
  const count=(steps+1)*(sides+1);
  const data=new Float32Array(count*11), indices=new Uint16Array(steps*sides*6);
  for(let i=0,j=0,k=0;i<=steps;i++){
    const t=i*tau/steps, f=frame(t), fl=frame(t-.0001), fr=frame(t+.0001);
    for(let h=0;h<=sides;h++){
      let a=h*tau/sides, p=f(a), b=unit(diff(f(a+.0001),f(a-.0001))), n=unit(cross(b,diff(fr(a),fl(a))));
      const [x,y,z]=p,[nx,ny,nz]=n;
      let exposure=0;
      for (let l=0;l<aoSamples.length;l++){
        const q=aoSamples[l],dx=q[0]-x,dy=q[1]-y,dz=q[2]-z, dot=nx*dx+ny*dy+nz*dz+.52;
        if(dot>0) {const d2=dx*dx+dy*dy+dz*dz;exposure+=dot/(d2*d2)}
      }
      data.set([...p,...n,...b,Math.exp(-exposure*.42),h/sides],j);
      j+=11;
      if(i<steps&&h<sides){
        let s=i*(sides+1)+h,e=s+sides+1;
        indices.set([s,s+1,e,e,s+1,e+1],k); k+=6
      }
    }
  }
  return {data,indices}
}
function lightMap(N=384){
  const map=new Uint8ClampedArray(N*N*4),{exp,sqrt,pow,max,min}=Math;
  const gauss=x=>exp(-x*x);
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){
    let x=(2*i+1)/N-1,y=(2*j+1)/N-1,z=sqrt(max(0,1-x*x-y*y));
    let t=-.46*x+.815*y+.35*z;
    let red=.048+.47*pow(max(t,0),1.3)+.28*pow(max(-.93*x-.2*y+.15*z,0),3)+.10*pow(1-z,3);
    let glow= .21*gauss((t-.85)*11)+.38*gauss((t-.94)*44);
    let rim=gauss((z-.19)*6)*(.62+.38*y);
    let soft=gauss((x*.93+.27*y-.83)*9)*(.65-.28*y);
    let edge= .89*gauss((z-.07)*18)*(.52+.46*y)+.43*pow(max(0,.35*x+.88*y+.315*z),46)+.24*soft;
    red+=glow+rim*.86+soft*.61;
    let gleam=glow*.62+edge;
    let o=(j*N+i)*4;
    map[o]=(red+gleam)*255; map[o+1]=(red*.041+gleam*.78)*255;
    map[o+2]=(red*.162+gleam*.79)*255; map[o+3]=255;
  }
  return new Uint8Array(map.buffer);
}
function rotation(X,Y,Z){
  const [a,b,c]=[X,Y,Z].map(Math.sin),[d,e,f]=[X,Y,Z].map(Math.cos);
  return [e*f,e*c,-b, a*b*f-d*c,a*b*c+d*f,e*a, d*b*f+a*c,d*b*c-a*f,d*e]
}
// Browser renderer. Keep the pre-rendered still when WebGL or motion is unavailable.
(()=>{
  const canvas=document.querySelector('.art canvas'), root=document.documentElement;
  let gl, alive=false, visible=false, timer, start=0;
  const canMove=()=>!root.classList.contains('still') && !document.hidden && visible;
  function init(){
    if(alive)return true;
    gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'});
    if(!gl)return false;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      gl.attachShader(program,shader);
    }
    attach(gl.VERTEX_SHADER,`
      attribute vec3 p, n, tangent;
      attribute vec2 tex;
      uniform mat3 rotation;
      varying vec3 norm, side;
      varying vec2 coord;
      void main(){
        vec3 pos=rotation*p;
        gl_Position=vec4(pos.xy*.24-vec2(.054,0.),-pos.z*.18,1.);
        norm=rotation*n;
        side=rotation*tangent;
        coord=tex*vec2(.95+.065*pos.z,490.08845);
      }`);
    const d=gl.getExtension("OES_standard_derivatives");
    attach(gl.FRAGMENT_SHADER,(d?'#extension GL_OES_standard_derivatives : enable\n':'')+`
      precision highp float;
      varying vec3 norm, side;
      varying vec2 coord;
      uniform sampler2D studio;
      void main(){
        float grain=${d?'1.-smoothstep(1.6,4.6,fwidth(coord.y))':'1.'};
        vec3 N=normalize(norm+side*(.063*sin(coord.y)*grain));
        vec3 color=texture2D(studio,N.xy*.499+.5).rgb;
        gl_FragColor=vec4(color*coord.x*(.88+.12*cos(coord.y)*grain),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
    gl.useProgram(program);
    let {data,indices}=makeLoop();
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    for(const [name,size,offset] of [['p',3,0],['n',3,12],['tangent',3,24],['tex',2,36]]){
      let a=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,44,offset);
    }
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,lightMap(512));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
    const rot=gl.getUniformLocation(program,'rotation');
    let px=0,py=0,sx=0,sy=0,frame=0,clock=0;
    const area=document.querySelector('.hero-main');
    area.addEventListener('pointermove',e=>{
      const rect=area.getBoundingClientRect();
      px=((e.clientX-rect.left)/rect.width-.5)*.36;
      py=((e.clientY-rect.top)/rect.height-.5)*.32;
    });
    area.addEventListener('pointerleave',()=>{px=py=0});
    const resize=()=>{
      const size=Math.min(1440,Math.floor(canvas.clientWidth*Math.max(1.75,devicePixelRatio)));
      canvas.width=canvas.height=size;gl.viewport(0,0,size,size);
    }
    new ResizeObserver(resize).observe(canvas);resize();
    draw=(now)=>{
      if (!canMove())return;
      timer=requestAnimationFrame(draw);
      if(now-frame<32)return;
      clock+=Math.min(.06,(now-frame)*.001);frame=now;
      sx+=(px-sx)*.085;sy+=(py-sy)*.085;
      const angles=rotation(-.10+.18*Math.sin(clock*.45)+sy,-.18+.22*Math.sin(clock*.32)+sx,-.77+.24*Math.sin(clock*.30));
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(rot,false,angles);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      canvas.parentElement.classList.add('ready');
    };
    alive=true;return true
  }
  let draw;
  function update(){
    cancelAnimationFrame(timer);
    if(canMove()){
      if(init())timer=requestAnimationFrame(draw);
    } else if(root.classList.contains('still'))canvas.parentElement.classList.remove('ready');
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(timer);canvas.parentElement.classList.remove('ready');alive=false});
  canvas.addEventListener('webglcontextrestored',update);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  window.addEventListener('motionchange',update);
  document.addEventListener('visibilitychange',update);
})();

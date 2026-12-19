// Two folded hemispheres. Build the surface once and change only the camera
// angles when dragging. No render loop runs while the model is stationary.
export function createBrain(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(!gl) return null;
  const program=gl.createProgram();
  function shader(kind,source) {
    const part=gl.createShader(kind);
    gl.shaderSource(part,source);
    gl.compileShader(part);
    gl.attachShader(program,part);
    gl.deleteShader(part);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    layout(location=0) in vec3 position;
    uniform vec2 angle;
    out vec3 world;
    out vec3 local;
    void main(){
      vec2 c=cos(angle),s=sin(angle);
      vec3 p=position;
      p.xz=mat2(c.x,-s.x,s.x,c.x)*p.xz;
      p.yz=mat2(c.y,s.y,-s.y,c.y)*p.yz;
      world=p;
      local=position;
      gl_Position=vec4(p.x,-1.17*p.y,-.5*p.z,1.-.10*p.z);
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 world;
    in vec3 local;
    out vec4 color;
    void main(){
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      float light=max(0.,dot(n,normalize(vec3(-.45,-.85,.55))));
      float rim=pow(1.-abs(n.z),2.);
      float lines=smoothstep(.95,1.,cos(local.y*58.+sin(local.x*18.+local.z*5.)*2.8));
      vec3 base=mix(vec3(.028,.070,.15),vec3(.085,.395,.53),light);
      color=vec4(base+vec3(.18,.77,.78)*(rim*.62+lines*.22),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) {gl.deleteProgram(program);return null;}
  const vertices=[],indices=[];
  const rows=56,cols=80;
  const round=n=>Math.sign(n)*Math.abs(n)**.78;
  for(const side of [-1,1]){
    const start=vertices.length/3;
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      const a=2*Math.PI*i/cols,b=Math.PI*(j/rows-.5);
      const x=round(Math.cos(a)*Math.cos(b)),y=round(Math.sin(b)),z=round(Math.sin(a)*Math.cos(b));
      const fold=1+.043*Math.sin(y*16+Math.sin(z*7+x*5)*2.6)+.022*Math.cos(x*21+z*13+y*6);
      vertices.push(side*(.425+.387*x*fold),.65*y*fold+.057*z,.735*z*fold);
      if(i<cols && j<rows){
        const v=start+j*(cols+1)+i;
        indices.push(v,v+1,v+cols+1,v+1,v+cols+2,v+cols+1);
      }
    }
  }
  const mesh=gl.createBuffer(),faces=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(program);
  const angle=gl.getUniformLocation(program,'angle');
  canvas.dataset.ready='true';
  return {
    draw(yaw,pitch) {
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angle,yaw,pitch);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    },
    dispose() {
      gl.deleteBuffer(mesh);gl.deleteBuffer(faces);gl.deleteProgram(program);
      delete canvas.dataset.ready;
    }
  };
}

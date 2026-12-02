const vertex = `attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}`;
const fragment = `
precision highp float;
uniform vec2 u_size, u_source, u_pointer;
uniform vec2 u_end[4], u_control[4];
uniform float u_time, u_mobile;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float bayer(vec2 p){
 vec2 a=mod(floor(p),8.); float v=0.;
 for(int i=0;i<3;i++){vec2 b=mod(a,2.); v=v*4.+mod(2.*b.x+3.*b.y,4.); a=floor(a/2.);}
 return (v+.5)/64.;
}
vec2 curve(vec2 a,vec2 b,vec2 c,float t){return mix(mix(a,b,t),mix(b,c,t),t);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,u_size.y-gl_FragCoord.y); vec2 uv=p/u_size;
 float n=noise(p*.008+vec2(u_time*.012,-u_time*.008));
 float field=noise(p*.023-vec2(u_time*.02,0.));
 float bg=.018+.065*n+.025*field;
 float coreDist=length(p-u_source); float radius=mix(44.,26.,u_mobile);
 float orb=exp(-coreDist*coreDist/(radius*radius*.7));
 float rim=exp(-abs(coreDist-radius*.64)*.16)*.16;
 float textureOrb=(.55+.45*noise(p*.045+u_time*.035))*orb;
 float green=bg+textureOrb*.65+rim;
 float orange=0.; float white=textureOrb*.18;
 for(int j=0;j<4;j++){
   vec2 prev=u_source; float closest=10000.; float nearest=0.;
   for(int k=1;k<=8;k++){
    float t=float(k)/8.; vec2 next=curve(u_source,u_control[j],u_end[j],t);
    vec2 ab=next-prev; float h=clamp(dot(p-prev,ab)/max(dot(ab,ab),.001),0.,1.);
    float d=length(p-(prev+ab*h)); if(d<closest){closest=d; nearest=(float(k-1)+h)/8.;} prev=next;
   }
   float wav=.5+.5*sin(nearest*65.-u_time*2.5+float(j)*3.);
   float line=exp(-closest*.55)*(.28+.23*wav)+exp(-closest*.055)*.06;
   green+=line;
   float phase=mod(u_time-float(j)*2.1,8.4)/2.1;
   float travel=clamp(phase*1.35,0.,1.);
   float pulse=exp(-abs(nearest-travel)*32.)*exp(-closest*.18)*step(phase,.78);
   orange+=pulse*1.5; white+=pulse*.22;
 }
 float mouse=exp(-length(p-u_pointer)*.012); green+=mouse*.09;
 float d=bayer(gl_FragCoord.xy);
 vec3 ink=vec3(.043,.051,.043), forest=vec3(.37,.55,.42), paper=vec3(.945,.925,.875), tag=vec3(1.,.42,.208);
 vec3 col=ink;
 float g=clamp(green,0.,1.); if(g>d*.72+.05) col=forest;
 if(white>d*.65+.16) col=paper;
 if(orange>d*.9+.08) col=tag;
 gl_FragColor=vec4(col,1.);
}`;

export function startHero(scene: HTMLElement): () => void {
  const canvas = scene.querySelector("canvas")!;
  const source = scene.querySelector<HTMLElement>("[data-source]")!;
  const nodes = Array.from(scene.querySelectorAll<HTMLElement>("[data-node]"));
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return () => {};
  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error(error || "Shader compile failed");
    }
    return s;
  };
  let program: WebGLProgram;
  let vs: WebGLShader;
  let fs: WebGLShader;
  try {
    vs = shader(gl.VERTEX_SHADER, vertex);
    fs = shader(gl.FRAGMENT_SHADER, fragment);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || "Shader link failed");
  } catch {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return () => {};
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const size = uniform("u_size"),
    origin = uniform("u_source"),
    ends = uniform("u_end[0]"),
    controls = uniform("u_control[0]"),
    time = uniform("u_time"),
    pointer = uniform("u_pointer"),
    mobileUniform = uniform("u_mobile");
  let visible = true,
    lost = false,
    disposed = false,
    raf = 0,
    width = 1,
    height = 1,
    mouseX = -9999,
    mouseY = -9999;
  let clock = 0,
    last = 0;
  const layout = () => {
    const rect = scene.getBoundingClientRect();
    // One pixel represents roughly 2.5 CSS pixels, irrespective of display DPR.
    canvas.width = Math.max(1, Math.round(rect.width / 2.5));
    canvas.height = Math.max(1, Math.round(rect.height / 2.5));
    width = canvas.width;
    height = canvas.height;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(size, width, height);
    const point = (r: DOMRect) => [
      ((r.left + r.width / 2 - rect.left) / rect.width) * width,
      ((r.top + r.height / 2 - rect.top) / rect.height) * height,
    ];
    const a = point(source.getBoundingClientRect());
    const targets = nodes.map((node) =>
      point(node.querySelector(".hero__logo")!.getBoundingClientRect()),
    );
    const mobile = rect.width < 700;
    gl.uniform2f(origin, a[0], a[1]);
    gl.uniform1f(mobileUniform, mobile ? 1 : 0);
    gl.uniform2fv(ends, new Float32Array(targets.flat()));
    gl.uniform2fv(
      controls,
      new Float32Array(
        targets.flatMap((b) =>
          mobile ? [a[0], b[1] - (b[1] - a[1]) * 0.35] : [b[0] - (b[0] - a[0]) * 0.42, a[1]],
        ),
      ),
    );
  };
  const captions = (seconds: number, reduced: boolean) =>
    nodes.forEach((node, i) => {
      const rule = node.querySelector<HTMLElement>("[data-rule]")!;
      const text = rule.dataset.fullRule || "";
      const phase = (((seconds - i * 2.1) % 8.4) + 8.4) % 8.4;
      const active = !reduced && phase >= 1.6 && phase < 3.5;
      node.classList.toggle("is-active", active);
      rule.textContent = reduced
        ? text
        : active
          ? text.slice(0, Math.max(1, Math.floor((phase - 1.6) * 35)))
          : "";
    });
  const draw = () => {
    if (disposed || lost) return;
    gl.uniform1f(time, clock);
    gl.uniform2f(pointer, mouseX, mouseY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    captions(clock, media.matches);
    scene.classList.add("is-ready");
  };
  const tick = (now: number) => {
    raf = 0;
    if (disposed || lost || !visible || document.hidden || media.matches) return;
    if (last) clock += Math.min((now - last) / 1000, 0.1);
    last = now;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (!lost && !disposed) {
      if (media.matches) draw();
      else if (visible && !document.hidden) raf = requestAnimationFrame(tick);
    }
  };
  const resize = () => {
    if (!lost) {
      layout();
      draw();
    }
  };
  const move = (e: PointerEvent) => {
    const r = scene.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * width;
    mouseY = ((e.clientY - r.top) / r.height) * height;
  };
  const leave = () => {
    mouseX = -9999;
    mouseY = -9999;
  };
  const contextLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    scene.classList.remove("is-ready");
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    captions(clock, true);
  };
  const contextRestored = () => {
    // Recreate all GL resources by restarting the controller.
    cleanup();
    const restart = startHero(scene);
    cleanupRestart = restart;
  };
  let cleanupRestart: (() => void) | undefined;
  const observer = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    sync();
  });
  observer.observe(scene);
  const ro = new ResizeObserver(resize);
  ro.observe(scene);
  media.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  scene.addEventListener("pointermove", move);
  scene.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", contextRestored);
  layout();
  draw();
  sync();
  const cleanup = () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    observer.disconnect();
    ro.disconnect();
    media.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
    scene.removeEventListener("pointermove", move);
    scene.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", contextLost);
    canvas.removeEventListener("webglcontextrestored", contextRestored);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    scene.classList.remove("is-ready");
  };
  return () => {
    cleanupRestart?.();
    cleanup();
  };
}

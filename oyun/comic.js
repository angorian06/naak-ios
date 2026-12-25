/* Çizgi roman tarzı: düz gölge, noktalı baskı (halftone), siyah kontur. */
(function (root) {
  const T = root.THREE, lin = c => new T.Color(c).convertSRGBToLinear(), INK = "#14110f";
  const uW = { value: .01 }, uC = { value: 5 };
  const ramp = new T.DataTexture(new Uint8Array([158, 226, 255]), 3, 1, T.LuminanceFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
  // dots: gölgede kalan yerlerde noktalı baskının gücü
  function mat(p, dots) {
    const m = new T.MeshToonMaterial({ gradientMap: ramp, toneMapped: false, ...p });
    m.onBeforeCompile = s => { s.uniforms.uC = uC; s.fragmentShader = "uniform float uC;\n" + s.fragmentShader.replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );",
      `float lt=dot(reflectedLight.directDiffuse,vec3(.333))/max(.004,dot(diffuseColor.rgb,vec3(.333)));vec2 hp=mat2(.707,.707,-.707,.707)*gl_FragCoord.xy/uC;float hd=length(fract(hp)-.5);float hk=(1.-smoothstep(.42,.6,lt))*smoothstep(.4,.3,hd)*${(dots === undefined ? .5 : dots).toFixed(2)};
      gl_FragColor=vec4(mix(outgoingLight,outgoingLight*.25,hk),diffuseColor.a);`); };
    m.customProgramCacheKey = () => "comic" + dots; return m;
  }
  function ink(skin) { // ters yüzlü kabuk: kontur
    const m = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, toneMapped: false, skinning: !!skin });
    m.onBeforeCompile = s => { s.uniforms.uW = uW; s.vertexShader = "uniform float uW;" + (skin ? "attribute float ink;" : "") + "\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position+normalize(normal)*uW" + (skin ? "*1.7*ink;" : ";")); };
    m.customProgramCacheKey = () => "ink" + !!skin; return m;
  }
  const inkS = ink(true), inkM = ink(false), inkFlat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide, toneMapped: false });
  function dress(scene, thin) { // yüklenen modele malzeme ve kontur
    const add = []; scene.traverse(o => { if (!o.isMesh) return; const map = o.material.map; map.anisotropy = 8; o.material = mat({ map, skinning: true, color: new T.Color(1.42, 1.4, 1.36) }, .3); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; add.push(o); });
    for (const o of add) { const p = o.geometry.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = thin && thin(p.getX(i), p.getY(i), p.getZ(i)) ? .12 : 1; o.geometry.setAttribute("ink", new T.BufferAttribute(a, 1)); const k = new T.SkinnedMesh(o.geometry, inkS); k.bind(o.skeleton, o.bindMatrix); k.frustumCulled = false; o.parent.add(k); }
  }

  root.NaakComic = { mat, dress, inkM, uW, uC, lin };
})(window);

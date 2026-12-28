// Read the same panorama as the sky. The skyline below the glass horizon is a
// coarse approximation so the ride does not require an extra cube-camera pass.
export function reflectSky(shader, scene) {
  const a = scene.backgroundRotation.y
  shader.uniforms.glassSky = { value: scene.background }
  shader.uniforms.glassYaw = { value: [Math.cos(a), Math.sin(a)] }
  shader.fragmentShader = shader.fragmentShader.replace('void main() {', `
    uniform sampler2D glassSky;
    uniform vec2 glassYaw;
    vec3 glazing(vec3 tint) {
      vec3 view = normalize(vViewPosition);
      vec3 normal = normalize(vNormal);
      vec3 ray = inverseTransformDirection(reflect(-view,normal),viewMatrix);
      float rim = 1. - abs(dot(normal,view));
      vec3 pos = cameraPosition - inverseTransformDirection(view,viewMatrix)*length(vViewPosition);
      vec2 site = pos.xz + ray.xz * 105.;
      float bay = floor(dot(site,vec2(.061,.083)));
      float tower = fract(sin(bay*31.14)*962.64);
      float horizon = smoothstep(-.02,.012,ray.y - tower*tower*.24);
      float ribbon = step(.2,fract(ray.y*33.));
      vec3 city = mix(vec3(.038,.074,.041),vec3(.10,.17,.20)*(1.+.38*ribbon+.6*tower),
                      smoothstep(-.05,.12,ray.y));
      ray.xz = mat2(glassYaw.x,glassYaw.y,-glassYaw.y,glassYaw.x)*ray.xz;
      ray.y = max(.01,ray.y);
      vec3 sky = texture2D(glassSky,equirectUv(normalize(ray))).rgb;
      return tint * mix(city,sky,horizon)*(.26+.29*rim*rim);
    }
    void main() {
  `)
}

export function reflectiveGlass(material,scene) {
  material.onBeforeCompile = shader => {
    reflectSky(shader,scene)
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      totalEmissiveRadiance += glazing(vec3(.79,.94,.99)) * clamp(diffuseColor.g*4.,.25,1.);
    `)
  }
  return material
}

#version 300 es
precision highp float;

uniform sampler2D stamp;
uniform float time;
in vec3 local;
in vec3 localNormal;
in vec3 eye;
in vec3 vx;
in vec3 vy;
in vec3 vz;
in float shade;
out vec4 color;

float shine(float x, float center, float width) {
  float v = (x - center) / width;
  return exp(-v*v);
}

void main() {
  vec3 n = normalize(localNormal);
  float radius = length(local.xz);
  float angle = atan(local.z,local.x);
  float face = smoothstep(.96,.995,abs(n.y));
  // Radial milling around the edge catches narrow strips of light.
  float ribbed = (1. - smoothstep(.048,.065,abs(local.y))) * step(.998,radius);
  float ribs = cos(150. * angle);
  n.xz += vec2(-local.z,local.x) * (.049 * ribs * ribbed);
  vec2 uv = local.xz * .5 + .5;
  float ink = texture(stamp,uv).r * face;
  vec2 h = vec2(.0025,0.);
  vec2 gradient = vec2(
    texture(stamp,uv+h.xy).r - texture(stamp,uv-h.xy).r,
    texture(stamp,uv+h.yx).r - texture(stamp,uv-h.yx).r
  );
  n.xz -= gradient * face * .53;
  n.xz += local.xz * sin(radius*540.)*.008 * face;
  n = normalize(mat3(vx,vy,vz) * n);
  vec3 v = normalize(eye);
  vec3 r = reflect(-v,n);
  float fresnel = pow(1. - abs(dot(n,v)), 3.);
  float light = clamp(.42 + .6*dot(n,normalize(vec3(-.67,.66,.42))),.02,1.);
  float sheen = clamp(.5 + .47 * sin(5. * r.x + 1.8 * r.y + sin(time * .57)),0.,1.);
  float broad = shine(r.x + .26*r.y, -.52+.24*sin(time*.8), .36);
  float left = shine(r.x + .2*r.y, -.66+.075*sin(time*.75), .065);
  float right = shine(r.x - .09*r.y, .81, .1);
  float crown = shine(r.y + .26*r.x, .7, .115);
  float gleam = pow(max(dot(r,normalize(vec3(-.35,.67,.67))),0.),28.);
  float strip = .76*left + .9*right + crown*.77 + .66*gleam;

  vec3 base = mix(vec3(.006,.026,.13), vec3(.027,.155,.86), light*.71 + sheen*.29);
  base += vec3(.04,.19,.56) * broad;
  base += vec3(.11,.29,.71) * fresnel;
  base += vec3(.03,.13,.34) * pow(max(0.,-r.y),8.);
  float lip = smoothstep(.88,.9,radius) * (1.-smoothstep(.97,.986,radius)) * face;
  base *= 1. + lip*.37;
  base *= 1. - .32 * ribbed * (.5+.5*ribs);
  base = mix(base,vec3(.39,.63,1.) + vec3(.56,.39,.2)*(light*.48 + broad*.49 + sheen*.3),ink);
  base += vec3(.65,.77,1.) * strip * (1. - face*.43);
  base += vec3(.56,.69,1.) * pow(max(dot(n,normalize(vec3(.35,.8,.48))),0.),44.)*.36;
  float distanceFade = 1. - smoothstep(5.7,12.,length(eye))*.79;
  color = vec4(base * shade * distanceFade, 1.);
}

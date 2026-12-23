#version 300 es
precision highp float;

layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec4 placement;
layout(location = 3) in vec4 attitude;

uniform mat3 camera;
uniform vec3 lens;
uniform vec2 center;
uniform float targetHeight;

out vec3 local;
out vec3 localNormal;
out vec3 eye;
out vec3 vx;
out vec3 vy;
out vec3 vz;
out float shade;

void main() {
  float c = cos(attitude.x), s = sin(attitude.x);
  float ca = cos(attitude.y), sa = sin(attitude.y);
  float cr = cos(attitude.z), sr = sin(attitude.z);
  mat3 yaw = mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  mat3 pitch = mat3(1.,0.,0., 0.,ca,sa, 0.,-sa,ca);
  mat3 roll = mat3(cr,sr,0., -sr,cr,0., 0.,0.,1.);
  mat3 model = camera * roll * pitch * yaw;
  local = position;
  localNormal = normal;
  vx = model[0];
  vy = model[1];
  vz = model[2];
  vec3 world = placement.xyz - vec3(0.,targetHeight,0.);
  vec3 p = camera * world + model * position * placement.w;
  float d = lens.z - p.z;
  eye = vec3(-p.xy,d);
  shade = attitude.w;
  gl_Position = vec4(p.xy * lens.xy + center * d, 1.01 * d - .2, d);
}

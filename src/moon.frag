#version 300 es
precision highp float;

uniform sampler2D albedo;
uniform sampler2D relief;
uniform vec3 sun;
uniform vec2 rotation;
in vec2 xy;
out vec4 color;

void main() {
  // Intersect the orthographic viewing ray with a unit sphere.
  float r2 = dot(xy, xy);
  float edge = (1. - r2) / fwidth(r2);
  if (edge < -.5) discard;
  vec3 p = vec3(xy, sqrt(max(0., 1. - r2)));
  float c = cos(rotation.y), s = sin(rotation.y);
  mat3 pitch = mat3(1,0,0, 0,c,-s, 0,s,c);
  vec3 local = pitch * p;
  float lon = atan(local.x, local.z);
  float lat = asin(clamp(local.y, -1., 1.));
  vec2 uv = vec2(.5 + (lon + rotation.x) / 6.2831853, .5 - lat / 3.14159265);
  vec3 rock = texture(albedo, uv, -.5).rgb;
  vec3 elevation = texture(relief, uv, -.65).rgb;
  vec3 east = vec3(cos(lon), 0., -sin(lon));
  vec3 north = cross(local, east);
  vec2 slope = (elevation.xy - 128./255.) * 3.3;
  vec3 n = transpose(pitch) * normalize(local + east * slope.x + north * slope.y);
  float incidence = dot(p, sun);
  float direct = max(0., dot(n, sun));
  // Lunar regolith scatters light back toward the observer. Suppress isolated
  // sunlit ridges beyond the horizon, but keep relief along the terminator.
  float scattering = direct / (direct + max(.04, n.z));
  float exposure = (.81 * scattering + .69 * direct) * smoothstep(-.065, .14, incidence);
  float earthshine = .063 + .067 * smoothstep(-1., .2, incidence);
  float rim = pow(1. - p.z, 3.);
  vec3 tint = mix(vec3(.91,.93,.98), vec3(1.,.961,.90), smoothstep(-.2,.4,incidence));
  vec3 stone = pow(rock, vec3(1.52)) * 1.53;
  stone = mix(stone, vec3(dot(stone, vec3(.3,.59,.11))), .45);
  vec3 rgb = stone * tint * (earthshine + exposure);
  rgb += vec3(1., .88, .69) * rim * (.048 + max(.0, incidence) * .47);
  rgb = min(rgb, .64) + .39 * (1. - exp(-max(rgb - .64, 0.) / .39));
  color = vec4(rgb, clamp(edge+.5, 0., 1.));
}

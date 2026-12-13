import { GlobeConfiguration } from "#src/services/visual/GlobeConfiguration";
import { BackSide, Color, Mesh, ShaderMaterial, SphereGeometry } from "three";

const { atmosphereColor, atmosphereScale, radius } = GlobeConfiguration;
// A rim of colour on the side of the sphere facing away from the camera: the cheapest edge there is, which is what lets
// The renderer leave antialiasing off. It fades by alpha rather than adding light, so it reads the same over a light
// Page and a dark one
export const createHalo = () =>
  new Mesh(
    new SphereGeometry(radius * atmosphereScale, 48, 48),
    new ShaderMaterial({
      fragmentShader: `
        uniform vec3 color;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(max(0.0, 0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
          gl_FragColor = vec4(color, clamp(intensity, 0.0, 1.0));
        }
      `,
      side: BackSide,
      transparent: true,
      uniforms: { color: { value: new Color(atmosphereColor) } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
    }),
  );

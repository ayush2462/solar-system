import { defineConfig } from 'vite'
import glsl from 'vite-plugin-glsl'

export default defineConfig({
  plugins: [
    glsl({
      include: [
        '**/*.glsl',
        '**/*.vert',
        '**/*.frag',
      ],
    }),
  ],

  server: {
    port: 5173,
    open: true,
  },

  build: {
    target: 'es2022',
    sourcemap: true,
  },

  assetsInclude: [
    '**/*.glb',
    '**/*.gltf',
    '**/*.hdr',
    '**/*.ktx2',
  ],
})
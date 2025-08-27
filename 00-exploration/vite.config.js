import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import mkcert from 'vite-plugin-mkcert'
import glsl from 'vite-plugin-glsl'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const isDev = command === 'serve'
  
  return {
    plugins: [
      react({
        jsxRuntime: 'automatic'
      }),
      // mkcert(), // Auto-generates HTTPS certificates (disabled for demo)
      glsl({
        include: ['**/*.glsl', '**/*.vert', '**/*.frag'],
        compress: !isDev,
        watch: isDev
      })
    ],
    
    server: {
      // https: true, // Required for WebXR/spatial features (disabled for demo)
      host: true,  // Allow external connections
      port: 3000,
      hmr: {
        overlay: true
      }
    },
    
    optimizeDeps: {
      include: [
        'three',
        'webxr-polyfill'
      ],
      exclude: [
        'three-mesh-bvh',
        'three-subdivide'
      ]
    },
    
    assetsInclude: [
      '**/*.hdr',
      '**/*.glb',
      '**/*.gltf',
      '**/*.usdz',
      '**/*.vrm'
    ],
    
    define: {
      __WEBSPATIAL_ENV__: JSON.stringify(mode),
      __XR_DEBUG__: JSON.stringify(isDev)
    },
    
    build: {
      target: 'esnext',
      minify: 'esbuild',
      sourcemap: isDev,
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split('.')
            const extType = info[info.length - 1]
            
            if (/^(glb|gltf|usdz)$/i.test(extType)) {
              return `models/[name]-[hash][extname]`
            }
            if (/^(hdr|exr)$/i.test(extType)) {
              return `environments/[name]-[hash][extname]`
            }
            return `assets/[name]-[hash][extname]`
          },
          manualChunks: {
            'react-vendor': ['react', 'react-dom']
          }
        }
      }
    },
    
    resolve: {
      alias: {
        '@': '/src',
        '@components': '/src/components',
        '@spatial': '/src/components/spatial',
        '@hooks': '/src/hooks',
        '@utils': '/src/utils'
      }
    }
  }
})

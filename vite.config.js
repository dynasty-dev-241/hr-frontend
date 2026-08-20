import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [
    react({
      // Disables Fast Refresh preamble injection during production builds
      fastRefresh: mode !== 'production',
    }),
  ],
  server: {
    allowedHosts: ['hr-nexus-uo7q.onrender.com'],
    proxy: {
      '/api-jobs': {
        target: 'https://arbeitnow.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-jobs/, ''),
      },
      '/api-findwork': {
        target: 'https://findwork.dev',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api-findwork/, ''),
      },
    },
  },
}))


// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     allowedHosts: [
//       'hr-nexus-uo7q.onrender.com'
//     ],
//     proxy: {
//       '/api-jobs': {
//         target: 'https://arbeitnow.com',
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/api-jobs/, ''),
//       },
//       '/api-findwork': {
//         target: 'https://findwork.dev',
//         changeOrigin: true,
//         rewrite: (path) => path.replace(/^\/api-findwork/, ''),
//       },
//     },
//   },
// })


// // import { defineConfig } from 'vite'
// // import react from '@vitejs/plugin-react'

// // // https://vite.dev/config/
// // export default defineConfig({
// //   plugins: [react()],
// // })

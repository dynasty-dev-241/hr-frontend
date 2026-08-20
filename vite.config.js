import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// console.log("========== VERCEL BUILD ENV ==========");
// console.log("VITE_BASE_URL:", process.env.VITE_BASE_URL);
// console.log("======================================");

console.log("VITE_TEST_BASE_URL:", import.meta.env.VITE_TEST_BASE_URL);
console.log("VITE_BASE_URL:", import.meta.env.VITE_BASE_URL);

export default defineConfig({
  plugins: [react()],
  server: {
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
})


// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })

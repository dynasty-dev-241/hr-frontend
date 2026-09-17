// import axios from 'axios';

// const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
//   headers: {
//     'Content-Type': 'application/json',
//   },
// });

// // Interceptor: Attach JWT Token
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('authToken');
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Interceptor: Handle Suspended / Expired Sessions
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     if (error.response?.data?.code === 'ACCOUNT_SUSPENDED') {
//       // Trigger event or modal for suspended users
//       window.dispatchEvent(new CustomEvent('user-suspended', { detail: error.response.data }));
//     } else if (error.response?.status === 401) {
//       localStorage.removeItem('authToken');
//       localStorage.removeItem('userName');
//       window.location.href = '/login';
//     }
//     return Promise.reject(error);
//   }
// );

// export default api;
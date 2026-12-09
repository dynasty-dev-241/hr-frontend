
const API_BASE_URL =
  // import.meta.env.VITE_BASE_URL ||
  // "https://hr-backend-0odh.onrender.com/api/v1";
  import.meta.env.VITE_BASE_URL ||
  "https://hr-backend-yrwl.onrender.com/api/v1";

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("authToken");

  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  // Let the browser set the multipart Content-Type and boundary.
  if (isFormData) {
    headers.delete("Content-Type");
  } else if (options.body != null && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    const data = await res.clone().json().catch(() => ({}));

    if (
      data.code === "TOKEN_EXPIRED" ||
      data.message === "Token expired"
    ) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("userName");
      window.location.href = "/login";
      return;
    }
  }

  return res;
}



// const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';

// export async function apiFetch(path, options = {}) {
//   const token = localStorage.getItem('authToken');

//   const res = await fetch(`${API_BASE_URL}${path}`, {
//     ...options,
//     headers: {
//       'Content-Type': 'application/json',
//       ...(token ? { Authorization: `Bearer ${token}` } : {}),
//       ...options.headers,
//     },
//   });

//   if (res.status === 401) {
//     const data = await res.clone().json().catch(() => ({}));
//     if (data.code === 'TOKEN_EXPIRED' || data.message === 'Token expired') {
//       localStorage.removeItem('authToken');
//       localStorage.removeItem('userName');
//       window.location.href = '/login';
//       return; // stop here — component that called this won't get a normal response
//     }
//   }

//   return res;
// }
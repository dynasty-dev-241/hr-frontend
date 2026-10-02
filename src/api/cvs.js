import { apiFetch } from "../lib/apiClient";

const request = async (path, options = {}) => {
    const res = await apiFetch(path, options);

    if (!res) return; // apiFetch already handled token expiry + redirect

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || `Request failed with status ${res.status}`);
    }

    return data;
};

export const getCVs = () => request("/cvs");

export const getCVById = (id) => request(`/cvs/${id}`);

export const createCV = (payload) =>
    request("/cvs/new", {
        method: "POST",
        body: JSON.stringify(payload),
    });

export const updateCV = (id, payload) =>
    request(`/cvs/update-cv/${id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
    });

export const deleteCV = (id) =>
    request(`/cvs/delete-cv/${id}`, {
        method: "DELETE",
    });

// Renders the CV to PDF (Reactive Resume via util.signup.com.ng). Slow: several seconds.
export const renderCV = (id) =>
    request(`/cvs/render-cv/${id}`, {
        method: "POST",
    });


// // console.log("Vite environment:", import.meta.env);
// // console.log("VITE_BASE_URL:", import.meta.env.VITE_BASE_URL);

// import { apiFetch } from "../lib/apiClient";

// // const API_BASE_URL = import.meta.env.VITE_BASE_URL;

// const API_BASE_URL = import.meta.env.VITE_BASE_URL || 'https://hr-backend-0odh.onrender.com/api/v1';
// // console.log(API_BASE_URL);

// const getToken = () => localStorage.getItem("authToken"); // adjust key name if yours differs

// const request = async (path, options = {}) => {
//     const token = getToken();

//     // const res = await fetch(`${API_BASE_URL}${path}`, {
//     //     ...options,
//     //     headers: {
//     //         "Content-Type": "application/json",
//     //         ...(token && { Authorization: `Bearer ${token}` }),
//     //         ...options.headers,
//     //     },
//     // });

//     const res = await apiFetch();

//     const data = await res.json().catch(() => ({}));

//     if (!res.ok) {
//         throw new Error(data.message || `Request failed with status ${res.status}`);
//     }

//     return data;
// };

// export const getCVs = () => request("/cvs");

// export const getCVById = (id) => request(`/cvs/${id}`);

// export const createCV = (payload) =>
//     request("/cvs/new", {
//         method: "POST",
//         body: JSON.stringify(payload),
//     });

// export const updateCV = (id, payload) =>
//     request(`/cvs/update-cv/${id}`, {
//         method: "PATCH",
//         body: JSON.stringify(payload),
//     });

// export const deleteCV = (id) =>
//     request(`/cvs/delete-cv/${id}`, {
//         method: "DELETE",
//     });
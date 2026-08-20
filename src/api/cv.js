const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000/api";

const getToken = () => localStorage.getItem("authToken"); // adjust key name if yours differs

const request = async (path, options = {}) => {
    const token = getToken();

    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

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
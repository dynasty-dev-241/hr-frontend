export const handleLogin = () => {
    window.location.href = "https://signup.com.ng/sso/authorize?service=cv-app";
}

export const handleRegister = () => {
    window.location.href = "https://signup.com.ng";
}

const API_BASE_URL = import.meta.env.VITE_BASE_URL || "https://hr-backend-0odh.onrender.com/api/v1";

export const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/auth/google`;
}

export const handleBackToHome = () => {
    window.location.href = "https://hr-platform-ui-jade.vercel.app/";
}

export const handleBackToJobs = () => {
        window.location.href = "https://hr-platform-ui-jade.vercel.app/dashboard/jobs";
}
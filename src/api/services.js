// import api from './axios';

// // --- JOBS & MODERATION ---
// export const fetchPlatformJobs = (params) => api.get('/jobs/platform', { params });
// export const moderateJobPost = (jobId, data) => api.patch(`/admin/jobs/${jobId}/moderate`, data);
// export const fetchAdminModerationQueue = (params) => api.get('/admin/jobs/queue', { params });

// // --- APPEALS ---
// export const submitAccountAppeal = (data) => api.post('/appeals', data);
// export const fetchMyAppeals = () => api.get('/appeals/my-status');
// export const reviewUserAppeal = (appealId, data) => api.patch(`/appeals/${appealId}/review`, data);

// // --- AUDIT LOGS ---
// export const fetchAuditLogs = (params) => api.get('/admin/audit-logs', { params });
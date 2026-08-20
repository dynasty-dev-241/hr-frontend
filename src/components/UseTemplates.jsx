// useTemplates.js
// Shared fetch logic for the CV templates endpoint.
// Used by both the public (logged-out) and authed template galleries.

import { useEffect, useState } from 'react';


// const TEMPLATES_ENDPOINT = import.meta.env.TEMPLATES_ENDPOINT || https://://cv.signup.com.ng/v1/api/templates;

const TEMPLATES_ENDPOINT = 'https://cv.signup.com.ng/v1/api/templates';

export function useTemplates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const fetchTemplates = async () => {
            try {
                const res = await fetch(TEMPLATES_ENDPOINT);
                const data = await res.json();

                if (!cancelled) {
                    if (data.status === 'success') {
                        setTemplates(data.data.filter((t) => t.is_active));
                    } else {
                        setError('Could not load templates');
                    }
                }
            } catch (err) {
                if (!cancelled) {
                    console.error('Failed to fetch templates:', err);
                    setError('Could not load templates');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchTemplates();
        return () => {
            cancelled = true;
        };
    }, []);

    return { templates, loading, error };
}

// Cloudinary can rasterize a PDF's first page to a JPG on the fly.
// We insert a transformation segment right after "/upload/":
//   .../upload/v123/resumes/abc.pdf
//   → .../upload/pg_1,f_jpg,w_500,q_auto/v123/resumes/abc.jpg
export function getThumbnailUrl(pdfUrl, width = 500) {
    if (!pdfUrl.includes('/upload/')) return pdfUrl;

    const transformed = pdfUrl.replace(
        '/upload/',
        `/upload/pg_1,f_jpg,w_${width},q_auto/`
    );
    return transformed.replace(/\.pdf$/i, '.jpg');
}
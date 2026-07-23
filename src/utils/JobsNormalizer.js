// Normalizer for Arbeitnow jobs:

export function normalizeArbeitnow(job) {
    return {
        id: job.slug,
        title: job.title,
        company: job.company_name,
        location: job.location,
        remote: job.remote,
        type: normalizeJobType(job.job_types),
        tags: job.tags ?? [],
        description: job.description,
        createdAt: job.created_at,
        url: job.url,
        source: "Arbeitnow",
        logo: null
    };
}

// Normalizer for findwork

export function normalizeFindWork(job) {
    return {
        id: job.id,
        title: job.role,
        company: job.company_name,
        location: job.location ?? "Remote",
        remote: job.remote,
        type: job.employment_type
            ? capitalizeWords(job.employment_type)
            : null,
        tags: job.keywords ?? [],
        description: job.text,
        createdAt: job.date_posted,
        url: job.url,
        source: job.source,
        logo: job.logo
    };
}

// AuthedTemplateGallery.jsx
// Shown to signed-in users: the full template catalog with search,
// and selecting a card moves the user into the CV editor with that template.

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTemplates } from '../components/UseTemplates';
import TemplateCard from '../components/TemplateCard';
import TemplateCardSkeleton from '../components/TemplateCardSkeleton';

export default function AuthedTemplateGallery() {
    const { templates, loading, error } = useTemplates();
    const [query, setQuery] = useState('');
    const navigate = useNavigate();

    const filtered = useMemo(() => {
        if (!query.trim()) return templates;
        const q = query.toLowerCase();
        return templates.filter((t) => t.name.toLowerCase().includes(q));
    }, [templates, query]);

    const handleSelect = (template) => {
        navigate(`/dashboard/cv/editor?templateId=${template.id}`);
    };

    if (error) {
        return (
            <p className="text-sm text-red-600">
                We couldn't load your templates right now. Please try again shortly.
            </p>
        );
    }

    return (
        <section>
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-slate-900">Choose a template</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {loading ? 'Loading templates…' : `${templates.length} templates available`}
                    </p>
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search templates…"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm
                               focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                               sm:w-64"
                />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-1 lg:grid-cols-3">
                {loading
                    ? Array.from({ length: 10 }).map((_, i) => <TemplateCardSkeleton key={i} />)
                    : filtered.map((template) => (
                          <TemplateCard
                              key={template.id}
                              template={template}
                              onSelect={handleSelect}
                          />
                      ))}
            </div>

            {!loading && filtered.length === 0 && (
                <p className="mt-10 text-center text-sm text-slate-500">
                    No templates match "{query}". Try a different search.
                </p>
            )}
        </section>
    );
}

// PublicTemplateGallery.jsx
// Shown to logged-out visitors: a teaser grid of templates + a CTA that
// routes to sign-in to unlock the full catalog.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTemplates } from './UseTemplates';
import TemplateCard from './TemplateCard';
import TemplateCardSkeleton from './TemplateCardSkeleton';
import Navbar from './Navbar';

const PREVIEW_COUNT = 6;

export default function PublicTemplateGallery() {
    const { templates, loading, error } = useTemplates();
    const navigate = useNavigate();

    const preview = templates.slice(0, PREVIEW_COUNT);
    const remaining = Math.max(templates.length - PREVIEW_COUNT, 0);

    const goToSignIn = () => {
        navigate('/login', { state: { redirectTo: '/templates' } });
    };

    if (error) {
        return (
            <p className="text-sm text-red-600">
                We couldn't load template previews right now. Please try again shortly.
            </p>
        );
    }

    return (
        <React.Fragment>
            <Navbar />
            <section className='p-4'>
                <div className="mb-6 flex items-end justify-between p-4">
                    <div>
                        <h2 className="text-xl font-semibold text-slate-900 mt-4 text-center">
                            CV templates built for the Nigerian job market
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 text-center">
                            A preview of what's available, sign in to browse the full library.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {loading
                        ? Array.from({ length: PREVIEW_COUNT }).map((_, i) => (
                            <TemplateCardSkeleton key={i} />
                        ))
                        : preview.map((template) => (
                            <TemplateCard
                                key={template.id}
                                template={template}
                                onSelect={goToSignIn}
                            />
                        ))}
                </div>

                {!loading && remaining > 0 && (
                    <div className="mt-8 flex flex-col items-center gap-2 rounded-xl border border-dashed
                                 border-blue-200 bg-blue-50/60 px-6 py-8 text-center">
                        <p className="text-sm text-slate-600">
                            +{remaining} more template{remaining === 1 ? '' : 's'} waiting for you...
                        </p>
                        <button
                            type="button"
                            onClick={goToSignIn}
                            className="mt-1 rounded-full bg-[#00A86B] px-6 py-2.5 text-sm font-semibold
                                   text-white shadow-sm transition-colors hover:bg-green-700
                                   focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500
                                   focus-visible:ring-offset-2 cursor-pointer"
                        >
                            Sign in to see all templates
                        </button>
                    </div>
                )}
            </section>
        </React.Fragment>
    );
}

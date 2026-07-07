// TemplateCard.jsx
import { getThumbnailUrl } from './useTemplates';

export default function TemplateCard({ template, onSelect }) {
    return (
        <button
            type="button"
            onClick={() => onSelect?.(template)}
            className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200
                       bg-white text-left shadow-sm transition-all duration-200
                       hover:-translate-y-1 hover:shadow-lg hover:border-green-300 focus:outline-none
                       focus-visible:ring-2 focus-visible:ring-blue-500"
        >
            <div className="aspect-[3/4] w-full overflow-hidden bg-slate-100">
                <img
                    src={getThumbnailUrl(template.url)}
                    alt={`${template.name} CV template preview`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-300
                               group-hover:scale-[1.03]"
                />
            </div>
            <div className="flex items-center justify-between px-3 py-2.5">
                <span className="text-sm font-medium text-slate-800">{template.name}</span>
                <span className="text-xs font-medium text-blue-600 opacity-0 transition-opacity
                                  group-hover:opacity-100 cursor-pointer">
                    Use →
                </span>
            </div>
        </button>
    );
}

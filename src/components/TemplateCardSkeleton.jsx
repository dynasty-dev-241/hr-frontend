// TemplateCardSkeleton.jsx
export default function TemplateCardSkeleton() {
    return (
        <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="aspect-[3/4] w-full animate-pulse bg-slate-100" />
            <div className="px-3 py-2.5">
                <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
        </div>
    );
}

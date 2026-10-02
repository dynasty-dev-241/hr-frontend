import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, FileText, Eye, Download, Trash2, CheckCircle, Search, 
  SlidersHorizontal, Sparkles, X, Mail, Phone, MapPin, Globe, 
  Briefcase, GraduationCap, Code, Loader2, Pencil
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCVs, updateCV, deleteCV, renderCV } from '../api/cvs';
import { useTemplates, getThumbnailUrl } from '../components/UseTemplates';


const formatRelativeTime = (dateString) => {
  const diffMs = Date.now() - new Date(dateString).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins} min${mins !== 1 ? 's' : ''} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days !== 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months !== 1 ? 's' : ''} ago`;
};

export default function CVBuilderPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCv, setSelectedCv] = useState(null);
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null); // disables buttons mid-request
  // add to state declarations
const [cvToDelete, setCvToDelete] = useState(null);
const [deleting, setDeleting] = useState(false);


  const navigate = useNavigate();
  const { templates } = useTemplates(); // fetches https://cv.signup.com.ng/v1/api/templates

    // id → template lookup, since your Cv.template stores the raw templateId
  const templateMap = useMemo(() => {
    const map = {};
    templates.forEach((t) => { map[t.id] = t; });
    return map;
  }, [templates]);


  useEffect(() => {
    fetchCVs();
  }, []);

  const fetchCVs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getCVs();
      setCvs(res.data);
    } catch (err) {
      setError(err.message || "Failed to load your CVs");
    } finally {
      setLoading(false);
    }
  };

  const handleSetActive = async (id) => {
    try {
      setActionLoadingId(id);
      await updateCV(id, { isDefault: true });
      setCvs((prev) => prev.map((cv) => ({ ...cv, isDefault: cv._id === id })));
    } catch (err) {
      setError(err.message || "Failed to set active CV");
    } finally {
      setActionLoadingId(null);
    }
  };

  // const handleDelete = async (id) => {
  //   try {
  //     setActionLoadingId(id);
  //     await deleteCV(id);
  //     setCvs((prev) => prev.filter((cv) => cv._id !== id));
  //     if (selectedCv?._id === id) setSelectedCv(null);
  //   } catch (err) {
  //     setError(err.message || "Failed to delete CV");
  //   } finally {
  //     setActionLoadingId(null);
  //   }
  // };

  // replace handleDelete with:
const confirmDelete = async () => {
  if (!cvToDelete) return;
  try {
    setDeleting(true);
    await deleteCV(cvToDelete._id);
    setCvs((prev) => prev.filter((cv) => cv._id !== cvToDelete._id));
    if (selectedCv?._id === cvToDelete._id) setSelectedCv(null);
    setCvToDelete(null);
  } catch (err) {
    setError(err.message || "Failed to delete CV");
  } finally {
    setDeleting(false);
  }
};

  // Opens the rendered PDF, rendering first when none exists or the CV changed since.
  const handleDownload = async (cv) => {
    if (cv.render?.pdfUrl && !cv.render.stale) {
      window.open(cv.render.pdfUrl, '_blank', 'noopener');
      return;
    }
    // Open the tab synchronously so the popup blocker allows it, then point it at the PDF.
    const tab = window.open('', '_blank');
    try {
      setActionLoadingId(cv._id);
      const { data: render } = await renderCV(cv._id);
      setCvs((prev) => prev.map((c) => (c._id === cv._id ? { ...c, render } : c)));
      if (selectedCv?._id === cv._id) setSelectedCv((c) => ({ ...c, render }));
      if (tab) tab.location.href = render.pdfUrl;
    } catch (err) {
      tab?.close();
      setError(err.message || "Failed to generate PDF");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredCvs = cvs.filter((cv) =>
    cv.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cv.template?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 font-sans text-black relative">

      {/* HEADER CONTROLS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
          <p className="text-sm text-gray-500">Create, test, and alternate active layouts for job applications.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search past templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg flex justify-between items-center">
          <span>{error}</span>
          <button onClick={fetchCVs} className="font-semibold underline">Retry</button>
        </div>
      )}

      {/* COMPONENT GRID WORKSPACE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        {/* NEW BUILD TRIGGER */}
        <div
          className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 bg-white transition-all min-h-[250px] cursor-pointer group shadow-sm"
          onClick={() => navigate("/dashboard/available-templates")}
        >
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
            <Plus size={24} />
          </div>
          <h4 className="font-bold text-sm text-zinc-900">Build a New CV Layout</h4>
          <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Launch the live constructor to build from first principles.</p>
        </div>


        {loading && (
          <div className="col-span-full flex items-center justify-center py-12 text-zinc-400 gap-2">
            <Loader2 size={18} className="animate-spin" /> Loading your CVs...
          </div>
        )}

        {!loading && filteredCvs.length === 0 && cvs.length === 0 && !error && (
          <div className="col-span-full text-center py-12 text-sm text-zinc-400">
            No CVs yet — create your first one to see it here.
          </div>
        )}

        {!loading && filteredCvs.map((cv) => (
          <div
            key={cv._id}
            className={`bg-white rounded-xl border p-6 flex flex-col justify-between transition-all min-h-[250px] relative shadow-sm ${
              cv.isDefault ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="p-2.5 bg-zinc-900 text-white rounded-lg shrink-0 shadow-inner">
                  <FileText size={20} />
                </div>
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-sm text-zinc-950 truncate" title={cv.title}>
                  {cv.title}
                </h4>
                {/* {cv.template && (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                    <SlidersHorizontal size={12} />
                    <span>{cv.template}</span>
                  </div>
                )} */}
                {cv.template && templateMap[cv.template] && (
  <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
    <SlidersHorizontal size={12} />
    <span>{templateMap[cv.template].name}</span>
  </div>
)}
                <p className="text-[11px] text-zinc-400 font-medium">
                  Updated {formatRelativeTime(cv.updatedAt)}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 shrink-0">
                {cv.isDefault ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                    <CheckCircle size={14} /> Active
                  </span>
                ) : (
                  <button
                    onClick={() => handleSetActive(cv._id)}
                    disabled={actionLoadingId === cv._id}
                    className="text-xs font-semibold text-zinc-500 hover:text-black hover:bg-zinc-100 border border-gray-200 px-2.5 py-1 rounded-md transition-colors disabled:opacity-50"
                  >
                    {actionLoadingId === cv._id ? "..." : "Use Layout"}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSelectedCv(cv)}
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 border border-transparent hover:border-zinc-200 rounded-md transition-all"
                  title="Preview Template Structure"
                >
                  <Eye size={16} />
                </button>
                <button
                  onClick={() => handleDownload(cv)}
                  disabled={actionLoadingId === cv._id}
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 rounded-md transition-colors disabled:opacity-50"
                  title={cv.render?.pdfUrl && !cv.render.stale ? "Download PDF" : "Generate PDF"}
                >
                  {actionLoadingId === cv._id ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                </button>
                <button
                  onClick={() => navigate(`/dashboard/cv/editor?cvId=${cv._id}`)}
                  className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 rounded-md transition-colors"
                  title="Edit CV"
                >
                  <Pencil size={16} />
                </button>

                {!cv.isDefault && (
                  <button
                    onClick={() => setCvToDelete(cv)}
                    disabled={actionLoadingId === cv._id}
                    className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* HIGH-FIDELITY LIVE PREVIEW TEMPLATE DRAWER */}
      {selectedCv && (
        <div className="fixed inset-0 bg-zinc-950/60 z-50 flex justify-end transition-opacity duration-300 animate-fadeIn p-0 sm:p-4">
          <div className="w-full max-w-4xl bg-zinc-100 h-full rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideLeft">

            {/* <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-widest bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  Preview State
                </span>
                <h3 className="text-sm font-bold text-zinc-950 truncate mt-1">{selectedCv.title}</h3>
              </div> */}
              <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-widest bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                    Preview State
                  </span>
                  <h3 className="text-sm font-bold text-zinc-950 truncate mt-1">{selectedCv.title}</h3>
                  {templateMap[selectedCv.template] && (
                    <p className="text-xs text-gray-400 truncate">
                      Template: {templateMap[selectedCv.template].name}
                    </p>
                  )}
                </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownload(selectedCv)}
                  disabled={actionLoadingId === selectedCv._id}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 transition-colors disabled:opacity-50"
                >
                  {actionLoadingId === selectedCv._id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  {actionLoadingId === selectedCv._id ? 'Generating...' : 'Download PDF'}
                </button>
                <button
                  onClick={() => setSelectedCv(null)}
                  className="p-1.5 text-gray-400 hover:text-black hover:bg-zinc-100 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center">
              <div className="w-full max-w-3xl bg-white shadow-md border border-gray-200/60 min-h-[1000px] text-zinc-900 p-6 md:p-10 text-xs leading-relaxed">

                <div className="space-y-6">
                  <div className="text-center space-y-2 border-b-2 border-zinc-950 pb-4">
                    <h1 className="text-2xl font-black text-zinc-950 tracking-wide uppercase">
                      {selectedCv.personalInfo?.fullName}
                    </h1>
                    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-zinc-600 font-medium text-[11px]">
                      {selectedCv.personalInfo?.email && (
                        <span className="flex items-center gap-1"><Mail size={12}/> {selectedCv.personalInfo.email}</span>
                      )}
                      {selectedCv.personalInfo?.phone && (
                        <span className="flex items-center gap-1"><Phone size={12}/> {selectedCv.personalInfo.phone}</span>
                      )}
                      {selectedCv.personalInfo?.location && (
                        <span className="flex items-center gap-1"><MapPin size={12}/> {selectedCv.personalInfo.location}</span>
                      )}
                    </div>
                  </div>

                  {selectedCv.personalInfo?.summary && (
                    <div className="space-y-1.5">
                      <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
                        <Briefcase size={14}/> Professional Summary
                      </h2>
                      <p className="text-zinc-600 text-justify">{selectedCv.personalInfo.summary}</p>
                    </div>
                  )}

                  {selectedCv.experience?.length > 0 && (
                    <div className="space-y-4">
                      <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
                        <Briefcase size={14}/> Work Experience
                      </h2>
                      {selectedCv.experience.map((exp, idx) => (
                        <div key={idx} className="space-y-1">
                          <div className="flex justify-between font-bold text-zinc-950 text-sm">
                            <span>{exp.role} <span className="font-normal text-zinc-500">| {exp.company}</span></span>
                            <span className="text-zinc-500 font-medium text-xs">
                              {exp.startDate && new Date(exp.startDate).getFullYear()}
                              {" — "}
                              {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : ""}
                            </span>
                          </div>
                          {exp.description && <p className="text-zinc-600 text-justify">{exp.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedCv.skills?.length > 0 && (
                    <div className="space-y-1.5">
                      <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
                        <Code size={14}/> Core Skills & Technologies
                      </h2>
                      <p className="text-zinc-600 font-medium">{selectedCv.skills.join(' • ')}</p>
                    </div>
                  )}

                  {selectedCv.education?.length > 0 && (
                    <div className="space-y-2">
                      <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
                        <GraduationCap size={14}/> Education
                      </h2>
                      {selectedCv.education.map((edu, idx) => (
                        <div key={idx} className="flex justify-between font-bold text-zinc-950">
                          <span>{edu.degree} <span className="font-normal text-zinc-500">— {edu.school}</span></span>
                          <span className="text-zinc-400 font-normal">
                            {edu.startDate && new Date(edu.startDate).getFullYear()}
                            {edu.endDate ? ` — ${new Date(edu.endDate).getFullYear()}` : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div> */}

            <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center gap-6">

  {templateMap[selectedCv.template] && (
    <div className="w-full max-w-3xl">
      <p className="text-xs font-semibold text-zinc-500 mb-2">Chosen design (reference)</p>
      <img
        src={getThumbnailUrl(templateMap[selectedCv.template].url, 700)}
        alt={`${templateMap[selectedCv.template].name} template design`}
        className="w-full max-w-sm mx-auto rounded-lg border border-gray-200 shadow-sm"
      />
    </div>
  )}

  {/* <div className="w-full max-w-3xl bg-white shadow-md border border-gray-200/60 min-h-[1000px] text-zinc-900 p-6 md:p-10 text-xs leading-relaxed">

    <div className="space-y-6">
      <div className="text-center space-y-2 border-b-2 border-zinc-950 pb-4">
        <h1 className="text-2xl font-black text-zinc-950 tracking-wide uppercase">
          {selectedCv.personalInfo?.fullName}
        </h1>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-zinc-600 font-medium text-[11px]">
          {selectedCv.personalInfo?.email && (
            <span className="flex items-center gap-1"><Mail size={12}/> {selectedCv.personalInfo.email}</span>
          )}
          {selectedCv.personalInfo?.phone && (
            <span className="flex items-center gap-1"><Phone size={12}/> {selectedCv.personalInfo.phone}</span>
          )}
          {selectedCv.personalInfo?.location && (
            <span className="flex items-center gap-1"><MapPin size={12}/> {selectedCv.personalInfo.location}</span>
          )}
        </div>
      </div>

      {selectedCv.personalInfo?.summary && (
        <div className="space-y-1.5">
          <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
            <Briefcase size={14}/> Professional Summary
          </h2>
          <p className="text-zinc-600 text-justify">{selectedCv.personalInfo.summary}</p>
        </div>
      )}

      {selectedCv.experience?.length > 0 && (
        <div className="space-y-4">
          <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
            <Briefcase size={14}/> Work Experience
          </h2>
          {selectedCv.experience.map((exp, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between font-bold text-zinc-950 text-sm">
                <span>{exp.role} <span className="font-normal text-zinc-500">| {exp.company}</span></span>
                <span className="text-zinc-500 font-medium text-xs">
                  {exp.startDate && new Date(exp.startDate).getFullYear()}
                  {" — "}
                  {exp.current ? "Present" : exp.endDate ? new Date(exp.endDate).getFullYear() : ""}
                </span>
              </div>
              {exp.description && <p className="text-zinc-600 text-justify">{exp.description}</p>}
            </div>
          ))}
        </div>
      )}

      {selectedCv.skills?.length > 0 && (
        <div className="space-y-1.5">
          <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
            <Code size={14}/> Core Skills & Technologies
          </h2>
          <p className="text-zinc-600 font-medium">{selectedCv.skills.join(' • ')}</p>
        </div>
      )}

      {selectedCv.education?.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2">
            <GraduationCap size={14}/> Education
          </h2>
          {selectedCv.education.map((edu, idx) => (
            <div key={idx} className="flex justify-between font-bold text-zinc-950">
              <span>{edu.degree} <span className="font-normal text-zinc-500">— {edu.school}</span></span>
              <span className="text-zinc-400 font-normal">
                {edu.startDate && new Date(edu.startDate).getFullYear()}
                {edu.endDate ? ` — ${new Date(edu.endDate).getFullYear()}` : ""}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>

  </div> */}
</div>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL — place near the end, alongside the preview drawer */}
      {cvToDelete && (
        <div className="fixed inset-0 bg-zinc-950/60 z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="font-bold text-zinc-900 text-base">Delete this CV?</h3>
            <p className="text-sm text-gray-500 mt-2">
              "{cvToDelete.title}" will be permanently deleted. This can't be undone.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                onClick={() => setCvToDelete(null)}
                disabled={deleting}
                className="px-4 py-2 text-sm font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1.5"
              >
                {deleting && <Loader2 size={14} className="animate-spin" />}
                Delete CV
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}



// import React, { useState } from 'react';
// import { 
//   Plus, 
//   FileText, 
//   Eye, 
//   Download, 
//   Trash2, 
//   CheckCircle, 
//   Search, 
//   SlidersHorizontal,
//   Sparkles,
//   X,
//   Mail,
//   Phone,
//   MapPin,
//   Globe,
//   Briefcase,
//   GraduationCap,
//   Code
// } from 'lucide-react';
// import AuthedTemplateGallery from './AuthedTemplateGallery';
// import { useNavigate } from 'react-router-dom';


// export default function CVBuilderPage() {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [selectedCv, setSelectedCv] = useState(null);
//   const navigate = useNavigate();

//   const moveToAuthedTemplate = () => {
//     window.location.href = "../components/AuthedTemplateGallery.jsx";
//   }

//   // Expanded core professional profile details for the live modal renderer
//   const userData = {
//     name: "Emmanuel Oluwole",
//     title: "Senior Full Stack Engineer",
//     contact: {
//       email: "emmanuel.oluwole@example.com",
//       phone: "+234 812 345 6789",
//       location: "Lagos, Nigeria",
//       github: "github.com/emmanuel-oluwole"
//     },
//     summary: "Performance-driven Software Engineer with 5+ years of experience designing scalable web architectures, writing robust microservices, and leading frontend engineering teams. Specialized in TypeScript, React, Node.js, and cloud native system deployments.",
//     experience: [
//       {
//         role: "Senior Full Stack Engineer",
//         company: "TechNexus Solutions",
//         period: "2024 - Present",
//         bullets: [
//           "Architected real-time dashboard engines handling 50k+ concurrent websocket events cleanly.",
//           "Optimized backend database indexing queries, shaving off 120ms from average REST endpoint latency profiles.",
//           "Mentored 6 junior and mid-level developers on structural clean code principles and TypeScript best practices."
//         ]
//       },
//       {
//         role: "Software Engineer II",
//         company: "Innovate Digital Hub",
//         period: "2021 - 2024",
//         bullets: [
//           "Migrated legacy monolithic systems into decoupled AWS serverless microservices, dropping operations costs by 22%.",
//           "Maintained a comprehensive internal React UI design tokens library to ensure clean cross-team aesthetic consistency."
//         ]
//       }
//     ],
//     education: [
//       { degree: "B.Sc. Computer Science", school: "University of Lagos", period: "2017 - 2021" }
//     ],
//     skills: ["TypeScript", "React / Next.js", "Node.js", "Express", "PostgreSQL", "Docker", "AWS", "Tailwind CSS", "GraphQL"]
//   };

//   const [demoCvs, setDemoCvs] = useState([
//     {
//       id: 'cv_1',
//       title: 'Emmanuel_Oluwole_FullStack_2026.pdf',
//       template: 'ATS-Friendly Minimalist',
//       columns: 'Single Column',
//       updatedAt: '2 hours ago',
//       matchScore: 94,
//       isActive: true,
//     },
//     {
//       id: 'cv_2',
//       title: 'Emmanuel_Oluwole_Executive_Senior.pdf',
//       template: 'Modern Executive',
//       columns: 'Two-Column Hybrid',
//       updatedAt: '3 days ago',
//       matchScore: 88,
//       isActive: false,
//     },
//     {
//       id: 'cv_3',
//       title: 'Oluwole_Emmanuel_CloudEngineer_v2.pdf',
//       template: 'Technical Professional',
//       columns: 'Single Column (Compact)',
//       updatedAt: '2 weeks ago',
//       matchScore: 91,
//       isActive: false,
//     },
//     {
//       id: 'cv_4',
//       title: 'Emmanuel_Oluwole_CreativePortfolio.pdf',
//       template: 'Creative Infographic',
//       columns: 'Left Sidebar Accent',
//       updatedAt: '1 month ago',
//       matchScore: 76,
//       isActive: false,
//     },
//     {
//       id: 'cv_5',
//       title: 'Emmanuel_Oluwole_Academic_CV.pdf',
//       template: 'Classic Academic (CV)',
//       columns: 'Multi-page Standard',
//       updatedAt: '3 months ago',
//       matchScore: 82,
//       isActive: false,
//     },
//   ]);

//   const handleSetActive = (id) => {
//     setDemoCvs(prev => prev.map(cv => ({ ...cv, isActive: cv.id === id })));
//   };

//   const handleDelete = (id) => {
//     setDemoCvs(prev => prev.filter(cv => cv.id !== id));
//   };

//   const filteredCvs = demoCvs.filter(cv => 
//     cv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     cv.template.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <div className="space-y-8 font-sans text-black relative">
      
//       {/* HEADER CONTROLS */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
//         <div>
//           <h2 className="text-xl font-bold text-zinc-900">CV Builder & Manager</h2>
//           <p className="text-sm text-gray-500">Create, test, and alternate active layouts for job applications.</p>
//         </div>
        
//         <div className="flex items-center gap-3 w-full sm:w-auto">
//           <div className="relative flex-1 sm:flex-initial">
//             <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
//             <input 
//               type="text"
//               placeholder="Search past templates..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full sm:w-64 pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-500 transition-colors"
//             />
//           </div>
//         </div>
//       </div>

//       {/* COMPONENT GRID WORKSPACE */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
//         {/* NEW BUILD TRIGGER */}
//         <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:border-emerald-500 bg-white transition-all min-h-[250px] cursor-pointer group shadow-sm" onClick={() => navigate("/dashboard/available-templates")}>
//           <div className="p-4 bg-emerald-50 text-emerald-600 rounded-full group-hover:bg-emerald-600 group-hover:text-white transition-colors mb-4">
//             <Plus size={24} />
//           </div>
//           <h4 className="font-bold text-sm text-zinc-900">Build a New CV Layout</h4>
//           <p className="text-xs text-gray-400 mt-1 max-w-[200px]">Launch the live constructor to build from first principles.</p>
//         </div>

//         {/* PAST CVS HISTORIC ITERATIONS */}
//         {filteredCvs.map((cv) => (
//           <div 
//             key={cv.id} 
//             className={`bg-white rounded-xl border p-6 flex flex-col justify-between transition-all min-h-[250px] relative shadow-sm ${
//               cv.isActive ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-gray-200 hover:border-gray-300'
//             }`}
//           >
//             <div>
//               <div className="flex items-start justify-between gap-2 mb-3">
//                 <div className="p-2.5 bg-zinc-900 text-white rounded-lg shrink-0 shadow-inner">
//                   <FileText size={20} />
//                 </div>
                
//                 <div className="flex items-center gap-1 bg-zinc-50 border border-gray-100 px-2 py-1 rounded-md text-xs font-semibold text-zinc-700">
//                   <Sparkles size={12} className="text-amber-500" />
//                   <span>{cv.matchScore}% ATS</span>
//                 </div>
//               </div>

//               <div className="space-y-1">
//                 <h4 className="font-bold text-sm text-zinc-950 truncate" title={cv.title}>
//                   {cv.title}
//                 </h4>
//                 <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
//                   <SlidersHorizontal size={12} />
//                   <span>{cv.template}</span>
//                 </div>
//                 <p className="text-[11px] text-zinc-400 font-medium">
//                   Layout: {cv.columns} • Updated {cv.updatedAt}
//                 </p>
//               </div>
//             </div>

//             <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
//               <div className="flex items-center gap-1 shrink-0">
//                 {cv.isActive ? (
//                   <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
//                     <CheckCircle size={14} /> Active
//                   </span>
//                 ) : (
//                   <button 
//                     onClick={() => handleSetActive(cv.id)}
//                     className="text-xs font-semibold text-zinc-500 hover:text-black hover:bg-zinc-100 border border-gray-200 px-2.5 py-1 rounded-md transition-colors"
//                   >
//                     Use Layout
//                   </button>
//                 )}
//               </div>

//               <div className="flex items-center gap-1">
//                 {/* CLICK ON EYE ICON TRIGGERS LIVE MODAL VIEW PANEL */}
//                 <button 
//                   onClick={() => setSelectedCv(cv)}
//                   className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 border border-transparent hover:border-zinc-200 rounded-md transition-all" 
//                   title="Preview Template Structure"
//                 >
//                   <Eye size={16} />
//                 </button>
//                 <button className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 rounded-md transition-colors">
//                   <Download size={16} />
//                 </button>
//                 {!cv.isActive && (
//                   <button 
//                     onClick={() => handleDelete(cv.id)}
//                     className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
//                   >
//                     <Trash2 size={16} />
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* ========================================== */}
//       {/* HIGH-FIDELITY LIVE PREVIEW TEMPLATE DRAWER */}
//       {/* ========================================== */}
//       {selectedCv && (
//         <div className="fixed inset-0 bg-zinc-950/60 z-50 flex justify-end transition-opacity duration-300 animate-fadeIn p-0 sm:p-4">
//           <div className="w-full max-w-4xl bg-zinc-100 h-full rounded-none sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideLeft">
            
//             {/* PREVIEW BAR UTILITIES */}
//             <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shrink-0">
//               <div className="min-w-0">
//                 <span className="text-[10px] uppercase tracking-widest bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
//                   Preview State
//                 </span>
//                 <h3 className="text-sm font-bold text-zinc-950 truncate mt-1">{selectedCv.title}</h3>
//                 <p className="text-xs text-gray-400 truncate">Template Layout Archetype: {selectedCv.template}</p>
//               </div>
//               <div className="flex items-center gap-2">
//                 <button className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white rounded-lg text-xs font-semibold hover:bg-zinc-800 transition-colors">
//                   <Download size={14} /> Download PDF
//                 </button>
//                 <button 
//                   onClick={() => setSelectedCv(null)} 
//                   className="p-1.5 text-gray-400 hover:text-black hover:bg-zinc-100 rounded-lg transition-colors"
//                 >
//                   <X size={20} />
//                 </button>
//               </div>
//             </div>

//             {/* LIVE DOCUMENT TEMPLATE RENDER CONTAINER */}
//             <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center">
              
//               {/* THE WHITE PAPER LAYOUT SHEET */}
//               <div className="w-full max-w-3xl bg-white shadow-md border border-gray-200/60 min-h-[1000px] text-zinc-900 p-6 md:p-10 text-xs leading-relaxed">
                
//                 {/* CONDITIONAL ARCHETYPE LAYOUT 1: MODERN EXECUTIVE / TWO-COLUMN */}
//                 {selectedCv.columns.includes('Two-Column') || selectedCv.columns.includes('Sidebar') ? (
//                   <div className="grid grid-cols-3 gap-8">
//                     {/* LEFT SIDEBAR ACCENT ACCENT COLUMN */}
//                     <div className="col-span-1 bg-zinc-50 -m-6 md:-m-10 p-6 border-r border-zinc-200/60 space-y-6 pt-10">
//                       <div className="space-y-1">
//                         <h1 className="text-xl font-extrabold text-zinc-950 tracking-tight">{userData.name}</h1>
//                         <p className="text-xs font-semibold text-emerald-600">{userData.title}</p>
//                       </div>
                      
//                       <div className="space-y-2 text-[11px] text-zinc-600 pt-4">
//                         <div className="flex items-center gap-2"><Mail size={12} /> <span className="truncate">{userData.contact.email}</span></div>
//                         <div className="flex items-center gap-2"><Phone size={12} /> <span>{userData.contact.phone}</span></div>
//                         <div className="flex items-center gap-2"><MapPin size={12} /> <span>{userData.contact.location}</span></div>
//                         <div className="flex items-center gap-2"><Globe size={12} /> <span className="truncate">{userData.contact.github}</span></div>
//                       </div>

//                       <div className="space-y-2 pt-4">
//                         <h3 className="font-bold uppercase tracking-wider text-zinc-950 text-[10px] border-b border-zinc-300 pb-1 flex items-center gap-1"><Code size={12}/> Core Skills</h3>
//                         <div className="flex flex-wrap gap-1 pt-1">
//                           {userData.skills.map((s, i) => (
//                             <span key={i} className="bg-zinc-200 text-zinc-800 px-1.5 py-0.5 rounded text-[10px] font-medium">{s}</span>
//                           ))}
//                         </div>
//                       </div>
//                     </div>

//                     {/* RIGHT MAIN CORE DOCUMENT BODY */}
//                     <div className="col-span-2 space-y-6">
//                       <div className="space-y-2">
//                         <h3 className="font-bold uppercase tracking-wider text-zinc-950 text-[10px] border-b border-zinc-200 pb-1">Professional Snapshot</h3>
//                         <p className="text-zinc-600 text-justify">{userData.summary}</p>
//                       </div>

//                       <div className="space-y-4">
//                         <h3 className="font-bold uppercase tracking-wider text-zinc-950 text-[10px] border-b border-zinc-200 pb-1">Professional History</h3>
//                         {userData.experience.map((exp, idx) => (
//                           <div key={idx} className="space-y-1.5">
//                             <div className="flex justify-between font-bold text-zinc-950">
//                               <span>{exp.role} — <span className="text-zinc-500 font-normal">{exp.company}</span></span>
//                               <span className="text-zinc-400 text-[11px]">{exp.period}</span>
//                             </div>
//                             <ul className="list-disc list-inside space-y-1 pl-1 text-zinc-600">
//                               {exp.bullets.map((b, i) => <li key={i} className="text-justify"><span className="-ml-1.5">{b}</span></li>)}
//                             </ul>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   </div>
//                 ) : (
//                   /* CONDITIONAL ARCHETYPE LAYOUT 2: ATS SINGLE COLUMN ARCHETYPE */
//                   <div className="space-y-6">
//                     {/* STANDARD CENTERED TOP HEADER */}
//                     <div className="text-center space-y-2 border-b-2 border-zinc-950 pb-4">
//                       <h1 className="text-2xl font-black text-zinc-950 tracking-wide uppercase">{userData.name}</h1>
//                       <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-zinc-600 font-medium text-[11px]">
//                         <span className="flex items-center gap-1"><Mail size={12}/> {userData.contact.email}</span>
//                         <span className="flex items-center gap-1"><Phone size={12}/> {userData.contact.phone}</span>
//                         <span className="flex items-center gap-1"><MapPin size={12}/> {userData.contact.location}</span>
//                         <span className="flex items-center gap-1"><Globe size={12}/> {userData.contact.github}</span>
//                       </div>
//                     </div>

//                     {/* SUMMARY SECTION */}
//                     <div className="space-y-1.5">
//                       <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2"><Briefcase size={14}/> Professional Summary</h2>
//                       <p className="text-zinc-600 text-justify">{userData.summary}</p>
//                     </div>

//                     {/* WORK EXPERIENCE */}
//                     <div className="space-y-4">
//                       <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2"><Briefcase size={14}/> Work Experience</h2>
//                       {userData.experience.map((exp, idx) => (
//                         <div key={idx} className="space-y-1">
//                           <div className="flex justify-between font-bold text-zinc-950 text-sm">
//                             <span>{exp.role} <span className="font-normal text-zinc-500">| {exp.company}</span></span>
//                             <span className="text-zinc-500 font-medium text-xs">{exp.period}</span>
//                           </div>
//                           <ul className="list-disc space-y-0.5 pl-4 text-zinc-600">
//                             {exp.bullets.map((b, i) => <li key={i} className="text-justify">{b}</li>)}
//                           </ul>
//                         </div>
//                       ))}
//                     </div>

//                     {/* CORE TECH CAPABILITIES */}
//                     <div className="space-y-1.5">
//                       <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2"><Code size={14}/> Core Skills & Technologies</h2>
//                       <p className="text-zinc-600 font-medium">
//                         {userData.skills.join(' • ')}
//                       </p>
//                     </div>

//                     {/* ACADEMICS */}
//                     <div className="space-y-2">
//                       <h2 className="font-bold uppercase tracking-widest text-zinc-950 border-b border-zinc-300 pb-0.5 text-[11px] flex items-center gap-2"><GraduationCap size={14}/> Education</h2>
//                       {userData.education.map((edu, idx) => (
//                         <div key={idx} className="flex justify-between font-bold text-zinc-950">
//                           <span>{edu.degree} <span className="font-normal text-zinc-500">— {edu.school}</span></span>
//                           <span className="text-zinc-400 font-normal">{edu.period}</span>
//                         </div>
//                       ))}
//                     </div>

//                   </div>
//                 )}

//               </div>
//             </div>

//           </div>
//         </div>
//       )}

//     </div>
//   );
// }
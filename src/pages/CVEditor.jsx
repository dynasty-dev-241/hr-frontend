import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X, Plus, Loader2, Check } from 'lucide-react';
import { createCV, updateCV, getCVById } from '../api/cvs';

const STEPS = ['Personal Info', 'Experience', 'Education', 'Skills'];

const emptyExperience = () => ({
  _key: crypto.randomUUID(),
  company: '', role: '', startDate: '', endDate: '', current: false, description: '',
});

const emptyEducation = () => ({
  _key: crypto.randomUUID(),
  school: '', degree: '', fieldOfStudy: '', startDate: '', endDate: '', description: '',
});

const initialFormData = {
  title: '',
  personalInfo: { fullName: '', headline: '', email: '', phone: '', location: '', summary: '' },
  experience: [emptyExperience()],
  education: [emptyEducation()],
  skills: [],
};

export default function CVEditor() {
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get('templateId');
  const cvId = searchParams.get('cvId');
  const isEditMode = Boolean(cvId);
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState(initialFormData);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    if (!isEditMode) return;

    (async () => {
      try {
        const res = await getCVById(cvId);
        const cv = res.data;
        setFormData({
          title: cv.title || '',
          template: cv.template,
          personalInfo: {
            fullName: cv.personalInfo?.fullName || '',
            headline: cv.personalInfo?.headline || '',
            email: cv.personalInfo?.email || '',
            phone: cv.personalInfo?.phone || '',
            location: cv.personalInfo?.location || '',
            summary: cv.personalInfo?.summary || '',
          },
          experience: cv.experience?.length
            ? cv.experience.map((e) => ({ ...e, _key: crypto.randomUUID() }))
            : [emptyExperience()],
          education: cv.education?.length
            ? cv.education.map((e) => ({ ...e, _key: crypto.randomUUID() }))
            : [emptyEducation()],
          skills: cv.skills || [],
        });
      } catch (err) {
        setErrors([err.message || 'Failed to load CV']);
      } finally {
        setLoading(false);
      }
    })();
  }, [cvId, isEditMode]);

  const updatePersonalInfo = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }));
  };

  // const updateExperience = (key, field, value) => {
  //   setFormData((prev) => ({
  //     ...prev,
  //     experience: prev.experience.map((e) => (e._key === key ? { ...e, [field]: value } : e)),
  //   }));
  // };

  const updateExperience = (key, field, value) => {
    setFormData((prev) => ({
      ...prev,
      experience: prev.experience.map((e) => {
        if (e._key !== key) return e;

        // When toggling "I currently work here"
        if (field === 'current') {
          return {
            ...e,
            current: value,
            // If checked (true), wipe endDate to null so Joi doesn't try to parse ""
            endDate: value ? null : e.endDate,
          };
        }

        // Standard update for company, role, startDate, endDate, description
        return {
          ...e,
          [field]: value === '' ? null : value, // Convert empty strings to null for dates/text
        };
      }),
    }));
  };

  const updateEducation = (key, field, value) => {
    setFormData((prev) => ({
      ...prev,
      education: prev.education.map((e) => (e._key === key ? { ...e, [field]: value } : e)),
    }));
  };

  const addSkill = (e) => {
    e.preventDefault();
    const val = skillInput.trim();
    if (val && !formData.skills.includes(val)) {
      setFormData((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setFormData((prev) => ({ ...prev, skills: prev.skills.filter((s) => s !== skill) }));
  };

  const goNext = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  const buildPayload = useCallback(() => {
    const strip = ({ _key, ...rest }) => rest;
    return {
      title: formData.title || `${formData.personalInfo.fullName || 'Untitled'} CV`,
      ...(templateId && !isEditMode && { template: templateId }),
      personalInfo: formData.personalInfo,
      experience: formData.experience
        .filter((e) => e.company || e.role)
        .map(strip),
      education: formData.education
        .filter((e) => e.school || e.degree)
        .map(strip),
      skills: formData.skills,
    };
  }, [formData, templateId, isEditMode]);

  const handleSubmit = async () => {
    setErrors([]);
    setSubmitting(true);
    try {
      const payload = buildPayload();
      if (isEditMode) {
        await updateCV(cvId, payload);
      } else {
        await createCV(payload);
      }
      navigate('/dashboard/cv-builder'); // adjust to match your actual CV list route
    } catch (err) {
      setErrors([err.message || 'Failed to save CV']);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-zinc-400 gap-2">
        <Loader2 size={20} className="animate-spin" /> Loading CV...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      {/* STEP INDICATOR */}
      <div className="flex items-center justify-between mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1 flex items-center">
            <div className="flex flex-col items-center gap-1 flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${i < step
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : i === step
                    ? 'border-emerald-600 text-emerald-600'
                    : 'border-gray-200 text-gray-300'
                  }`}
              >
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`text-[11px] font-medium ${i <= step ? 'text-zinc-900' : 'text-gray-300'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 -mt-4 ${i < step ? 'bg-emerald-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-6">
          {errors.map((e, i) => <p key={i}>{e}</p>)}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        {/* STEP 0: PERSONAL INFO */}
        {step === 0 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-zinc-900">Personal Info</h3>
            <input
              placeholder="CV title (e.g. Frontend Dev CV)"
              value={formData.title}
              onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              placeholder="Full name *"
              value={formData.personalInfo.fullName}
              onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              placeholder="Headline (e.g. Senior Backend Engineer)"
              value={formData.personalInfo.headline}
              onChange={(e) => updatePersonalInfo('headline', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              type="email"
              placeholder="Email *"
              value={formData.personalInfo.email}
              onChange={(e) => updatePersonalInfo('email', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              placeholder="Phone"
              value={formData.personalInfo.phone}
              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <input
              placeholder="Location"
              value={formData.personalInfo.location}
              onChange={(e) => updatePersonalInfo('location', e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
            <textarea
              placeholder="Professional summary"
              value={formData.personalInfo.summary}
              onChange={(e) => updatePersonalInfo('summary', e.target.value)}
              rows={4}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        )}

        {/* STEP 1: EXPERIENCE */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-zinc-900">Experience</h3>
              <button
                onClick={() => setFormData((p) => ({ ...p, experience: [...p.experience, emptyExperience()] }))}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {/* {formData.experience.map((exp) => (
              <div key={exp._key} className="border border-gray-100 rounded-lg p-4 space-y-3 relative">
                {formData.experience.length > 1 && (
                  <button
                    onClick={() =>
                      setFormData((p) => ({ ...p, experience: p.experience.filter((e) => e._key !== exp._key) }))
                    }
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  placeholder="Company"
                  value={exp.company}
                  onChange={(e) => updateExperience(exp._key, 'company', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  placeholder="Role"
                  value={exp.role}
                  onChange={(e) => updateExperience(exp._key, 'role', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={exp.startDate?.slice(0, 10) || ''}
                    onChange={(e) => updateExperience(exp._key, 'startDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="date"
                    disabled={exp.current}
                    value={exp.endDate?.slice(0, 10) || ''}
                    onChange={(e) => updateExperience(exp._key, 'endDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 disabled:bg-gray-50"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-zinc-600">
                  <input
                    type="checkbox"
                    checked={exp.current}
                    onChange={(e) => updateExperience(exp._key, 'current', e.target.checked)}
                  />
                  I currently work here
                </label>
                <textarea
                  placeholder="Description"
                  value={exp.description}
                  onChange={(e) => updateExperience(exp._key, 'description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            ))} */}

            {/* Further fixing the validation error caused by current: */}

            {formData.experience.map((exp) => (
              <div key={exp._key} className="border border-gray-100 rounded-lg p-4 space-y-3 relative">
                {formData.experience.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({ ...p, experience: p.experience.filter((e) => e._key !== exp._key) }))
                    }
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  placeholder="Company"
                  value={exp.company || ''}
                  onChange={(e) => updateExperience(exp._key, 'company', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  placeholder="Role"
                  value={exp.role || ''}
                  onChange={(e) => updateExperience(exp._key, 'role', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={exp.startDate ? exp.startDate.slice(0, 10) : ''}
                    onChange={(e) => updateExperience(exp._key, 'startDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="date"
                    disabled={exp.current}
                    value={exp.current ? '' : (exp.endDate ? exp.endDate.slice(0, 10) : '')}
                    onChange={(e) => updateExperience(exp._key, 'endDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 disabled:bg-gray-50"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-zinc-600">
                  <input
                    type="checkbox"
                    checked={!!exp.current}
                    onChange={(e) => updateExperience(exp._key, 'current', e.target.checked)}
                  />
                  I currently work here
                </label>
                <textarea
                  placeholder="Description"
                  value={exp.description || ''}
                  onChange={(e) => updateExperience(exp._key, 'description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            ))}
          </div>
        )}

        {/* STEP 2: EDUCATION */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-zinc-900">Education</h3>
              <button
                onClick={() => setFormData((p) => ({ ...p, education: [...p.education, emptyEducation()] }))}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {formData.education.map((edu) => (
              <div key={edu._key} className="border border-gray-100 rounded-lg p-4 space-y-3 relative">
                {formData.education.length > 1 && (
                  <button
                    onClick={() =>
                      setFormData((p) => ({ ...p, education: p.education.filter((e) => e._key !== edu._key) }))
                    }
                    className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
                )}
                <input
                  placeholder="School"
                  value={edu.school}
                  onChange={(e) => updateEducation(edu._key, 'school', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => updateEducation(edu._key, 'degree', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  placeholder="Field of study"
                  value={edu.fieldOfStudy}
                  onChange={(e) => updateEducation(edu._key, 'fieldOfStudy', e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={edu.startDate?.slice(0, 10) || ''}
                    onChange={(e) => updateEducation(edu._key, 'startDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="date"
                    value={edu.endDate?.slice(0, 10) || ''}
                    onChange={(e) => updateEducation(edu._key, 'endDate', e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* STEP 3: SKILLS */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-zinc-900">Skills</h3>
            <form onSubmit={addSkill} className="flex gap-2">
              <input
                placeholder="Type a skill and press Enter"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-semibold hover:bg-zinc-800"
              >
                Add
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium"
                >
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="hover:text-emerald-900">
                    <X size={12} />
                  </button>
                </span>
              ))}
              {formData.skills.length === 0 && (
                <p className="text-xs text-gray-400">No skills added yet.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* NAVIGATION */}
      <div className="flex items-center justify-between mt-6">
        <button
          onClick={goBack}
          disabled={step === 0}
          className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-zinc-600 disabled:opacity-30"
        >
          <ChevronLeft size={16} /> Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={goNext}
            className="flex items-center gap-1 px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700"
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex items-center gap-1 px-5 py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
            {isEditMode ? 'Save Changes' : 'Create CV'}
          </button>
        )}
      </div>
    </div>
  );
}
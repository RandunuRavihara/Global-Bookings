import AppLayout from '@/Layouts/AppLayout';
import { Head, useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function CvEdit({ user }) {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
    const fileInputRef = useRef(null);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [photoPreview, setPhotoPreview] = useState(
        user?.profile_photo_path ? `/storage/${user.profile_photo_path}` : null
    );

    const { data, setData } = useForm({
        full_name: user?.full_name || user?.name || '',
        nid: user?.nid || '',
        date_of_birth: user?.date_of_birth ? user.date_of_birth.split('T')[0] : '',
        phone: user?.phone || '',
        address: user?.address || '',
        city: user?.city || '',
        country: user?.country || '',
        job_title: user?.job_title || '',
        summary: user?.summary || '',
        skills: user?.skills || [],
        education: user?.education || [],
        work_experience: user?.work_experience || [],
        certifications: user?.certifications || [],
        languages: user?.languages || [],
    });

    const [newSkill, setNewSkill] = useState('');

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSaved(false);

        try {
            const response = await fetch('/cv/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
                body: JSON.stringify(data),
            });

            if (response.ok) {
                setSaved(true);
                setTimeout(() => setSaved(false), 3000);
            }
        } catch (error) {
            console.error('Failed to save:', error);
        } finally {
            setSaving(false);
        }
    };

    // Handle photo upload
    const handlePhotoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Preview
        const reader = new FileReader();
        reader.onload = (e) => setPhotoPreview(e.target?.result);
        reader.readAsDataURL(file);

        // Upload
        const formData = new FormData();
        formData.append('photo', file);

        try {
            const response = await fetch('/cv/photo', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
                body: formData,
            });

            if (response.ok) {
                const result = await response.json();
                setPhotoPreview(result.path);
            }
        } catch (error) {
            console.error('Failed to upload photo:', error);
        }
    };

    // Add skill
    const addSkill = () => {
        if (newSkill.trim() && !data.skills.includes(newSkill.trim())) {
            setData('skills', [...data.skills, newSkill.trim()]);
            setNewSkill('');
        }
    };

    // Remove skill
    const removeSkill = (index) => {
        setData('skills', data.skills.filter((_, i) => i !== index));
    };

    // Add education entry
    const addEducation = () => {
        setData('education', [
            ...data.education,
            { institution: '', degree: '', field: '', start_year: '', end_year: '' },
        ]);
    };

    // Update education entry
    const updateEducation = (index, field, value) => {
        const updated = [...data.education];
        updated[index] = { ...updated[index], [field]: value };
        setData('education', updated);
    };

    // Remove education entry
    const removeEducation = (index) => {
        setData('education', data.education.filter((_, i) => i !== index));
    };

    // Add work experience entry
    const addWorkExperience = () => {
        setData('work_experience', [
            ...data.work_experience,
            { company: '', position: '', description: '', start_date: '', end_date: '', is_current: false },
        ]);
    };

    // Update work experience entry
    const updateWorkExperience = (index, field, value) => {
        const updated = [...data.work_experience];
        updated[index] = { ...updated[index], [field]: value };
        setData('work_experience', updated);
    };

    // Remove work experience entry
    const removeWorkExperience = (index) => {
        setData('work_experience', data.work_experience.filter((_, i) => i !== index));
    };

    // Add certification
    const addCertification = () => {
        setData('certifications', [
            ...data.certifications,
            { name: '', issuer: '', year: '' },
        ]);
    };

    // Update certification
    const updateCertification = (index, field, value) => {
        const updated = [...data.certifications];
        updated[index] = { ...updated[index], [field]: value };
        setData('certifications', updated);
    };

    // Remove certification
    const removeCertification = (index) => {
        setData('certifications', data.certifications.filter((_, i) => i !== index));
    };

    // Add language
    const addLanguage = () => {
        setData('languages', [
            ...data.languages,
            { language: '', proficiency: 'intermediate' },
        ]);
    };

    // Update language
    const updateLanguage = (index, field, value) => {
        const updated = [...data.languages];
        updated[index] = { ...updated[index], [field]: value };
        setData('languages', updated);
    };

    // Remove language
    const removeLanguage = (index) => {
        setData('languages', data.languages.filter((_, i) => i !== index));
    };

    return (
        <AppLayout>
            <Head title="Edit CV Profile" />

            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Build Your CV</h1>
                        <p className="text-gray-600 mt-1">Complete your profile to create a professional CV</p>
                    </div>
                    {saved && (
                        <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                            ✓ Saved successfully
                        </span>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Profile Photo */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Profile Photo</h2>
                        <div className="flex items-center gap-6">
                            <div 
                                className="w-32 h-32 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-500 transition-colors"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {photoPreview ? (
                                    <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center text-gray-500">
                                        <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        <span className="text-xs">Add Photo</span>
                                    </div>
                                )}
                            </div>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                            />
                            <div className="text-sm text-gray-600">
                                <p>Click to upload a profile photo</p>
                                <p className="text-gray-400">JPG, PNG, GIF up to 2MB</p>
                            </div>
                        </div>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Personal Information</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                <input
                                    type="text"
                                    value={data.full_name}
                                    onChange={(e) => setData('full_name', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">National ID (NID)</label>
                                <input
                                    type="text"
                                    value={data.nid}
                                    onChange={(e) => setData('nid', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                                <input
                                    type="date"
                                    value={data.date_of_birth}
                                    onChange={(e) => setData('date_of_birth', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                <input
                                    type="tel"
                                    value={data.phone}
                                    onChange={(e) => setData('phone', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <input
                                    type="text"
                                    value={data.address}
                                    onChange={(e) => setData('address', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                <input
                                    type="text"
                                    value={data.city}
                                    onChange={(e) => setData('city', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                                <input
                                    type="text"
                                    value={data.country}
                                    onChange={(e) => setData('country', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Professional Summary */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Professional Summary</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                <input
                                    type="text"
                                    value={data.job_title}
                                    onChange={(e) => setData('job_title', e.target.value)}
                                    placeholder="e.g., Senior Software Developer"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Summary *</label>
                                <textarea
                                    value={data.summary}
                                    onChange={(e) => setData('summary', e.target.value)}
                                    rows={4}
                                    placeholder="Write a brief professional summary about yourself..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Skills */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <h2 className="text-xl font-semibold mb-4">Skills</h2>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {data.skills.map((skill, index) => (
                                <span
                                    key={index}
                                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                                >
                                    {skill}
                                    <button
                                        type="button"
                                        onClick={() => removeSkill(index)}
                                        className="hover:text-red-500"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                                placeholder="Add a skill..."
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                                type="button"
                                onClick={addSkill}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Add
                            </button>
                        </div>
                    </div>

                    {/* Education */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Education</h2>
                            <button
                                type="button"
                                onClick={addEducation}
                                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                            >
                                + Add Education
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.education.map((edu, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg relative">
                                    <button
                                        type="button"
                                        onClick={() => removeEducation(index)}
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        ×
                                    </button>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Institution</label>
                                            <input
                                                type="text"
                                                value={edu.institution}
                                                onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                                            <input
                                                type="text"
                                                value={edu.degree}
                                                onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                                            <input
                                                type="text"
                                                value={edu.field}
                                                onChange={(e) => updateEducation(index, 'field', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Start Year</label>
                                                <input
                                                    type="number"
                                                    value={edu.start_year}
                                                    onChange={(e) => updateEducation(index, 'start_year', e.target.value)}
                                                    min="1950"
                                                    max="2030"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">End Year</label>
                                                <input
                                                    type="number"
                                                    value={edu.end_year}
                                                    onChange={(e) => updateEducation(index, 'end_year', e.target.value)}
                                                    min="1950"
                                                    max="2030"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Work Experience */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Work Experience</h2>
                            <button
                                type="button"
                                onClick={addWorkExperience}
                                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                            >
                                + Add Experience
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.work_experience.map((exp, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg relative">
                                    <button
                                        type="button"
                                        onClick={() => removeWorkExperience(index)}
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        ×
                                    </button>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                                            <input
                                                type="text"
                                                value={exp.company}
                                                onChange={(e) => updateWorkExperience(index, 'company', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                                            <input
                                                type="text"
                                                value={exp.position}
                                                onChange={(e) => updateWorkExperience(index, 'position', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <textarea
                                                value={exp.description}
                                                onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
                                                rows={2}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                            <input
                                                type="date"
                                                value={exp.start_date}
                                                onChange={(e) => updateWorkExperience(index, 'start_date', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div className="flex items-end gap-4">
                                            <div className="flex-1">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                                <input
                                                    type="date"
                                                    value={exp.end_date}
                                                    onChange={(e) => updateWorkExperience(index, 'end_date', e.target.value)}
                                                    disabled={exp.is_current}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                                                />
                                            </div>
                                            <label className="flex items-center gap-2 pb-2">
                                                <input
                                                    type="checkbox"
                                                    checked={exp.is_current}
                                                    onChange={(e) => updateWorkExperience(index, 'is_current', e.target.checked)}
                                                    className="w-4 h-4 text-blue-600"
                                                />
                                                <span className="text-sm">Current</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Certifications */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Certifications</h2>
                            <button
                                type="button"
                                onClick={addCertification}
                                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                            >
                                + Add Certification
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.certifications.map((cert, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg relative">
                                    <button
                                        type="button"
                                        onClick={() => removeCertification(index)}
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        ×
                                    </button>
                                    <div className="grid md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Name</label>
                                            <input
                                                type="text"
                                                value={cert.name}
                                                onChange={(e) => updateCertification(index, 'name', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Issuing Organization</label>
                                            <input
                                                type="text"
                                                value={cert.issuer}
                                                onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                                            <input
                                                type="number"
                                                value={cert.year}
                                                onChange={(e) => updateCertification(index, 'year', e.target.value)}
                                                min="1950"
                                                max="2030"
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Languages */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-semibold">Languages</h2>
                            <button
                                type="button"
                                onClick={addLanguage}
                                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50"
                            >
                                + Add Language
                            </button>
                        </div>
                        <div className="space-y-4">
                            {data.languages.map((lang, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg relative">
                                    <button
                                        type="button"
                                        onClick={() => removeLanguage(index)}
                                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                                    >
                                        ×
                                    </button>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                                            <input
                                                type="text"
                                                value={lang.language}
                                                onChange={(e) => updateLanguage(index, 'language', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Proficiency</label>
                                            <select
                                                value={lang.proficiency}
                                                onChange={(e) => updateLanguage(index, 'proficiency', e.target.value)}
                                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            >
                                                <option value="basic">Basic</option>
                                                <option value="intermediate">Intermediate</option>
                                                <option value="fluent">Fluent</option>
                                                <option value="native">Native</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-between bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <a
                            href="/cv/view"
                            className="px-6 py-3 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 font-medium"
                        >
                            Preview CV
                        </a>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 font-medium disabled:opacity-60"
                        >
                            {saving ? 'Saving...' : 'Save CV'}
                        </button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}

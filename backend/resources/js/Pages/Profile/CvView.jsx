import AdBanner from '@/Components/AdBanner';
import AppLayout from '@/Layouts/AppLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function CvView({ user }) {
    const { auth } = usePage().props;
    const shouldShowAds = auth?.user?.subscription_tier === 'free' || auth?.user?.show_ads;

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return null;
        const today = new Date();
        const birthDate = new Date(dateOfBirth);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const proficiencyLabels = {
        basic: 'Basic',
        intermediate: 'Intermediate',
        fluent: 'Fluent',
        native: 'Native',
    };

    const proficiencyWidth = {
        basic: '25%',
        intermediate: '50%',
        fluent: '75%',
        native: '100%',
    };

    const photoUrl = user?.profile_photo_path 
        ? `/storage/${user.profile_photo_path}` 
        : (user?.avatar_url || null);

    return (
        <AppLayout>
            <Head title="My CV" />

            <div className="max-w-4xl mx-auto px-4 py-8">
                {/* Actions Bar */}
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">My CV</h1>
                    <div className="flex gap-3">
                        <Link
                            href="/cv/edit"
                            className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 font-medium"
                        >
                            Edit CV
                        </Link>
                        <a
                            href="/cv/download"
                            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 font-medium flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Download PDF
                        </a>
                    </div>
                </div>

                {/* Ad Banner for Free Users */}
                {shouldShowAds && (
                    <div className="mb-6">
                        <AdBanner type="banner" className="rounded-lg" />
                    </div>
                )}

                {/* CV Document */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">
                        <div className="flex items-start gap-6">
                            {photoUrl ? (
                                <img 
                                    src={photoUrl} 
                                    alt={user?.full_name} 
                                    className="w-32 h-32 rounded-full object-cover border-4 border-white/30"
                                />
                            ) : (
                                <div className="w-32 h-32 rounded-full bg-white/20 flex items-center justify-center border-4 border-white/30">
                                    <span className="text-4xl font-bold">
                                        {user?.full_name?.charAt(0) || user?.name?.charAt(0) || '?'}
                                    </span>
                                </div>
                            )}
                            <div className="flex-1">
                                <h1 className="text-3xl font-bold">{user?.full_name || user?.name || 'Your Name'}</h1>
                                {user?.job_title && (
                                    <p className="text-xl text-blue-100 mt-1">{user.job_title}</p>
                                )}
                                <div className="flex flex-wrap gap-4 mt-4 text-sm text-blue-100">
                                    {user?.email && (
                                        <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            {user.email}
                                        </span>
                                    )}
                                    {user?.phone && (
                                        <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                            {user.phone}
                                        </span>
                                    )}
                                    {(user?.city || user?.country) && (
                                        <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {[user?.city, user?.country].filter(Boolean).join(', ')}
                                        </span>
                                    )}
                                    {user?.date_of_birth && (
                                        <span className="flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            Age: {calculateAge(user.date_of_birth)}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 space-y-8">
                        {/* Professional Summary */}
                        {user?.summary && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Professional Summary
                                </h2>
                                <p className="text-gray-700 leading-relaxed">{user.summary}</p>
                            </section>
                        )}

                        {/* Skills */}
                        {user?.skills?.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Skills
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {user.skills.map((skill, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Work Experience */}
                        {user?.work_experience?.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Work Experience
                                </h2>
                                <div className="space-y-6">
                                    {user.work_experience.map((exp, index) => (
                                        <div key={index} className="relative pl-6 border-l-2 border-gray-200">
                                            <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-blue-600"></div>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                                                    <p className="text-blue-600">{exp.company}</p>
                                                </div>
                                                <span className="text-sm text-gray-500">
                                                    {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date)}
                                                </span>
                                            </div>
                                            {exp.description && (
                                                <p className="text-gray-600 mt-2">{exp.description}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Education */}
                        {user?.education?.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Education
                                </h2>
                                <div className="space-y-4">
                                    {user.education.map((edu, index) => (
                                        <div key={index} className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                                                <p className="text-blue-600">{edu.institution}</p>
                                                {edu.field && <p className="text-gray-600">{edu.field}</p>}
                                            </div>
                                            <span className="text-sm text-gray-500">
                                                {edu.start_year} - {edu.end_year || 'Present'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Certifications */}
                        {user?.certifications?.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Certifications
                                </h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {user.certifications.map((cert, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                                                {cert.issuer && <p className="text-gray-600 text-sm">{cert.issuer}</p>}
                                                {cert.year && <p className="text-gray-500 text-sm">{cert.year}</p>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Languages */}
                        {user?.languages?.length > 0 && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Languages
                                </h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    {user.languages.map((lang, index) => (
                                        <div key={index}>
                                            <div className="flex justify-between mb-1">
                                                <span className="font-medium text-gray-700">{lang.language}</span>
                                                <span className="text-sm text-gray-500">{proficiencyLabels[lang.proficiency]}</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-blue-600 h-2 rounded-full transition-all"
                                                    style={{ width: proficiencyWidth[lang.proficiency] }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Additional Info */}
                        {(user?.nid || user?.address) && (
                            <section>
                                <h2 className="text-xl font-bold text-gray-900 border-b-2 border-blue-600 pb-2 mb-4">
                                    Additional Information
                                </h2>
                                <div className="grid md:grid-cols-2 gap-4 text-sm">
                                    {user?.nid && (
                                        <div>
                                            <span className="font-medium text-gray-700">National ID: </span>
                                            <span className="text-gray-600">{user.nid}</span>
                                        </div>
                                    )}
                                    {user?.address && (
                                        <div>
                                            <span className="font-medium text-gray-700">Address: </span>
                                            <span className="text-gray-600">{user.address}</span>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

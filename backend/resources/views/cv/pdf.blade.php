@php
    $proficiencyLabels = [
        'basic' => 'Basic',
        'intermediate' => 'Intermediate',
        'fluent' => 'Fluent',
        'native' => 'Native'
    ];
    $proficiencyClasses = [
        'basic' => 'width-25',
        'intermediate' => 'width-50',
        'fluent' => 'width-75',
        'native' => 'width-100'
    ];
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CV - {{ $user->full_name ?? $user->name }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 11pt;
            line-height: 1.5;
            color: #333;
        }
        
        .container {
            padding: 20px 30px;
        }
        
        /* Header */
        .header {
            background: linear-gradient(135deg, #2563eb, #4f46e5);
            color: white;
            padding: 30px;
            margin: -20px -30px 20px -30px;
        }
        
        .header-content {
            display: table;
            width: 100%;
        }
        
        .photo-container {
            display: table-cell;
            width: 100px;
            vertical-align: top;
        }
        
        .photo {
            width: 90px;
            height: 90px;
            border-radius: 50%;
            border: 3px solid rgba(255,255,255,0.3);
            object-fit: cover;
        }
        
        .photo-placeholder {
            width: 90px;
            height: 90px;
            border-radius: 50%;
            background: rgba(255,255,255,0.2);
            border: 3px solid rgba(255,255,255,0.3);
            text-align: center;
            line-height: 84px;
            font-size: 36px;
            font-weight: bold;
        }
        
        .header-info {
            display: table-cell;
            vertical-align: top;
            padding-left: 20px;
        }
        
        .name {
            font-size: 24pt;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .job-title {
            font-size: 14pt;
            opacity: 0.9;
            margin-bottom: 10px;
        }
        
        .contact-info {
            font-size: 10pt;
            opacity: 0.85;
        }
        
        .contact-info span {
            margin-right: 15px;
        }
        
        /* Sections */
        .section {
            margin-bottom: 20px;
        }
        
        .section-title {
            font-size: 14pt;
            font-weight: bold;
            color: #2563eb;
            border-bottom: 2px solid #2563eb;
            padding-bottom: 5px;
            margin-bottom: 12px;
        }
        
        /* Summary */
        .summary {
            text-align: justify;
        }
        
        /* Skills */
        .skills-list {
            list-style: none;
        }
        
        .skill-tag {
            display: inline-block;
            background: #dbeafe;
            color: #1e40af;
            padding: 4px 10px;
            border-radius: 15px;
            margin: 2px 4px 2px 0;
            font-size: 10pt;
        }
        
        /* Experience & Education */
        .entry {
            margin-bottom: 15px;
            padding-left: 15px;
            border-left: 2px solid #e5e7eb;
        }
        
        .entry-header {
            display: table;
            width: 100%;
            margin-bottom: 5px;
        }
        
        .entry-main {
            display: table-cell;
        }
        
        .entry-date {
            display: table-cell;
            text-align: right;
            font-size: 10pt;
            color: #6b7280;
            width: 150px;
        }
        
        .entry-title {
            font-weight: bold;
            color: #111;
        }
        
        .entry-subtitle {
            color: #2563eb;
            font-size: 11pt;
        }
        
        .entry-description {
            color: #4b5563;
            font-size: 10pt;
            margin-top: 5px;
        }
        
        /* Certifications */
        .cert-grid {
            display: table;
            width: 100%;
        }
        
        .cert-item {
            display: table-cell;
            width: 50%;
            padding: 5px 10px 5px 0;
            vertical-align: top;
        }
        
        .cert-name {
            font-weight: bold;
        }
        
        .cert-issuer {
            color: #6b7280;
            font-size: 10pt;
        }
        
        /* Languages */
        .language-item {
            margin-bottom: 8px;
        }
        
        .language-name {
            display: inline-block;
            width: 150px;
            font-weight: 500;
        }
        
        .language-level {
            display: inline-block;
            color: #6b7280;
        }
        
        .language-bar {
            height: 6px;
            background: #e5e7eb;
            border-radius: 3px;
            width: 200px;
            display: inline-block;
            vertical-align: middle;
            margin-left: 10px;
        }
        
        .language-bar-fill {
            height: 100%;
            background: #2563eb;
            border-radius: 3px;
        }

        .width-25 { width: 25%; }
        .width-50 { width: 50%; }
        .width-75 { width: 75%; }
        .width-100 { width: 100%; }
        
        /* Additional Info */
        .info-grid {
            display: table;
            width: 100%;
        }
        
        .info-item {
            display: table-cell;
            width: 50%;
            padding: 3px 0;
        }
        
        .info-label {
            font-weight: 600;
            color: #374151;
        }
        
        .info-value {
            color: #6b7280;
        }
        
        /* Footer */
        .footer {
            text-align: center;
            font-size: 9pt;
            color: #9ca3af;
            margin-top: 30px;
            padding-top: 10px;
            border-top: 1px solid #e5e7eb;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="header-content">
                <div class="photo-container">
                    @if($user->profile_photo_path)
                        <img src="{{ public_path('storage/' . $user->profile_photo_path) }}" alt="Profile Photo" class="photo">
                    @else
                        <div class="photo-placeholder">
                            {{ strtoupper(substr($user->full_name ?? $user->name ?? 'U', 0, 1)) }}
                        </div>
                    @endif
                </div>
                <div class="header-info">
                    <div class="name">{{ $user->full_name ?? $user->name }}</div>
                    @if($user->job_title)
                        <div class="job-title">{{ $user->job_title }}</div>
                    @endif
                    <div class="contact-info">
                        @if($user->email)
                            <span>✉ {{ $user->email }}</span>
                        @endif
                        @if($user->phone)
                            <span>☎ {{ $user->phone }}</span>
                        @endif
                        @if($user->city || $user->country)
                            <span>📍 {{ implode(', ', array_filter([$user->city, $user->country])) }}</span>
                        @endif
                        @if($user->date_of_birth)
                            @php
                                $age = \Carbon\Carbon::parse($user->date_of_birth)->age;
                            @endphp
                            <span>Age: {{ $age }}</span>
                        @endif
                    </div>
                </div>
            </div>
        </div>

        <!-- Professional Summary -->
        @if($user->summary)
            <div class="section">
                <div class="section-title">Professional Summary</div>
                <p class="summary">{{ $user->summary }}</p>
            </div>
        @endif

        <!-- Skills -->
        @if($user->skills && count($user->skills) > 0)
            <div class="section">
                <div class="section-title">Skills</div>
                <div class="skills-list">
                    @foreach($user->skills as $skill)
                        <span class="skill-tag">{{ $skill }}</span>
                    @endforeach
                </div>
            </div>
        @endif

        <!-- Work Experience -->
        @if($user->work_experience && count($user->work_experience) > 0)
            <div class="section">
                <div class="section-title">Work Experience</div>
                @foreach($user->work_experience as $exp)
                    <div class="entry">
                        <div class="entry-header">
                            <div class="entry-main">
                                <div class="entry-title">{{ $exp['position'] ?? '' }}</div>
                                <div class="entry-subtitle">{{ $exp['company'] ?? '' }}</div>
                            </div>
                            <div class="entry-date">
                                @if(!empty($exp['start_date']))
                                    {{ \Carbon\Carbon::parse($exp['start_date'])->format('M Y') }}
                                @endif
                                - 
                                @if(!empty($exp['is_current']) && $exp['is_current'])
                                    Present
                                @elseif(!empty($exp['end_date']))
                                    {{ \Carbon\Carbon::parse($exp['end_date'])->format('M Y') }}
                                @endif
                            </div>
                        </div>
                        @if(!empty($exp['description']))
                            <div class="entry-description">{{ $exp['description'] }}</div>
                        @endif
                    </div>
                @endforeach
            </div>
        @endif

        <!-- Education -->
        @if($user->education && count($user->education) > 0)
            <div class="section">
                <div class="section-title">Education</div>
                @foreach($user->education as $edu)
                    <div class="entry">
                        <div class="entry-header">
                            <div class="entry-main">
                                <div class="entry-title">{{ $edu['degree'] ?? '' }}</div>
                                <div class="entry-subtitle">{{ $edu['institution'] ?? '' }}</div>
                                @if(!empty($edu['field']))
                                    <div class="entry-description">{{ $edu['field'] }}</div>
                                @endif
                            </div>
                            <div class="entry-date">
                                {{ $edu['start_year'] ?? '' }} - {{ $edu['end_year'] ?? 'Present' }}
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>
        @endif

        <!-- Certifications -->
        @if($user->certifications && count($user->certifications) > 0)
            <div class="section">
                <div class="section-title">Certifications</div>
                @foreach($user->certifications as $cert)
                    <div style="margin-bottom: 8px;">
                        <span class="cert-name">{{ $cert['name'] ?? '' }}</span>
                        @if(!empty($cert['issuer']))
                            <span class="cert-issuer"> - {{ $cert['issuer'] }}</span>
                        @endif
                        @if(!empty($cert['year']))
                            <span class="cert-issuer">({{ $cert['year'] }})</span>
                        @endif
                    </div>
                @endforeach
            </div>
        @endif

        <!-- Languages -->
        @if($user->languages && count($user->languages) > 0)
            <div class="section">
                <div class="section-title">Languages</div>
                @foreach($user->languages as $lang)
                    @php
                        $widthClass = $proficiencyClasses[$lang['proficiency'] ?? 'intermediate'] ?? 'width-50';
                    @endphp
                    <div class="language-item">
                        <span class="language-name">{{ $lang['language'] ?? '' }}</span>
                        <span class="language-level">{{ $proficiencyLabels[$lang['proficiency'] ?? 'intermediate'] ?? 'Intermediate' }}</span>
                        <span class="language-bar">
                            <span class="language-bar-fill {{ $widthClass }}"></span>
                        </span>
                    </div>
                @endforeach
            </div>
        @endif

        <!-- Additional Information -->
        @if($user->nid || $user->address)
            <div class="section">
                <div class="section-title">Additional Information</div>
                <div class="info-grid">
                    @if($user->nid)
                        <div class="info-item">
                            <span class="info-label">National ID: </span>
                            <span class="info-value">{{ $user->nid }}</span>
                        </div>
                    @endif
                    @if($user->address)
                        <div class="info-item">
                            <span class="info-label">Address: </span>
                            <span class="info-value">{{ $user->address }}</span>
                        </div>
                    @endif
                </div>
            </div>
        @endif

        <!-- Footer -->
        <div class="footer">
            Generated on {{ now()->format('F d, Y') }}
        </div>
    </div>
</body>
</html>

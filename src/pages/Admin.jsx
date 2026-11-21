import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Upload, FileText, Check, X, Play, LayoutDashboard, Plus, Trash2, ExternalLink, Image as ImageIcon, Settings, Users, BookOpen, Quote, Calendar, MapPin, Clock, Video, Shield, AlertTriangle, Type, ArrowUp, ArrowDown, Heart, Send, Mail, Globe, Bell, CheckCircle2, Map, Pencil } from 'lucide-react';
import sermonsInitialData from '../data/sermons.json';
import bulletinsInitialData from '../data/bulletins.json';
const noticesInitialData = [];

import churchData from '../data/church_data.json';
import { dbService } from '../services/dbService';
import { isVideo, getYoutubeId, getDriveId } from '../utils/mediaUtils';
import clsx from 'clsx';
import AdminCalendarManager from '../components/admin/AdminCalendarManager';

const BannerManager = React.memo(({ label, value, fieldName, onChange, bannerFiles, setBannerFiles, aspectRatio = "aspect-video" }) => {
    const currentFile = bannerFiles[fieldName];
    const setFile = (file) => setBannerFiles(prev => ({ ...prev, [fieldName]: file }));

    // For preview, if we have a newly selected file, use that. Otherwise use the saved value.
    const previewUrl = React.useMemo(() => {
        return currentFile ? URL.createObjectURL(currentFile) : (value || 'https://images.unsplash.com/photo-1438232992991-995b7058bbb3?q=80&w=2073&auto=format&fit=crop');
    }, [currentFile, value]);

    // Check if it's a Drive link and specifically if it's already formatted for image/video
    const isDriveThumbnail = typeof previewUrl === 'string' && previewUrl.includes('drive.google.com/thumbnail');
    const isDriveVideo = typeof previewUrl === 'string' && (previewUrl.includes('export=media') || previewUrl.includes('export=download'));

    // We need to know if it's a video to decide whether to format it as a Drive image thumbnail
    // Prioritize checking the actual File object if available
    const potentialIsVideo = currentFile ? isVideo(currentFile) : isVideo(previewUrl);

    // Format Drive links based on their type to ensure they preview correctly
    const mediaUrl = useMemo(() => {
        if (typeof previewUrl !== 'string' || !previewUrl.includes('drive.google.com')) return previewUrl;

        // If it's already a processed thumbnail or media link, keep it as is
        if (previewUrl.includes('/thumbnail') || previewUrl.includes('export=media') || previewUrl.includes('export=view')) return previewUrl;

        // Decide format based on detected type
        return (potentialIsVideo || isDriveVideo)
            ? dbService.formatDriveVideo(previewUrl)
            : dbService.formatDriveImage(previewUrl);
    }, [previewUrl, potentialIsVideo, isDriveVideo]);

    const isMediaVideo = currentFile ? isVideo(currentFile) : isVideo(mediaUrl);

    return (
        <div className="space-y-4 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex items-center justify-between mb-2">
                <label className="text-base font-black text-slate-800">{label}</label>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-tight">
                    <LayoutDashboard size={10} />
                    Mixed Mode
                </div>
            </div>

            <div className="space-y-5">
                <div className="space-y-4">
                    {/* File Upload Option */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">파일 직접 업로드 (Direct Upload)</label>
                        <div className="relative group/file">
                            <input
                                type="file"
                                accept="image/*,video/*"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                onChange={(e) => setFile(e.target.files[0])}
                            />
                            <div className={clsx(
                                "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all",
                                currentFile ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                            )}>
                                {currentFile ? (
                                    <div className="flex items-center gap-2 text-emerald-600">
                                        <Check size={16} />
                                        <span className="text-[10px] font-black truncate max-w-[200px]">{currentFile.name}</span>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="p-1 hover:bg-emerald-100 rounded-full">
                                            <X size={12} />
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-1 text-center font-sans">
                                        <Upload size={20} className="text-gray-400" />
                                        <span className="text-[10px] font-bold text-gray-400 uppercase">이미지 또는 비디오 파일 선택</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="relative flex items-center gap-4 py-1">
                        <div className="h-px bg-gray-100 flex-grow"></div>
                        <span className="text-[9px] font-black text-gray-300 uppercase letter-spacing-widest">OR USE LINK</span>
                        <div className="h-px bg-gray-100 flex-grow"></div>
                    </div>

                    <div className="space-y-3">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">외부 링크 (Image/Video URL)</label>
                        <div className="relative group/input">
                            <input
                                type="url"
                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-4 focus:ring-primary/5 focus:border-primary/20 outline-none font-sans text-sm transition-all"
                                placeholder="이미지 또는 비디오 주소를 입력하세요"
                                value={value || ''}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val && val.includes('drive.google.com') && !val.includes('thumbnail') && !val.includes('uc?id=')) {
                                        // Auto-format for preview based on standard field types if possible
                                        // For now, we'll let the user decide or use the manual buttons for safety
                                        // but we can at least ensure it's not a garbage link.
                                        onChange(val);
                                    } else {
                                        onChange(val);
                                    }
                                }}
                            />
                            {value && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <button
                                        type="button"
                                        onClick={() => window.open(value, '_blank')}
                                        className="p-2 text-gray-300 hover:text-primary transition-colors"
                                        title="원본 확인"
                                    >
                                        <ExternalLink size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                        {typeof value === 'string' && value.includes('drive.google.com') && !value.includes('thumbnail') && !value.includes('uc?id=') && (
                            <p className="text-[10px] text-amber-600 font-bold bg-amber-50 p-2 rounded-lg border border-amber-100 mt-2">
                                ⚠️ 구글 드라이브 링크가 변환되지 않았습니다. 아래 [이미지로 변환] 또는 [비디오로 변환] 버튼을 눌러주세요.
                            </p>
                        )}

                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1 px-1">
                                <div className="flex items-center gap-2 text-slate-800 font-black text-[10px] uppercase tracking-tighter">
                                    <BookOpen size={12} className="text-primary" />
                                    구글 드라이브 링크 변환기
                                </div>
                                <p className="text-[9px] text-slate-400 font-bold leading-tight flex items-start gap-1">
                                    <span className="text-primary">💡</span>
                                    <span>비디오 로딩을 가장 빠르게 하려면 <b>10MB 이하의 MP4 파일</b>을 직접 업로드하세요. 유튜브 배경은 불러오는 시간이 길어질 수 있습니다. 드라이브 링크는 반드시 아래 <b>[비디오로 변환]</b> 버튼을 눌러주세요.</span>
                                </p>
                            </div>
                            <input
                                id={`drive-input-${fieldName}`}
                                type="text"
                                placeholder="드라이브 공유 링크를 붙여넣으세요"
                                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-[11px] outline-none focus:border-primary/40 transition-colors"
                                onChange={(e) => {
                                    // Remove auto-conversion to prevent it from stealing the link before user can choose Type
                                    // (Image vs Video). Just let them paste and click the buttons.
                                }}
                            />
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const inputElement = document.getElementById(`drive-input-${fieldName}`);
                                        const input = inputElement?.value;
                                        if (input && typeof input === 'string' && input.includes('drive.google.com')) {
                                            const formatted = dbService.formatDriveImage(input);
                                            onChange(formatted);
                                            if (inputElement) inputElement.value = '';
                                            alert('✅ 드라이브 [이미지] 주소로 변환되었습니다!');
                                        } else {
                                            alert('구글 드라이브 링크를 먼저 입력해주세요.');
                                        }
                                    }}
                                    className="flex-grow py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-[9px] font-black transition-all"
                                >
                                    🖼️ 이미지로 변환
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const inputElement = document.getElementById(`drive-input-${fieldName}`);
                                        const input = inputElement?.value;
                                        if (input && typeof input === 'string' && input.includes('drive.google.com')) {
                                            const formatted = dbService.formatDriveVideo(input);
                                            onChange(formatted);
                                            if (inputElement) inputElement.value = '';
                                            alert('✅ 드라이브 [비디오] 주소로 변환되었습니다!');
                                        } else {
                                            alert('구글 드라이브 링크를 먼저 입력해주세요.');
                                        }
                                    }}
                                    className="flex-grow py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-[9px] font-black transition-all"
                                >
                                    🎬 비디오로 변환
                                </button>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        const inputElement = document.getElementById(`drive-input-${fieldName}`);
                                        const input = inputElement?.value;
                                        if (input && typeof input === 'string' && input.includes('drive.google.com')) {
                                            const formatted = dbService.formatDriveImageAlternative(input);
                                            onChange(formatted);
                                            if (inputElement) inputElement.value = '';
                                            alert('✅ 드라이브 [대체 이미지] 방식으로 변환되었습니다!');
                                        } else {
                                            alert('구글 드라이브 링크를 먼저 입력해주세요.');
                                        }
                                    }}
                                    className="flex-grow py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[9px] font-black transition-all border border-slate-200/50"
                                >
                                    🔄 다른 방식으로 로드
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (window.confirm('삭제하시겠습니까?')) {
                                            onChange('');
                                            setFile(null);
                                        }
                                    }}
                                    className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-[9px] font-black transition-all border border-red-100"
                                >
                                    🗑️ 지우기
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Preview Thumbnail */}
                <div className={`${aspectRatio} rounded-2xl overflow-hidden bg-slate-100 border border-gray-100 mt-2 relative shadow-inner`}>
                    <div className="absolute top-2 right-2 z-10">
                        <span className="px-2 py-1 bg-black/40 backdrop-blur-md text-[9px] font-black text-white rounded-md uppercase tracking-widest">Live Preview</span>
                    </div>
                    {isMediaVideo ? (
                        getYoutubeId(mediaUrl) ? (
                            <iframe
                                key={mediaUrl}
                                className={`w-full h-full ${aspectRatio} pointer-events-none`}
                                src={`https://www.youtube.com/embed/${getYoutubeId(mediaUrl)}?autoplay=1&mute=1&loop=1&playlist=${getYoutubeId(mediaUrl)}&controls=0&showinfo=0&rel=0&iv_load_policy=3`}
                                frameBorder="0"
                                allow="autoplay; encrypted-media"
                            ></iframe>
                        ) : getDriveId(mediaUrl) ? (
                            <iframe
                                key={mediaUrl}
                                className={`w-full h-full ${aspectRatio} border-none`}
                                src={`https://drive.google.com/file/d/${getDriveId(mediaUrl)}/preview`}
                                allow="autoplay"
                                frameBorder="0"
                            ></iframe>
                        ) : (
                            <video
                                key={mediaUrl}
                                src={mediaUrl}
                                className="w-full h-full object-contain"
                                muted
                                autoPlay
                                loop
                                playsInline
                            />
                        )
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-50">
                            <img
                                src={mediaUrl}
                                alt="Preview"
                                className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.parentElement.innerHTML = '<div class="flex flex-col items-center gap-2 text-slate-300"><svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-image"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span class="text-[9px] font-bold uppercase">이미지를 불러올 수 없습니다</span></div>';
                                }}
                            />
                        </div>
                    )}
                </div>

                {/* Drive Link Validation Info */}
                {typeof value === 'string' && value.includes('drive.google.com') && (
                    <div className="mt-2 space-y-1">
                        {getDriveId(value) && getDriveId(value).length < 25 && (
                            <p className="text-[9px] text-red-500 font-bold bg-red-50 p-2 rounded-lg border border-red-100 italic">
                                ⚠️ 주의: 구글 드라이브 파일 ID가 너무 짧습니다 (현재 {getDriveId(value).length}자). <br />
                                전체 링크를 다시 복사해서 붙여넣어주세요. (보통 33자 내외)
                            </p>
                        )}
                        {!value.includes('thumbnail') && !value.includes('uc?id=') && (
                            <p className="text-[10px] text-amber-600 font-bold bg-amber-50 p-2 rounded-lg border border-amber-100">
                                ⚠️ 구글 드라이브 링크가 변환되지 않았습니다. 아래 [이미지로 변환] 또는 [비디오로 변환] 버튼을 눌러주세요.
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}, (prevProps, nextProps) => {
    // Custom comparison to prevent re-renders when only onChange changes (which happens every render of Admin)
    return prevProps.value === nextProps.value &&
        prevProps.label === nextProps.label &&
        prevProps.fieldName === nextProps.fieldName &&
        prevProps.bannerFiles === nextProps.bannerFiles &&
        prevProps.aspectRatio === nextProps.aspectRatio;
});

const Admin = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    // Vercel deployment check comment
    const [headerBanner, setHeaderBanner] = useState("/images/about_banner.jpg");
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('site');
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [file, setFile] = useState(null);
    const [galleryFiles, setGalleryFiles] = useState([]);
    const [file2, setFile2] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [staffFile, setStaffFile] = useState(null);
    const staffFileInputRef = useRef(null);
    const [uploadProgressData, setUploadProgressData] = useState({ isUploading: false, progress: 0, fileName: '' });

    // States for data
    const [sermons, setSermons] = useState([]);
    const [bulletins, setBulletins] = useState([]);
    const [gallery, setGallery] = useState([]);
    const [siteConfig, setSiteConfig] = useState({});
    const [staffList, setStaffList] = useState([]);
    const [columns, setColumns] = useState([]);
    const [notices, setNotices] = useState([]);
    const [calendarEvents, setCalendarEvents] = useState([]);
    const [usersList, setUsersList] = useState([]);
    const [selectedPaths, setSelectedPaths] = useState([]);
    const [bannerFiles, setBannerFiles] = useState({
        heroImage: null,
        heroImageMobile: null,
        heroImage2: null,
        heroImage2Mobile: null,
        heroImage3: null,
        heroImage3Mobile: null,
        aboutBanner: null,
        newsBanner: null,
        ministryBanner: null,
        resourcesBanner: null,
        missionBanner: null,
        prayerBanner: null,
        teeBanner: null,
        teamBanner: null,
        prayerIntroImage: null,
        prayerRequestImage: null,
        bibleStep1Image: null,
        bibleStep2Image: null,
        bibleStep3Image: null,
        bibleStep4Image: null
    });

    // Form States
    const [formData, setFormData] = useState({
        title: '', date: '', preacher: '', youtubeId: '',
        fileUrl: '', fileUrl2: '', category: '공지', content: '', important: false,
        type: 'image',

        // Home
        heroImage: '', heroImageMobile: '', heroImage2: '', heroImage2Mobile: '', heroImage3: '', heroImage3Mobile: '', heroTitle: '', heroSubtitle: '',
        heroTitleEn: '', heroSubtitleEn: '',
        heroTitle2: '', heroSubtitle2: '', heroTitleEn2: '', heroSubtitleEn2: '',
        heroTitle3: '', heroSubtitle3: '', heroTitleEn3: '', heroSubtitleEn3: '',
        heroTitleFont: 'font-sans', heroSubtitleFont: 'font-sans',
        heroTitleColor: '#ffffff', heroSubtitleColor: '#f8fafc',
        heroTitleItalic: false, heroSubtitleItalic: false,
        heroTitleSize: 64, heroSubtitleSize: 24,
        heroHeight: 'full', heroOverlayOpacity: 50,
        heroBannerFit: 'cover', heroBannerFit2: 'cover', heroBannerFit3: 'cover',

        // About
        aboutBanner: '', aboutTitle: '', aboutSubtitle: '',
        aboutTitleEn: '', aboutSubtitleEn: '',
        aboutTitleFont: 'font-sans', aboutSubtitleFont: 'font-sans',
        aboutTitleColor: '#ffffff', aboutSubtitleColor: '#f8fafc',
        aboutTitleItalic: false, aboutSubtitleItalic: false,
        aboutTitleSize: 40, aboutSubtitleSize: 18,
        aboutHeight: 'medium', aboutOverlayOpacity: 40,
        aboutBannerFit: 'cover',
        aboutAffiliatedOrgs: '',
        aboutAffiliatedOrgsEn: '',

        // News
        newsBanner: '', newsTitle: '', newsSubtitle: '',
        newsTitleEn: '', newsSubtitleEn: '',
        newsTitleFont: 'font-sans', newsSubtitleFont: 'font-sans',
        newsTitleColor: '#ffffff', newsSubtitleColor: '#f8fafc',
        newsTitleItalic: false, newsSubtitleItalic: false,
        newsTitleSize: 40, newsSubtitleSize: 18,
        newsHeight: 'medium', newsOverlayOpacity: 40,
        newsBannerFit: 'cover', newsBannerPosition: 50,

        // TEE
        teeBanner: '', teeTitle: '', teeSubtitle: '',
        teeTitleEn: '', teeSubtitleEn: '',
        teeTitleFont: 'font-sans', teeSubtitleFont: 'font-sans',
        teeTitleColor: '#ffffff', teeSubtitleColor: '#f8fafc',
        teeTitleItalic: false, teeSubtitleItalic: false,
        teeTitleWeight: 'font-bold', teeSubtitleWeight: 'font-medium',
        teeTitleSize: 40, teeSubtitleSize: 18,
        teeHeight: 'medium', teeOverlayOpacity: 40,
        teeBannerFit: 'cover',

        // Bible Study
        bibleBanner: '', bibleTitle: '', bibleSubtitle: '',
        bibleTitleEn: '', bibleSubtitleEn: '',
        bibleTitleFont: 'font-sans', bibleSubtitleFont: 'font-sans',
        bibleTitleColor: '#ffffff', bibleSubtitleColor: '#f8fafc',
        bibleTitleItalic: false, bibleSubtitleItalic: false,
        bibleTitleWeight: 'font-bold', bibleSubtitleWeight: 'font-medium',
        bibleTitleSize: 40, bibleSubtitleSize: 18,
        bibleHeight: 'medium', bibleOverlayOpacity: 40,
        bibleBannerFit: 'cover', bibleBannerPosition: 50,
        bibleGuideTitle: '', bibleGuideTitleEn: '',
        bibleGuideTime: '', bibleGuideTimeEn: '',
        bibleGuideMaterial: '', bibleGuideMaterialEn: '',
        bibleGuideMethod: '', bibleGuideMethodEn: '',

        // Ministry
        ministryBanner: '', ministryTitle: '', ministrySubtitle: '',
        ministryTitleEn: '', ministrySubtitleEn: '',
        ministryTitleFont: 'font-sans', ministrySubtitleFont: 'font-sans',
        ministryTitleColor: '#ffffff', ministrySubtitleColor: '#f8fafc',
        ministryTitleItalic: false, ministrySubtitleItalic: false,
        ministryTitleSize: 40, ministrySubtitleSize: 18,
        ministryHeight: 'medium', ministryOverlayOpacity: 40,
        ministryBannerFit: 'cover', ministryBannerPosition: 50,

        // Resources
        resourcesBanner: '', resourcesTitle: '', resourcesSubtitle: '',
        resourcesTitleEn: '', resourcesSubtitleEn: '',
        resourcesTitleFont: 'font-sans', resourcesSubtitleFont: 'font-sans',
        resourcesTitleColor: '#ffffff', resourcesSubtitleColor: '#f8fafc',
        resourcesTitleItalic: false, resourcesSubtitleItalic: false,
        resourcesTitleSize: 40, resourcesSubtitleSize: 18,
        resourcesHeight: 'medium', resourcesOverlayOpacity: 40,
        resourcesBannerFit: 'cover', resourcesBannerPosition: 50,

        // Prayer
        prayerBanner: '', prayerTitle: '', prayerSubtitle: '',
        prayerTitleEn: '', prayerSubtitleEn: '',
        prayerTitleFont: 'font-sans', prayerSubtitleFont: 'font-sans',
        prayerTitleColor: '#ffffff', prayerSubtitleColor: '#f8fafc',
        prayerTitleItalic: false, prayerSubtitleItalic: false,
        prayerTitleWeight: 'font-bold', prayerSubtitleWeight: 'font-medium',
        prayerTitleSize: 40, prayerSubtitleSize: 18,
        prayerHeight: 'medium', prayerOverlayOpacity: 40,
        prayerBannerFit: 'cover', prayerBannerPosition: 50,

        // Team Ministry
        teamBanner: '', teamTitle: '', teamSubtitle: '',
        teamTitleEn: '', teamSubtitleEn: '',
        teamTitleFont: 'font-sans', teamSubtitleFont: 'font-sans',
        teamTitleColor: '#ffffff', teamSubtitleColor: '#f8fafc',
        teamTitleItalic: false, teamSubtitleItalic: false,
        teamTitleWeight: 'font-bold', teamSubtitleWeight: 'font-medium',
        teamTitleSize: 40, teamSubtitleSize: 18,
        teamHeight: 'medium', teamOverlayOpacity: 40,
        teamBannerFit: 'cover', teamBannerPosition: 50,

        // Individual Ministry Items
        ministryItems: [],
        teamMinistryItems: [],

        // Prayer Management
        prayerIntroImage: '',
        prayerRequestImage: '',
        prayerCommonTopics: '',
        prayerPastorTopics: '',
        prayerChurchTopics: '',
        prayerChurchTopics2026: '', // New field for 2026 topics
        prayerTopicsTitle: '',
        prayerTopicsSubtitle: '',
        prayerTopicsTitleEn: '', prayerTopicsSubtitleEn: '',
        prayerCoreValues: '',
        prayerGoals: '',
        prayerHours: '',
        prayerCoreValuesEn: '', prayerGoalsEn: '', prayerHoursEn: '',
        prayerCommonTopicsEn: '', prayerPastorTopicsEn: '', prayerChurchTopicsEn: '',
        prayerChurchTopics2026En: '',

        author: '', fileType: 'pdf',
        facebookUrl: '',
        note: '', eventType: 'default',
        startDate: '', endDate: '',

        // EmailJS Configuration
        emailjsServiceId: '', emailjsTemplateId: '', emailjsPublicKey: '', emailjsReceivers: '',

        // English fields for general items
        titleEn: '', preacherEn: '', contentEn: '', authorEn: '', staffEnglishRole: '', staffHistoryEn: '',
        missionTitleEn: '', missionSubtitleEn: '',
        showNoticePopup: true,
        showPopup: false,

        // Mission fields (Preserving original design contents)
        missionHeroTitle: '', missionHeroTitleEn: '',
        missionHeroMissionaries: '', missionHeroMissionariesEn: '',
        missionHeroOrg: '', missionHeroOrgEn: '',

        missionJourneyStep1Country: '', missionJourneyStep1CountryEn: '',
        missionJourneyStep1Desc: '', missionJourneyStep1DescEn: '',
        missionJourneyStep2Country: '', missionJourneyStep2CountryEn: '',
        missionJourneyStep2Desc: '', missionJourneyStep2DescEn: '',
        missionJourneyStep3Country: '', missionJourneyStep3CountryEn: '',
        missionJourneyStep3Desc: '', missionJourneyStep3DescEn: '',

        missionMilestone1Date: '',
        missionMilestone1Title: '', missionMilestone1TitleEn: '',
        missionMilestone1Desc: '', missionMilestone1DescEn: '',
        missionMilestone1Theme: '', missionMilestone1ThemeEn: '',
        missionMilestone2Date: '',
        missionMilestone2Title: '', missionMilestone2TitleEn: '',
        missionMilestone2Desc: '', missionMilestone2DescEn: '',
        missionMilestone2Theme: '', missionMilestone2ThemeEn: '',

        missionFruitsSubtitle: '', missionFruitsSubtitleEn: '',
        missionFruit1Title: '', missionFruit1TitleEn: '',
        missionFruit1Desc: '', missionFruit1DescEn: '',
        missionFruit2Title: '', missionFruit2TitleEn: '',
        missionFruit2Desc: '', missionFruit2DescEn: '',
        missionFruit3Title: '', missionFruit3TitleEn: '',
        missionFruit3Desc: '', missionFruit3DescEn: '',

        missionPrayer1: '', missionPrayer1En: '',
        missionPrayer2: '', missionPrayer2En: '',
        missionPrayer3: '', missionPrayer3En: '',
        missionPrayer4: '', missionPrayer4En: '',

        // Redesigned Mission Sections
        missionSec2Title: '', missionSec2TitleEn: '',
        missionSec2Content: '', missionSec2ContentEn: '',
        missionSec2Image: '',

        missionSec3Title: '', missionSec3TitleEn: '',
        missionSec3Content: '', missionSec3ContentEn: '',
        missionSec3Image: '',
        missionSec3Activity1: '', missionSec3Activity1En: '',
        missionSec3Activity2: '', missionSec3Activity2En: '',
        missionSec3Activity3: '', missionSec3Activity3En: '',
        missionSec3Activity4: '', missionSec3Activity4En: '',

        missionSec4Title: '', missionSec4TitleEn: '',
        missionSec4Content: '', missionSec4ContentEn: '',
        missionSec4Image: '',

        missionSec5Title: '', missionSec5TitleEn: '',
        missionSec5Content: '', missionSec5ContentEn: '',
        missionSec5Image: '',

        missionVideoUrl: '',
        missionVideoTitle: '', missionVideoTitleEn: '',
        missionVideoDesc: '', missionVideoDescEn: '',
    });

    const [pastorFile, setPastorFile] = useState(null);

    useEffect(() => {
        let isMounted = true;
        loadData(isMounted);

        const handleProgress = (e) => {
            setUploadProgressData({ isUploading: true, progress: e.detail.progress, fileName: e.detail.fileName });
        };
        const handleError = () => {
            setUploadProgressData({ isUploading: false, progress: 0, fileName: '' });
        };
        const handleComplete = () => {
            // Keep it showing briefly or just let isLoading overlay hide it
        };

        window.addEventListener('uploadProgress', handleProgress);
        window.addEventListener('uploadError', handleError);
        window.addEventListener('uploadComplete', handleComplete);

        return () => {
            isMounted = false;
            window.removeEventListener('uploadProgress', handleProgress);
            window.removeEventListener('uploadError', handleError);
            window.removeEventListener('uploadComplete', handleComplete);
        };
    }, []);

    const loadData = async (isMounted = true) => {
        setIsLoading(true);
        try {
            const fbSermons = await dbService.getSermons();
            const fbBulletins = await dbService.getBulletins();
            const fbGallery = await dbService.getGallery();
            const fbColumns = await dbService.getColumns();
            const fbCalendar = await dbService.getCalendarEvents();
            const fbNotices = await dbService.getNotices();
            // Sort calendar specifically if needed, though dbService does it
            const sortedCalendar = (fbCalendar || []).sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
            const fbConfig = await dbService.getSiteConfig();

            if (!isMounted) return;

            // 만약 여기까지 에러 없이 도달했다면 파이어베이스 연결은 성공한 것입니다.
            setIsFirebaseConfigured(true);

            setSermons(fbSermons);
            setBulletins(fbBulletins);
            setGallery(fbGallery);
            setColumns(fbColumns || []);
            setNotices(fbNotices || []);
            setCalendarEvents(sortedCalendar);
            if (fbConfig) {
                setSiteConfig(fbConfig);
                setSelectedPaths(fbConfig.protectedPaths || []);
                setFormData(prev => ({
                    ...prev,
                    heroImage: fbConfig.heroImage || '',
                    heroImageMobile: fbConfig.heroImageMobile || '',
                    heroImage2: fbConfig.heroImage2 || '',
                    heroImage2Mobile: fbConfig.heroImage2Mobile || '',
                    heroImage3: fbConfig.heroImage3 || '',
                    heroImage3Mobile: fbConfig.heroImage3Mobile || '',
                    heroTitle: fbConfig.heroTitle || '',
                    heroSubtitle: fbConfig.heroSubtitle || '',
                    heroTitleEn: fbConfig.heroTitleEn || '',
                    heroSubtitleEn: fbConfig.heroSubtitleEn || '',
                    heroTitle2: fbConfig.heroTitle2 || '',
                    heroSubtitle2: fbConfig.heroSubtitle2 || '',
                    heroTitleEn2: fbConfig.heroTitleEn2 || '',
                    heroSubtitleEn2: fbConfig.heroSubtitleEn2 || '',
                    heroTitle3: fbConfig.heroTitle3 || '',
                    heroSubtitle3: fbConfig.heroSubtitle3 || '',
                    heroTitleEn3: fbConfig.heroTitleEn3 || '',
                    heroSubtitleEn3: fbConfig.heroSubtitleEn3 || '',
                    heroTitleFont: fbConfig.heroTitleFont || fbConfig.titleFont || 'font-sans',
                    heroSubtitleFont: fbConfig.heroSubtitleFont || fbConfig.subtitleFont || 'font-sans',
                    heroTitleColor: fbConfig.heroTitleColor || fbConfig.titleColor || '#ffffff',
                    heroSubtitleColor: fbConfig.heroSubtitleColor || fbConfig.subtitleColor || '#f8fafc',
                    heroTitleItalic: fbConfig.heroTitleItalic || false,
                    heroSubtitleItalic: fbConfig.heroSubtitleItalic || false,
                    heroTitleWeight: fbConfig.heroTitleWeight || 'font-bold',
                    heroSubtitleWeight: fbConfig.heroSubtitleWeight || 'font-medium',
                    heroTitleSize: fbConfig.heroTitleSize || 64,
                    heroSubtitleSize: fbConfig.heroSubtitleSize || 24,
                    heroHeight: fbConfig.heroHeight || 'full',
                    heroOverlayOpacity: fbConfig.heroOverlayOpacity || fbConfig.overlayOpacity || 50,
                    heroBannerFit: fbConfig.heroBannerFit || 'cover',
                    heroBannerFit2: fbConfig.heroBannerFit2 || 'cover',
                    heroBannerFit3: fbConfig.heroBannerFit3 || 'cover',
                    heroBannerPosition: fbConfig.heroBannerPosition || 50,

                    aboutBanner: fbConfig.aboutBanner || '',
                    aboutTitle: fbConfig.aboutTitle || '',
                    aboutSubtitle: fbConfig.aboutSubtitle || '',
                    aboutTitleFont: fbConfig.aboutTitleFont || 'font-sans',
                    aboutSubtitleFont: fbConfig.aboutSubtitleFont || 'font-sans',
                    aboutTitleColor: fbConfig.aboutTitleColor || '#ffffff',
                    aboutSubtitleColor: fbConfig.aboutSubtitleColor || '#f8fafc',
                    aboutTitleItalic: fbConfig.aboutTitleItalic || false,
                    aboutSubtitleItalic: fbConfig.aboutSubtitleItalic || false,
                    aboutTitleWeight: fbConfig.aboutTitleWeight || 'font-bold',
                    aboutSubtitleWeight: fbConfig.aboutSubtitleWeight || 'font-medium',
                    aboutTitleSize: fbConfig.aboutTitleSize || 40,
                    aboutSubtitleSize: fbConfig.aboutSubtitleSize || 18,
                    aboutHeight: fbConfig.aboutHeight || 'medium',
                    aboutOverlayOpacity: fbConfig.aboutOverlayOpacity || 40,
                    aboutBannerFit: fbConfig.aboutBannerFit || 'cover',
                    aboutBannerPosition: fbConfig.aboutBannerPosition || 50,
                    aboutAffiliatedOrgs: fbConfig.aboutAffiliatedOrgs || '',
                    aboutAffiliatedOrgsEn: fbConfig.aboutAffiliatedOrgsEn || '',

                    newsBanner: fbConfig.newsBanner || fbConfig.worshipBanner || '',
                    newsTitle: fbConfig.newsTitle || fbConfig.worshipTitle || '',
                    newsSubtitle: fbConfig.newsSubtitle || fbConfig.worshipSubtitle || '',
                    newsTitleFont: fbConfig.newsTitleFont || fbConfig.worshipTitleFont || 'font-sans',
                    newsSubtitleFont: fbConfig.newsSubtitleFont || fbConfig.worshipSubtitleFont || 'font-sans',
                    newsTitleColor: fbConfig.newsTitleColor || fbConfig.worshipTitleColor || '#ffffff',
                    newsSubtitleColor: fbConfig.newsSubtitleColor || fbConfig.worshipSubtitleColor || '#f8fafc',
                    newsTitleItalic: fbConfig.newsTitleItalic !== undefined ? fbConfig.newsTitleItalic : (fbConfig.worshipTitleItalic || false),
                    newsSubtitleItalic: fbConfig.newsSubtitleItalic !== undefined ? fbConfig.newsSubtitleItalic : (fbConfig.worshipSubtitleItalic || false),
                    newsTitleWeight: fbConfig.newsTitleWeight || 'font-bold',
                    newsSubtitleWeight: fbConfig.newsSubtitleWeight || 'font-medium',
                    newsTitleSize: fbConfig.newsTitleSize || fbConfig.worshipTitleSize || 40,
                    newsSubtitleSize: fbConfig.newsSubtitleSize || fbConfig.worshipSubtitleSize || 18,
                    newsHeight: fbConfig.newsHeight || fbConfig.worshipHeight || 'medium',
                    newsOverlayOpacity: fbConfig.newsOverlayOpacity !== undefined ? fbConfig.newsOverlayOpacity : (fbConfig.worshipOverlayOpacity || 40),
                    newsBannerFit: fbConfig.newsBannerFit || 'cover',
                    newsBannerPosition: fbConfig.newsBannerPosition || 50,

                    ministryBanner: fbConfig.ministryBanner || '',
                    ministryTitle: fbConfig.ministryTitle || '',
                    ministrySubtitle: fbConfig.ministrySubtitle || '',
                    ministryTitleFont: fbConfig.ministryTitleFont || 'font-sans',
                    ministrySubtitleFont: fbConfig.ministrySubtitleFont || 'font-sans',
                    ministryTitleColor: fbConfig.ministryTitleColor || '#ffffff',
                    ministrySubtitleColor: fbConfig.ministrySubtitleColor || '#f8fafc',
                    ministryTitleItalic: fbConfig.ministryTitleItalic || false,
                    ministrySubtitleItalic: fbConfig.ministrySubtitleItalic || false,
                    ministryTitleWeight: fbConfig.ministryTitleWeight || 'font-bold',
                    ministrySubtitleWeight: fbConfig.ministrySubtitleWeight || 'font-medium',
                    ministryTitleSize: fbConfig.ministryTitleSize || 40,
                    ministrySubtitleSize: fbConfig.ministrySubtitleSize || 18,
                    ministryHeight: fbConfig.ministryHeight || 'medium',
                    ministryOverlayOpacity: fbConfig.ministryOverlayOpacity || 40,
                    ministryBannerFit: fbConfig.ministryBannerFit || 'cover',
                    ministryBannerPosition: fbConfig.ministryBannerPosition || 50,
                    sundaySchoolTitle: fbConfig.sundaySchoolTitle || '',
                    sundaySchoolTitleEn: fbConfig.sundaySchoolTitleEn || '',
                    sundaySchoolSubtitle: fbConfig.sundaySchoolSubtitle || '',
                    sundaySchoolSubtitleEn: fbConfig.sundaySchoolSubtitleEn || '',
                    sundaySchoolDescription: fbConfig.sundaySchoolDescription || '',
                    sundaySchoolDescriptionEn: fbConfig.sundaySchoolDescriptionEn || '',

                    resourcesBanner: fbConfig.resourcesBanner || '',
                    resourcesTitle: fbConfig.resourcesTitle || '',
                    resourcesSubtitle: fbConfig.resourcesSubtitle || '',
                    resourcesTitleEn: fbConfig.resourcesTitleEn || '',
                    resourcesSubtitleEn: fbConfig.resourcesSubtitleEn || '',
                    resourcesTitleFont: fbConfig.resourcesTitleFont || 'font-sans',
                    resourcesSubtitleFont: fbConfig.resourcesSubtitleFont || 'font-sans',
                    resourcesTitleColor: fbConfig.resourcesTitleColor || '#ffffff',
                    resourcesSubtitleColor: fbConfig.resourcesSubtitleColor || '#f8fafc',
                    resourcesTitleItalic: fbConfig.resourcesTitleItalic || false,
                    resourcesSubtitleItalic: fbConfig.resourcesSubtitleItalic || false,
                    resourcesTitleWeight: fbConfig.resourcesTitleWeight || 'font-bold',
                    resourcesSubtitleWeight: fbConfig.resourcesSubtitleWeight || 'font-medium',
                    resourcesTitleSize: fbConfig.resourcesTitleSize || 40,
                    resourcesSubtitleSize: fbConfig.resourcesSubtitleSize || 18,
                    resourcesHeight: fbConfig.resourcesHeight || 'medium',
                    resourcesOverlayOpacity: fbConfig.resourcesOverlayOpacity || 40,
                    resourcesBannerFit: fbConfig.resourcesBannerFit || 'cover',
                    resourcesBannerPosition: fbConfig.resourcesBannerPosition || 50,

                    missionBanner: fbConfig.missionBanner || '',
                    missionTitle: fbConfig.missionTitle || '',
                    missionSubtitle: fbConfig.missionSubtitle || '',
                    missionTitleEn: fbConfig.missionTitleEn || '',
                    missionSubtitleEn: fbConfig.missionSubtitleEn || '',
                    missionTitleFont: fbConfig.missionTitleFont || 'font-sans',
                    missionSubtitleFont: fbConfig.missionSubtitleFont || 'font-sans',
                    missionTitleColor: fbConfig.missionTitleColor || '#ffffff',
                    missionSubtitleColor: fbConfig.missionSubtitleColor || '#f8fafc',
                    missionTitleItalic: fbConfig.missionTitleItalic || false,
                    missionSubtitleItalic: fbConfig.missionSubtitleItalic || false,
                    missionTitleWeight: fbConfig.missionTitleWeight || 'font-bold',
                    missionSubtitleWeight: fbConfig.missionSubtitleWeight || 'font-medium',
                    missionTitleSize: fbConfig.missionTitleSize || 40,
                    missionSubtitleSize: fbConfig.missionSubtitleSize || 18,
                    missionHeight: fbConfig.missionHeight || 'medium',
                    missionOverlayOpacity: fbConfig.missionOverlayOpacity || 40,
                    missionBannerFit: fbConfig.missionBannerFit || 'cover',
                    missionBannerPosition: fbConfig.missionBannerPosition || 50,

                    prayerBanner: fbConfig.prayerBanner || '',
                    prayerTitle: fbConfig.prayerTitle || '',
                    prayerSubtitle: fbConfig.prayerSubtitle || '',
                    prayerTitleEn: fbConfig.prayerTitleEn || '',
                    prayerSubtitleEn: fbConfig.prayerSubtitleEn || '',
                    prayerTitleFont: fbConfig.prayerTitleFont || 'font-sans',
                    prayerSubtitleFont: fbConfig.prayerSubtitleFont || 'font-sans',
                    prayerTitleColor: fbConfig.prayerTitleColor || '#ffffff',
                    prayerSubtitleColor: fbConfig.prayerSubtitleColor || '#f8fafc',
                    prayerTitleItalic: fbConfig.prayerTitleItalic || false,
                    prayerSubtitleItalic: fbConfig.prayerSubtitleItalic || false,
                    prayerTitleWeight: fbConfig.prayerTitleWeight || 'font-bold',
                    prayerSubtitleWeight: fbConfig.prayerSubtitleWeight || 'font-medium',
                    prayerTitleSize: fbConfig.prayerTitleSize || 40,
                    prayerSubtitleSize: fbConfig.prayerSubtitleSize || 18,
                    prayerHeight: fbConfig.prayerHeight || 'medium',
                    prayerOverlayOpacity: fbConfig.prayerOverlayOpacity || 40,
                    prayerBannerFit: fbConfig.prayerBannerFit || 'cover',
                    prayerBannerPosition: fbConfig.prayerBannerPosition || 50,

                    teeBanner: fbConfig.teeBanner || '',
                    teeTitle: fbConfig.teeTitle || '',
                    teeSubtitle: fbConfig.teeSubtitle || '',
                    teeTitleEn: fbConfig.teeTitleEn || '',
                    teeSubtitleEn: fbConfig.teeSubtitleEn || '',
                    teeTitleFont: fbConfig.teeTitleFont || 'font-sans',
                    teeSubtitleFont: fbConfig.teeSubtitleFont || 'font-sans',
                    teeTitleColor: fbConfig.teeTitleColor || '#ffffff',
                    teeSubtitleColor: fbConfig.teeSubtitleColor || '#f8fafc',
                    teeTitleItalic: fbConfig.teeTitleItalic || false,
                    teeSubtitleItalic: fbConfig.teeSubtitleItalic || false,
                    teeTitleWeight: fbConfig.teeTitleWeight || 'font-bold',
                    teeSubtitleWeight: fbConfig.teeSubtitleWeight || 'font-medium',
                    teeTitleSize: fbConfig.teeTitleSize || 40,
                    teeSubtitleSize: fbConfig.teeSubtitleSize || 18,
                    teeHeight: fbConfig.teeHeight || 'medium',
                    teeOverlayOpacity: fbConfig.teeOverlayOpacity || 40,
                    teeBannerFit: fbConfig.teeBannerFit || 'cover',
                    teeBannerPosition: fbConfig.teeBannerPosition || 50,

                    teamBanner: fbConfig.teamBanner || '',
                    teamTitle: fbConfig.teamTitle || '',
                    teamSubtitle: fbConfig.teamSubtitle || '',
                    teamTitleEn: fbConfig.teamTitleEn || '',
                    teamSubtitleEn: fbConfig.teamSubtitleEn || '',
                    teamTitleFont: fbConfig.teamTitleFont || 'font-sans',
                    teamSubtitleFont: fbConfig.teamSubtitleFont || 'font-sans',
                    teamTitleColor: fbConfig.teamTitleColor || '#ffffff',
                    teamSubtitleColor: fbConfig.teamSubtitleColor || '#f8fafc',
                    teamTitleItalic: fbConfig.teamTitleItalic || false,
                    teamSubtitleItalic: fbConfig.teamSubtitleItalic || false,
                    teamTitleWeight: fbConfig.teamTitleWeight || 'font-bold',
                    teamSubtitleWeight: fbConfig.teamSubtitleWeight || 'font-medium',
                    teamTitleSize: fbConfig.teamTitleSize || 40,
                    teamSubtitleSize: fbConfig.teamSubtitleSize || 18,
                    teamHeight: fbConfig.teamHeight || 'medium',
                    teamOverlayOpacity: fbConfig.teamOverlayOpacity || 40,
                    teamBannerFit: fbConfig.teamBannerFit || 'cover',
                    teamBannerPosition: fbConfig.teamBannerPosition || 50,

                    bibleBanner: fbConfig.bibleBanner || '',
                    bibleTitle: fbConfig.bibleTitle || '',
                    bibleSubtitle: fbConfig.bibleSubtitle || '',
                    bibleTitleEn: fbConfig.bibleTitleEn || '',
                    bibleSubtitleEn: fbConfig.bibleSubtitleEn || '',
                    bibleTitleFont: fbConfig.bibleTitleFont || 'font-sans',
                    bibleSubtitleFont: fbConfig.bibleSubtitleFont || 'font-sans',
                    bibleTitleColor: fbConfig.bibleTitleColor || '#ffffff',
                    bibleSubtitleColor: fbConfig.bibleSubtitleColor || '#f8fafc',
                    bibleTitleItalic: fbConfig.bibleTitleItalic || false,
                    bibleSubtitleItalic: fbConfig.bibleSubtitleItalic || false,
                    bibleTitleWeight: fbConfig.bibleTitleWeight || 'font-bold',
                    bibleSubtitleWeight: fbConfig.bibleSubtitleWeight || 'font-medium',
                    bibleTitleSize: fbConfig.bibleTitleSize || 40,
                    bibleSubtitleSize: fbConfig.bibleSubtitleSize || 18,
                    bibleHeight: fbConfig.bibleHeight || 'medium',
                    bibleOverlayOpacity: fbConfig.bibleOverlayOpacity || 40,
                    bibleBannerFit: fbConfig.bibleBannerFit || 'cover',
                    bibleBannerPosition: fbConfig.bibleBannerPosition || 50,

                    ministryItems: (fbConfig.ministryItems && fbConfig.ministryItems.length > 0) ? fbConfig.ministryItems : churchData.ministries.map(m => ({
                        ...m,
                        detail: m.id === 'tsc' ?
                            "[교육 목표]\n하나님을 알고, 하나님을 사랑하며, 하나님을 닮아가는 어린이\n\n[주요 활동]\n- 통합 예배: 부모님과 함께 드리는 예배를 통해 경외감을 배웁니다.\n- 분반 공부: 연령별 맞춤 성경 공부로 말씀의 기초를 다집니다.\n- 절기 행사: 부활절, 추수감사절, 성탄절 등 기독교 문화를 체험합니다.\n\nTSC는 우리 아이들이 세상의 빛과 소금으로 자라나도록 기도와 사랑으로 양육합니다." :
                            "[교육 비전]\n복음으로 무장하여 세상을 변화시키는 차세대 리더\n\n[주요 활동]\n- 열린 예배: 청소년들의 눈높이에 맞춘 찬양과 말씀 선포\n- 소그룹 나눔: 고민을 나누고 서로 중보하며 믿음의 우정을 쌓습니다.\n- 비전 트립: 수련회와 탐방을 통해 더 넓은 세상을 경험하고 비전을 찾습니다.\n\nTSY는 혼자가 아닌 '함께'의 가치를 배우며 믿음의 여정을 걸어가는 공동체입니다."
                    })),
                    teamMinistryItems: (fbConfig.teamMinistryItems && fbConfig.teamMinistryItems.length > 0) ? fbConfig.teamMinistryItems : churchData.team_ministries || [],

                    // Prayer Items
                    prayerIntroImage: fbConfig.prayerIntroImage || '',
                    prayerRequestImage: fbConfig.prayerRequestImage || '',
                    prayerCommonTopics: fbConfig.prayerCommonTopics || '',
                    prayerPastorTopics: fbConfig.prayerPastorTopics || '',
                    prayerChurchTopics: fbConfig.prayerChurchTopics || '',
                    prayerChurchTopics2026: fbConfig.prayerChurchTopics2026 || '',
                    prayerTopicsTitle: fbConfig.prayerTopicsTitle || '',
                    prayerTopicsSubtitle: fbConfig.prayerTopicsSubtitle || '',
                    prayerCoreValues: fbConfig.prayerCoreValues || '',
                    prayerGoals: fbConfig.prayerGoals || '',
                    prayerHours: fbConfig.prayerHours || '',

                    // EmailJS Config
                    emailjsServiceId: fbConfig.emailjsServiceId || '',
                    emailjsTemplateId: fbConfig.emailjsTemplateId || '',
                    emailjsPublicKey: fbConfig.emailjsPublicKey || '',
                    emailjsReceivers: fbConfig.emailjsReceivers || '',

                    // Bible Study curriculum images
                    bibleStep1Image: fbConfig.bibleStep1Image || '',
                    bibleStep2Image: fbConfig.bibleStep2Image || '',
                    bibleStep3Image: fbConfig.bibleStep3Image || '',
                    bibleStep4Image: fbConfig.bibleStep4Image || '',
                    bibleGuideTitle: fbConfig.bibleGuideTitle || '',
                    bibleGuideTitleEn: fbConfig.bibleGuideTitleEn || '',
                    bibleGuideTime: fbConfig.bibleGuideTime || '',
                    bibleGuideTimeEn: fbConfig.bibleGuideTimeEn || '',
                    bibleGuideMaterial: fbConfig.bibleGuideMaterial || '',
                    bibleGuideMaterialEn: fbConfig.bibleGuideMaterialEn || '',
                    bibleGuideMethod: fbConfig.bibleGuideMethod || '',
                    bibleGuideMethodEn: fbConfig.bibleGuideMethodEn || '',

                    // English fields for general items
                    aboutTitleEn: fbConfig.aboutTitleEn || '', aboutSubtitleEn: fbConfig.aboutSubtitleEn || '',
                    newsTitleEn: fbConfig.newsTitleEn || '', newsSubtitleEn: fbConfig.newsSubtitleEn || '',
                    ministryTitleEn: fbConfig.ministryTitleEn || '', ministrySubtitleEn: fbConfig.ministrySubtitleEn || '',
                    prayerTopicsTitleEn: fbConfig.prayerTopicsTitleEn || '', prayerTopicsSubtitleEn: fbConfig.prayerTopicsSubtitleEn || '',

                    prayerCoreValuesTitle: fbConfig.prayerCoreValuesTitle || '',
                    prayerCoreValuesTitleEn: fbConfig.prayerCoreValuesTitleEn || '',
                    prayerGoalsTitle: fbConfig.prayerGoalsTitle || '',
                    prayerGoalsTitleEn: fbConfig.prayerGoalsTitleEn || '',
                    prayerHoursTitle: fbConfig.prayerHoursTitle || '',
                    prayerHoursTitleEn: fbConfig.prayerHoursTitleEn || '',
                    prayerCoreValuesEn: fbConfig.prayerCoreValuesEn || '',
                    prayerGoalsEn: fbConfig.prayerGoalsEn || '',
                    prayerHoursEn: fbConfig.prayerHoursEn || '',
                    prayerPastorTopicsEn: fbConfig.prayerPastorTopicsEn || '',
                    prayerChurchTopicsEn: fbConfig.prayerChurchTopicsEn || '',
                    prayerChurchTopics2026En: fbConfig.prayerChurchTopics2026En || '',

                    // Pastor fields
                    pastorName: fbConfig.pastor?.name || '',
                    pastorNameEn: fbConfig.pastor?.nameEn || '',
                    pastorRole: fbConfig.pastor?.role || '',
                    pastorRoleEn: fbConfig.pastor?.roleEn || '',
                    pastorGreeting: fbConfig.pastor?.greeting || '',
                    pastorGreetingEn: fbConfig.pastor?.greetingEn || '',
                    pastorHistory: Array.isArray(fbConfig.pastor?.history) ? fbConfig.pastor.history.join('\n') : (fbConfig.pastor?.history || ''),
                    pastorHistoryEn: Array.isArray(fbConfig.pastor?.historyEn) ? fbConfig.pastor.historyEn.join('\n') : (fbConfig.pastor?.historyEn || ''),
                    prayerCommonTopicsEn: fbConfig.prayerCommonTopicsEn || '',
                    showNoticePopup: fbConfig.showNoticePopup !== false,

                    // Mission Content mapping with original design fallbacks
                    missionHeroTitle: fbConfig.missionHeroTitle || "파푸아뉴기니 카니누와 종족 성경번역",
                    missionHeroTitleEn: fbConfig.missionHeroTitleEn || "Bible Translation for Kaninuwa Tribe, Papua New Guinea",
                    missionHeroMissionaries: fbConfig.missionHeroMissionaries || "박요섭, 조선향 선교사",
                    missionHeroMissionariesEn: fbConfig.missionHeroMissionariesEn || "Missionaries Yosep Park, Seonhyang Cho",
                    missionHeroOrg: fbConfig.missionHeroOrg || "Wycliffe",
                    missionHeroOrgEn: fbConfig.missionHeroOrgEn || "Wycliffe",

                    missionJourneyStep1Country: fbConfig.missionJourneyStep1Country || "대한민국 (South Korea)",
                    missionJourneyStep1CountryEn: fbConfig.missionJourneyStep1CountryEn || "South Korea",
                    missionJourneyStep1Desc: fbConfig.missionJourneyStep1Desc || "부르심과 파송",
                    missionJourneyStep1DescEn: fbConfig.missionJourneyStep1DescEn || "Calling and Sending",
                    missionJourneyStep2Country: fbConfig.missionJourneyStep2Country || "캐나다 (Canada)",
                    missionJourneyStep2CountryEn: fbConfig.missionJourneyStep2CountryEn || "Canada",
                    missionJourneyStep2Desc: fbConfig.missionJourneyStep2Desc || "훈련과 준비",
                    missionJourneyStep2DescEn: fbConfig.missionJourneyStep2DescEn || "Training and Preparation",
                    missionJourneyStep3Country: fbConfig.missionJourneyStep3Country || "파푸아뉴기니 (Papua New Guinea)",
                    missionJourneyStep3CountryEn: fbConfig.missionJourneyStep3CountryEn || "Papua New Guinea",
                    missionJourneyStep3Desc: fbConfig.missionJourneyStep3Desc || "카니누와 종족 마을 (840 부족 중 하나)",
                    missionJourneyStep3DescEn: fbConfig.missionJourneyStep3DescEn || "Kaninuwa Tribe (One of 840 tribes)",

                    missionMilestone1Date: fbConfig.missionMilestone1Date || "2016. 11. 18",
                    missionMilestone1Title: fbConfig.missionMilestone1Title || "카니누와어 미니성경 봉헌",
                    missionMilestone1TitleEn: fbConfig.missionMilestone1TitleEn || "Kaninuwa Mini Bible Dedication",
                    missionMilestone1Desc: fbConfig.missionMilestone1Desc || "마가복음, 사도행전, 요나서, 창세기와 출애굽기 일부",
                    missionMilestone1DescEn: fbConfig.missionMilestone1DescEn || "Gospel of Mark, Acts, Jonah, parts of Genesis and Exodus",
                    missionMilestone1Theme: fbConfig.missionMilestone1Theme || "Serving the LORD through sacrifice for his word.",
                    missionMilestone1ThemeEn: fbConfig.missionMilestone1ThemeEn || "Serving the LORD through sacrifice for his word.",

                    missionMilestone2Date: fbConfig.missionMilestone2Date || "2025. 04. 02",
                    missionMilestone2Title: fbConfig.missionMilestone2Title || "카니누와어 구약파노라마 성경 봉헌",
                    missionMilestone2TitleEn: fbConfig.missionMilestone2TitleEn || "Kaninuwa Old Testament Panorama Bible Dedication",
                    missionMilestone2Desc: fbConfig.missionMilestone2Desc || "하나님의 구원 역사가 담긴 구약의 파노라마가 그들의 언어로 전달되었습니다.",
                    missionMilestone2DescEn: fbConfig.missionMilestone2DescEn || "The panorama of the Old Testament containing God's history of salvation was delivered in their language.",
                    missionMilestone2Theme: fbConfig.missionMilestone2Theme || "빛과 소망의 말씀",
                    missionMilestone2ThemeEn: fbConfig.missionMilestone2ThemeEn || "Word of Light and Hope",

                    missionFruitsSubtitle: fbConfig.missionFruitsSubtitle || "자문 점검을 받을 때마다 긴장되지만, 마태복음, 마가복음, 누가복음, 요한복음, 사도행전... 카나누와어로 차례 번역하고 수정했습니다.",
                    missionFruitsSubtitleEn: fbConfig.missionFruitsSubtitleEn || "We are nervous every time we get consultant checks, but Matthew, Mark, Luke, John, Acts... were sequentially translated and revised into Kaninuwa.",

                    missionFruit1Title: fbConfig.missionFruit1Title || "01 번역 사역의 열매 - 말씀을 전하는 기쁨",
                    missionFruit1TitleEn: fbConfig.missionFruit1TitleEn || "01 Fruit of translation - Joy of sharing the Word",
                    missionFruit1Desc: fbConfig.missionFruit1Desc || "카니누와 번역이 마무리 단계에 이르렀습니다. 하루 종일 영어로 답한 원고를 타이핑하는 필로미나, 저녁마다 남아 수정 작업을 한 레비와 사이몬, 더위 속에서 요리하느라 수고한 루디, 그리고 저희 부부까지 - 모두가 하나 되어 하나님의 은혜와 능력을 경험했습니다. 앞으로도 번역, 수정, 점검의 모든 과정에 기도로 응원해 주시고, 하나님의 때에 기쁨으로 함께 맛볼 수 있기를 바랍니다.",
                    missionFruit1DescEn: fbConfig.missionFruit1DescEn || "Kaninuwa translation has reached its final stages. Philomena typing the manuscript all day in English, Levi and Simon staying every evening to revise, Rudy cooking in the heat, and our couple - everyone became one and experienced God's grace and power. Please support us with prayers for the translation, revision, and checking process, hoping to joyfully taste it together in God's timing.",

                    missionFruit2Title: fbConfig.missionFruit2Title || "02 카나누와 말씀이 74%까지!",
                    missionFruit2TitleEn: fbConfig.missionFruit2TitleEn || "02 Kaninuwa Word up to 74%!",
                    missionFruit2Desc: fbConfig.missionFruit2Desc || "지금까지 카나누와 신약성경의 74%를 점검받았습니다. 앞으로도 번역, 수정, 점검 등 모든 과정에 기도로 응원해 주시고, 하나님의 때에 말씀을 온전히 전할 수 있기를 바랍니다.",
                    missionFruit2DescEn: fbConfig.missionFruit2DescEn || "So far, 74% of the Kaninuwa New Testament has been checked. Please support us with prayers for all processes including translation, revision, and checking, hoping to fully deliver the Word in God's timing.",

                    missionFruit3Title: fbConfig.missionFruit3Title || "03 아이들의 선물, 그리고 사랑의 손길",
                    missionFruit3TitleEn: fbConfig.missionFruit3TitleEn || "03 Gifts for children, and hands of love",
                    missionFruit3Desc: fbConfig.missionFruit3Desc || "카니누와 아이들에게 줄 책가방 선물을 받았습니다! 멈추지 않고 보내주신 사랑의 손길 덕분에 많은 아이에게 기쁨이 전해졌습니다. 아이들이 예수님의 사랑을 경험하고 서로 사랑하며 건강하고 지혜롭게 자라도록 기도해 주세요.",
                    missionFruit3DescEn: fbConfig.missionFruit3DescEn || "We received school bags as gifts for the Kaninuwa children! Thanks to the unceasing hands of love sent to us, joy was delivered to many children. Please pray that the children experience Jesus' love, love one another, and grow healthy and wise.",

                    missionPrayer1: fbConfig.missionPrayer1 !== undefined ? fbConfig.missionPrayer1 : "파푸아뉴기니 비자 발급이 순조롭게 진행되어 8월에는 세 명의 번역자들과 직접 만나 사역할 수 있도록",
                    missionPrayer1En: fbConfig.missionPrayer1En !== undefined ? fbConfig.missionPrayer1En : "That the Papua New Guinea visa issuance proceeds smoothly so that we can directly meet and minister with the three translators in August.",
                    missionPrayer2: fbConfig.missionPrayer2 !== undefined ? fbConfig.missionPrayer2 : "카니누와 종족 마을에서 6월 28일부터 7월 3일까지 청소년과 청년을 위한 지방회 연합 부흥회가 있습니다. 이곳에서 선포되는 말씀을 통해 회개의 역사가 있도록, 참가한 자들의 삶에 변화가 있도록",
                    missionPrayer2En: fbConfig.missionPrayer2En !== undefined ? fbConfig.missionPrayer2En : "There is a joint district revival for youth and young adults in the Kaninuwa tribe village from June 28 to July 3. That through the proclaimed Word there will be a history of repentance, and changes in the lives of the attendees.",
                    missionPrayer3: fbConfig.missionPrayer3 !== undefined ? fbConfig.missionPrayer3 : "마을에서 요한복음, 요한1,2,3서와 계시록의 최종통독을 하는데 은혜 가운데 진행되도록",
                    missionPrayer3En: fbConfig.missionPrayer3En !== undefined ? fbConfig.missionPrayer3En : "That the final reading of the Gospel of John, 1,2,3 John, and Revelation in the village proceeds smoothly in grace.",
                    missionPrayer4: fbConfig.missionPrayer4 !== undefined ? fbConfig.missionPrayer4 : "번역자인 잭 형제가 알로타우로 나와 병원에서 진찰받으려고 하는데 복통의 원인을 정확히 알고 치료받을 수 있도록",
                    missionPrayer4En: fbConfig.missionPrayer4En !== undefined ? fbConfig.missionPrayer4En : "That brother Jack, a translator, who is coming to Alotau to be examined at the hospital, will find the exact cause of his stomach pain and receive proper treatment.",

                    // Redesigned Mission Sections mapping
                    missionSec2Title: fbConfig.missionSec2Title || "모든 사람이 자신의 언어로 하나님을 만나도록",
                    missionSec2TitleEn: fbConfig.missionSec2TitleEn || "So Everyone Can Meet God in Their Own Language",
                    missionSec2Content: fbConfig.missionSec2Content || "1942년, 위클리프 성경번역선교회는 한 질문에서 시작되었습니다.\n\n\"당신의 하나님이 전능하시다면 왜 우리말로 말씀하지 않으시나요?\"\n\n과테말라에서 선교하던 카메룬 타운센드는 이 질문을 통해 하나님의 말씀은 모든 사람이 자신의 '마음의 언어(Heart Language)' 로 들어야 한다는 비전을 품게 되었습니다.\n\n그 이후 위클리프 성경번역선교회는 세계 수천 개 언어의 성경 번역을 위해 헌신해 왔으며, 지금도 수많은 번역가와 선교사들이 복음을 전하고 있습니다.\n\n복음은 번역되는 것이 아니라, 사람들의 마음에 전해지는 것입니다.",
                    missionSec2ContentEn: fbConfig.missionSec2ContentEn || "In 1942, Wycliffe Bible Translators began with one question:\n\n\"If your God is all-powerful, why doesn't He speak in our language?\"\n\nCameron Townsend, who was serving as a missionary in Guatemala, came to realize through this question that everyone must hear God's word in their own 'heart language.' Since then, Wycliffe has dedicated itself to translating the Bible into thousands of languages, and today many translators and missionaries continue to spread the Gospel. The Gospel is not just translated; it is delivered to people's hearts.",
                    missionSec2Image: fbConfig.missionSec2Image || "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6",

                    missionSec3Title: fbConfig.missionSec3Title || "인구 600명의 작은 종족, 하나님의 큰 계획",
                    missionSec3TitleEn: fbConfig.missionSec3TitleEn || "A Small Tribe of 600 People, God's Big Plan",
                    missionSec3Content: fbConfig.missionSec3Content || "카니누와(Kaninuwa)는 파푸아뉴기니 굿이너프섬 북부에 살아가는 약 600명의 소수민족입니다.\n\n1960년대 처음 복음을 접했지만 아직도 자신들의 언어로 된 성경이 없어 여러 언어를 섞어 예배를 드리고 있습니다.\n\n성경이 자신의 언어로 없기 때문에 하나님의 말씀을 깊이 이해하기 어려운 현실 가운데 있습니다.\n\n우리 교회는 카니누와 성경 번역 사역을 통해 그들이 자신의 언어로 하나님의 말씀을 읽고, 복음을 더욱 분명하게 이해하도록 함께 동역하고 있습니다.",
                    missionSec3ContentEn: fbConfig.missionSec3ContentEn || "Kaninuwa is a small ethnic group of about 600 people living in the northern part of Goodenough Island, Papua New Guinea. Although they first heard the Gospel in the 1960s, they still do not have a Bible in their own language, so they worship using a mixture of languages. Without the Bible in their own language, it is difficult to deeply understand God's word. Our church is working together with them through the Kaninuwa Bible translation ministry so that they can read God's word in their own language and understand the Gospel more clearly.",
                    missionSec3Image: fbConfig.missionSec3Image || "https://images.unsplash.com/photo-1542810634-71277d95dcbb",
                    missionSec3Activity1: fbConfig.missionSec3Activity1 || "카니누와어 성경 번역",
                    missionSec3Activity1En: fbConfig.missionSec3Activity1En || "Kaninuwa Bible Translation",
                    missionSec3Activity2: fbConfig.missionSec3Activity2 || "번역 검수 및 수정",
                    missionSec3Activity2En: fbConfig.missionSec3Activity2En || "Translation Checking & Editing",
                    missionSec3Activity3: fbConfig.missionSec3Activity3 || "현지 교회 협력",
                    missionSec3Activity3En: fbConfig.missionSec3Activity3En || "Local Church Cooperation",
                    missionSec3Activity4: fbConfig.missionSec3Activity4 || "성경 교육 지원",
                    missionSec3Activity4En: fbConfig.missionSec3Activity4En || "Bible Education Support",

                    missionSec4Title: fbConfig.missionSec4Title || "함께 만들어 가는 하나님의 말씀",
                    missionSec4TitleEn: fbConfig.missionSec4TitleEn || "The Word of God Created Together",
                    missionSec4Content: fbConfig.missionSec4Content || "성경 번역은 한 사람의 작업이 아닙니다.\n\n원어 연구와 번역, 검수, 신학적 검토, 현지 언어 확인, 반복되는 수정 과정을 거쳐 한 절 한 절이 완성됩니다.\n\n현지 번역가와 언어학자, 교회 지도자 그리고 전 세계의 기도와 후원이 함께할 때 하나님의 말씀이 새로운 언어로 태어납니다.\n\n우리 교회도 이 귀한 사역에 함께 동참하며 카니누와어 성경 번역을 지속적으로 후원하고 있습니다.",
                    missionSec4ContentEn: fbConfig.missionSec4ContentEn || "Bible translation is not a one-person job. Each verse is completed through original language study, translation, checking, theological review, local language confirmation, and repeated revision processes. When local translators, linguists, church leaders, and prayers and support from around the world come together, God's word is born in a new language. Our church is also participating in this precious ministry and continuously sponsoring the Kaninuwa Bible translation.",
                    missionSec4Image: fbConfig.missionSec4Image || "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846",

                    missionSec5Title: fbConfig.missionSec5Title || "복음은 사람을 살리고 공동체를 세웁니다.",
                    missionSec5TitleEn: fbConfig.missionSec5TitleEn || "The Gospel Saves People and Builds Communities",
                    missionSec5Content: fbConfig.missionSec5Content || "성경 번역은 단순히 책을 만드는 일이 아닙니다.\n\n현지 어린이들을 위한 교육과 사랑의 나눔, 교회를 세우는 사역, 그리고 번역자들의 삶을 함께 돌보는 일까지 복음은 사람들의 삶 속에서 이어지고 있습니다.\n\n카니누와 아이들에게는 배움의 기회가 되고,\n가정에는 소망이 되며,\n지역교회에는 믿음의 기초가 됩니다.\n\n우리는 앞으로도 하나님의 사랑이 카니누와 공동체에 더욱 깊이 전해지도록 함께 기도하며 동역하겠습니다.",
                    missionSec5ContentEn: fbConfig.missionSec5ContentEn || "Bible translation is not simply making a book. From education and sharing of love for local children to building churches and caring for the lives of translators together, the Gospel continues in people's lives. It becomes an opportunity for learning for Kaninuwa children, hope for families, and a foundation of faith for local churches. We will continue to pray and partner together so that God's love is delivered more deeply to the Kaninuwa community.",
                    missionSec5Image: fbConfig.missionSec5Image || "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c",

                    missionVideoUrl: fbConfig.missionVideoUrl || "https://drive.google.com/file/d/1ARNc6I9ccAIsRKUA3CWjbkOvIAcLG27b/view?usp=sharing",
                    missionVideoTitle: fbConfig.missionVideoTitle || "선교지에서 온 소식",
                    missionVideoTitleEn: fbConfig.missionVideoTitleEn || "News from the Mission Field",
                    missionVideoDesc: fbConfig.missionVideoDesc || "지난 크리스마스에 파푸아뉴기니 카니누와 선교지에서 선교사님이 직접 전해오신 생생한 선교지 소식입니다.",
                    missionVideoDescEn: fbConfig.missionVideoDescEn || "A video update from our missionaries serving in the Kaninuwa mission field in Papua New Guinea, shared with us last Christmas.",
                }));
                setColumns(fbColumns || []);
                if (fbConfig.staff) {
                    setStaffList(fbConfig.staff);
                } else {
                    // Fallback to initial data with IDs
                    const initialStaff = (churchData.intro.staff || []).map((s, i) => ({ ...s, id: `init_${i}` }));
                    setStaffList(initialStaff);
                }
            } else {
                const initialStaff = (churchData.intro.staff || []).map((s, i) => ({ ...s, id: `init_${i}` }));
                setStaffList(initialStaff);
            }
        } catch (error) {
            console.error("Failed to load data:", error);
            if (isMounted) alert(`데이터 로딩 중 오류가 발생했습니다: ${error.message}`);
            if (isMounted) setIsFirebaseConfigured(false);
            if (isMounted) setSermons(sermonsInitialData);
            if (isMounted) setBulletins(bulletinsInitialData);
            if (isMounted) setGallery([]);
            if (isMounted) setColumns([]);
            if (isMounted) setCalendarEvents([]);
        }
        if (isMounted) setIsLoading(false);
    };

    // Subscribe to users only when user manager tab is open
    useEffect(() => {
        let unsubscribe = null;
        if (activeTab === 'users') {
            unsubscribe = dbService.subscribeToUsers((list) => {
                setUsersList(list);
            });
        }
        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [activeTab]);

    const handleTogglePath = (path) => {
        setSelectedPaths(prev => {
            if (prev.includes(path)) {
                return prev.filter(p => p !== path);
            } else {
                return [...prev, path];
            }
        });
    };

    const handleSaveProtectedPaths = async () => {
        setIsLoading(true);
        try {
            await dbService.updateSiteConfig({
                ...siteConfig,
                protectedPaths: selectedPaths
            });
            alert('멤버십 전용 메뉴 설정이 저장되었습니다!');
        } catch (err) {
            console.error(err);
            alert('설정 저장 중 오류가 발생했습니다: ' + err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogin = (e) => {
        e.preventDefault();
        if (username === 'admin' && password === 'sent1234') {
            setIsLoggedIn(true);
            setError('');
        } else {
            setError('아이디 또는 비밀번호가 올바르지 않습니다.');
        }
    };

    const extractYoutubeId = (url) => {
        if (!url || typeof url !== 'string') return url;
        const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|live|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
        return match ? match[1] : url;
    };


    const handleMoveNotice = async (index, direction) => {
        if (isLoading) return;
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= notices.length) return;

        setIsLoading(true);
        try {
            const newItems = [...notices];
            // Swap items in the array
            [newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]];

            // Assign order values to all items based on their new visual position
            // Higher order = appears first (descending sort)
            const updates = newItems.map((item, idx) => ({
                id: item.id,
                order: newItems.length - idx
            }));

            // Optimistic update
            newItems.forEach((item, idx) => {
                item.order = newItems.length - idx;
            });
            setNotices(newItems);

            // Save to DB
            await dbService.updateNoticesOrder(updates);

        } catch (error) {
            console.error("Error reordering notices:", error);
            alert("순서 변경 중 오류가 발생했습니다.");
            loadData(); // Revert on error
        } finally {
            setIsLoading(false);
        }
    };

    const handleStaffSubmit = async (e) => {
        if (e) e.preventDefault();
        setIsLoading(true);

        // Fresh timeout helper
        const createTimeout = (ms = 3600000) => new Promise((_, reject) => 
            setTimeout(() => reject(new Error('TIMEOUT')), ms)
        );

        try {
            let finalPhotoUrl = formData.staffPhotoUrl || '';

            if (editingId && !staffFile && !formData.staffPhotoUrl) {
                const existingStaff = staffList.find(s => s.id === editingId);
                finalPhotoUrl = existingStaff?.image || '';
            }

            if (staffFile) {
                // No timeout for direct uploads
                const uploadedUrl = await dbService.uploadFile(staffFile, 'staff_photos');
                // Only update if upload returned a valid string
                if (uploadedUrl && typeof uploadedUrl === 'string' && uploadedUrl.length > 10) {
                    finalPhotoUrl = uploadedUrl;
                } else {
                    console.error("Upload failed or returned invalid URL");
                    // Keep existing if upload fails? Or alert?
                    // For now, if we had an existing one, keep it.
                    if (editingId) {
                        const existingStaff = staffList.find(s => s.id === editingId);
                        if (existingStaff?.image) finalPhotoUrl = existingStaff.image;
                    }
                }
            } else if (formData.staffPhotoUrl) {
                finalPhotoUrl = dbService.formatDriveImage(formData.staffPhotoUrl);
            }

            let newStaffList;
            if (editingId) {
                newStaffList = staffList.map(s => s.id === editingId ? {
                    ...s,
                    name: formData.staffName,
                    englishName: formData.staffEnglishName,
                    role: formData.staffRole,
                    englishRole: formData.staffEnglishRole || '',
                    email: formData.staffEmail,
                    historyEn: formData.staffHistoryEn || '',
                    image: finalPhotoUrl
                } : s);
            } else {
                const newStaffMember = {
                    id: Date.now(),
                    name: formData.staffName,
                    englishName: formData.staffEnglishName,
                    role: formData.staffRole,
                    englishRole: formData.staffEnglishRole || '',
                    email: formData.staffEmail,
                    historyEn: formData.staffHistoryEn || '',
                    image: finalPhotoUrl
                };
                newStaffList = [...staffList, newStaffMember];
            }

            // alert(`[디버깅 리포트]...`); // Alert removed for production

            await Promise.race([dbService.updateSiteConfig({ ...siteConfig, staff: newStaffList }), createTimeout()]);
            setStaffList(newStaffList);
            setSiteConfig(prev => ({ ...prev, staff: newStaffList }));

            setShowAddForm(false);
            setEditingId(null);
            setStaffFile(null);
            setFormData({
                ...formData,
                staffName: '', staffRole: '', staffEmail: '', staffPhotoUrl: '', staffEnglishName: '', staffEnglishRole: '', staffHistoryEn: ''
            });
            alert('성공적으로 저장되었습니다!');
        } catch (err) {
            console.error(err);
            alert('저장 중 오류가 발생했습니다: ' + (err.message || '알 수 없는 오류'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleSortByDate = async (list, setList, collectionName) => {
        if (isLoading) return;
        if (!window.confirm("모든 수동 순서를 초기화하고 최신 날짜순으로 정렬하시겠습니까?")) return;

        setIsLoading(true);
        try {
            // 1. Sort the current local list by date descending
            const sortedList = [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

            // 2. Assign new orderIndex
            const updatedList = sortedList.map((item, idx) => ({
                ...item,
                orderIndex: idx
            }));

            // 3. Update UI
            setList(updatedList);

            // 4. Save to Firestore (filter out items without IDs just in case)
            const itemsToUpdate = updatedList.filter(item => item.id);
            await dbService.updateOrder(collectionName, itemsToUpdate);

            alert("최신순으로 정렬되었습니다.");
        } catch (error) {
            console.error("Sort by date failed:", error);
            alert("정렬 저장에 실패했습니다.");
            loadData();
        } finally {
            setIsLoading(false);
        }
    };

    const handleMoveItem = async (index, direction, collectionName) => {
        if (isLoading) return;

        // Use functional state updates to avoid stale list closures
        let listSetter;
        let currentList;

        if (collectionName === 'sermons') { listSetter = setSermons; currentList = sermons; }
        else if (collectionName === 'bulletins') { listSetter = setBulletins; currentList = bulletins; }
        else if (collectionName === 'columns') { listSetter = setColumns; currentList = columns; }
        else return;

        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= currentList.length) return;

        const newList = [...currentList];
        [newList[index], newList[newIndex]] = [newList[newIndex], newList[index]];

        // Re-assign orderIndex
        const updatedList = newList.map((item, idx) => ({
            ...item,
            orderIndex: idx
        }));

        // Update local state immediately
        listSetter(updatedList);

        try {
            const itemsToUpdate = updatedList.filter(item => item.id);
            if (itemsToUpdate.length > 0) {
                await dbService.updateOrder(collectionName, itemsToUpdate);
            }
        } catch (error) {
            console.error("Proposed order update failed, reverting", error);
            loadData();
            alert("순서 변경 저장에 실패했습니다.");
        }
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Fresh timeout helper to prevent shared timeout issues across multiple sequential operations
        const createTimeout = (ms = 3600000) => new Promise((_, reject) => 
            setTimeout(() => reject(new Error('TIMEOUT')), ms)
        );

        try {
            let savedItem;

            if (activeTab === 'sermons') {
                const vidId = extractYoutubeId(formData.youtubeId);
                const sermonData = {
                    title: formData.title,
                    titleEn: formData.titleEn || '',
                    preacher: formData.preacher,
                    preacherEn: formData.preacherEn || '',
                    date: formData.date,
                    youtubeId: vidId,
                    thumbnail: `https://img.youtube.com/vi/${vidId}/hqdefault.jpg`,
                    link: formData.link || ''
                };

                if (editingId) {
                    savedItem = await Promise.race([dbService.updateSermon(editingId, sermonData), createTimeout()]);
                    setSermons(sermons.map(s => s.id === editingId ? savedItem : s));
                } else {
                    // For new items, assign orderIndex 0 to bring to top
                    savedItem = await Promise.race([dbService.addSermon({ ...sermonData, orderIndex: 0 }), createTimeout()]);
                    setSermons([savedItem, ...sermons]);
                }
            } else if (activeTab === 'bulletins') {
                let finalFileUrl = formData.fileUrl;
                let finalFileUrl2 = formData.fileUrl2;

                if (file) {
                    // No timeout for direct uploads to allow large files
                    finalFileUrl = await dbService.uploadFile(file, 'bulletins');
                } else if (finalFileUrl) {
                    finalFileUrl = dbService.formatDriveLink(finalFileUrl);
                }

                if (file2) {
                    // No timeout for direct uploads
                    finalFileUrl2 = await dbService.uploadFile(file2, 'bulletins');
                } else if (finalFileUrl2) {
                    finalFileUrl2 = dbService.formatDriveLink(finalFileUrl2);
                }

                const bulletinData = {
                    title: formData.title,
                    titleEn: formData.titleEn || '',
                    date: formData.date,
                    fileUrl: finalFileUrl,
                    fileUrl2: finalFileUrl2
                };

                if (editingId) {
                    savedItem = await Promise.race([dbService.updateBulletin(editingId, bulletinData), createTimeout()]);
                    setBulletins(bulletins.map(b => b.id === editingId ? savedItem : b));
                } else {
                    // For bulletins, we use strict date sorting (newest first).
                    savedItem = await Promise.race([dbService.addBulletin(bulletinData), createTimeout()]);
                    setBulletins([savedItem, ...bulletins]);
                }
            } else if (activeTab === 'gallery') {
                let batchThumbnailUrl = formData.thumbnailUrl || '';
                if (thumbnailFile) {
                    // No timeout for direct uploads
                    batchThumbnailUrl = await dbService.uploadFile(thumbnailFile, 'gallery_thumbnails');
                }

                const processGalleryItem = async (singleFile, singleUrl, index = 0) => {
                    let finalUrl = singleUrl || '';
                    let detectedType = formData.type;
                    let finalThumbnailUrl = batchThumbnailUrl;
                    
                    if (singleFile) {
                        // No timeout for direct uploads
                        finalUrl = await dbService.uploadFile(singleFile, 'gallery');
                        if (singleFile.type.startsWith('video/')) detectedType = 'video';
                        else if (singleFile.type.startsWith('audio/')) detectedType = 'audio';
                        else detectedType = 'image';
                    } else if (finalUrl) {
                        // Better detection for Drive videos
                        const isDriveVideo = finalUrl.includes('google.com') && 
                            (finalUrl.match(/\.(mp4|webm|ogg|mov)$/i) || formData.type === 'video');
                        
                        if (isDriveVideo) {
                            detectedType = 'video';
                        } else if (finalUrl.includes('google.com')) {
                            // Only format as image if it's actually an image or the type is set to image
                            finalUrl = dbService.formatDriveImage(finalUrl);
                        }

                        if (finalUrl.includes('youtube.com') || finalUrl.includes('youtu.be') || finalUrl.match(/\.(mp4|webm|ogg|mov)$/i)) {
                            detectedType = 'video';
                        }
                    }

                    if (finalThumbnailUrl && finalThumbnailUrl.includes('google.com') && !finalThumbnailUrl.includes('thumbnail?id=')) {
                        finalThumbnailUrl = dbService.formatDriveImage(finalThumbnailUrl, 'w1000');
                    }
                    
                    if (!finalThumbnailUrl && detectedType === 'video' && finalUrl.includes('youtube.com')) {
                        const vidId = getYoutubeId(finalUrl);
                        finalThumbnailUrl = `https://img.youtube.com/vi/${vidId}/maxresdefault.jpg`;
                    }

                    return {
                        title: formData.title,
                        titleEn: formData.titleEn || '',
                        date: formData.date,
                        url: finalUrl,
                        thumbnailUrl: finalThumbnailUrl,
                        type: detectedType,
                        orderIndex: index
                    };
                };

                let filteredGallery = [...gallery];
                if (editingId) {
                    const originalItem = gallery.find(g => g.id === editingId);
                    if (originalItem) {
                        const albumItems = gallery.filter(g => g.title === originalItem.title && g.date === originalItem.date);
                        for (const item of albumItems) {
                            try {
                                await dbService.deleteGalleryItem(item.id);
                            } catch (e) {
                                console.error("Error deleting old gallery item:", e);
                            }
                        }
                        filteredGallery = gallery.filter(g => !albumItems.some(ai => ai.id === g.id));
                    }
                }

                const newItems = [];
                if (galleryFiles.length > 0) {
                    for (let i = 0; i < galleryFiles.length; i++) {
                        // We use a fresh timeout for each DB operation, but NO timeout for the upload itself
                        const newItem = await processGalleryItem(galleryFiles[i], '', i);
                        const saved = await Promise.race([dbService.addGalleryItem(newItem), createTimeout()]);
                        newItems.push(saved);
                    }
                } else if (formData.fileUrl.trim()) {
                    const urls = formData.fileUrl.split('\n').map(u => u.trim()).filter(u => u !== '');
                    for (let i = 0; i < urls.length; i++) {
                        const newItem = await processGalleryItem(null, urls[i], i);
                        const saved = await Promise.race([dbService.addGalleryItem(newItem), createTimeout()]);
                        newItems.push(saved);
                    }
                } else {
                    const newItem = await processGalleryItem(null, '');
                    const saved = await Promise.race([dbService.addGalleryItem(newItem), createTimeout()]);
                    newItems.push(saved);
                }
                
                // Single unified state update to avoid batching issues
                setGallery([...newItems, ...filteredGallery]);
            } else if (activeTab === 'columns') {
                let finalFileUrl = formData.fileUrl;
                if (file) {
                    // No timeout for direct uploads
                    finalFileUrl = await dbService.uploadFile(file, 'columns');
                } else if (finalFileUrl) {
                    // For columns, if it's an image, use image formatting, else use link formatting
                    if (formData.fileType === 'image' && finalFileUrl.includes('drive.google.com')) {
                        finalFileUrl = dbService.formatDriveImage(finalFileUrl);
                    } else if (formData.fileType === 'pdf' && finalFileUrl.includes('drive.google.com')) {
                        finalFileUrl = dbService.formatDriveLink(finalFileUrl);
                    }
                }

                const columnData = {
                    title: formData.title,
                    titleEn: formData.titleEn || '',
                    date: formData.date,
                    author: formData.author || '이남규 목사',
                    authorEn: formData.authorEn || '',
                    fileUrl: finalFileUrl,
                    fileType: formData.fileType || 'pdf',
                    facebookUrl: formData.facebookUrl || '',
                    link: formData.fileUrl // Keep original link for reference
                };

                if (editingId) {
                    savedItem = await Promise.race([dbService.updateColumn(editingId, columnData), createTimeout()]);
                    setColumns(columns.map(c => c.id === editingId ? savedItem : c));
                } else {
                    // For new items, assign orderIndex 0 to bring to top
                    savedItem = await Promise.race([dbService.addColumn({ ...columnData, orderIndex: 0 }), createTimeout()]);
                    setColumns([savedItem, ...columns]);
                }
            } else if (activeTab === 'calendar') {
                const eventData = {
                    title: formData.title,
                    titleEn: formData.titleEn || '',
                    startDate: formData.startDate || formData.date,
                    endDate: formData.endDate || formData.startDate || formData.date,
                    date: formData.startDate || formData.date,
                    note: formData.note || '',
                    noteEn: formData.noteEn || '',
                    type: formData.eventType || 'default'
                };

                if (editingId) {
                    savedItem = await Promise.race([dbService.updateCalendarEvent(editingId, eventData), createTimeout()]);
                    setCalendarEvents(calendarEvents.map(c => c.id === editingId ? { ...eventData, id: editingId } : c).sort((a, b) => new Date(a.startDate) - new Date(b.startDate)));
                } else {
                    const newId = await Promise.race([dbService.addCalendarEvent(eventData), createTimeout()]);
                    savedItem = { id: newId, ...eventData };
                    setCalendarEvents([...calendarEvents, savedItem].sort((a, b) => new Date(a.startDate) - new Date(b.startDate)));
                }
            } else if (activeTab === 'notice') {
                let finalImages = [];
                
                // Process pasted URLs (support newline-separated or comma-separated URLs)
                if (formData.fileUrl) {
                    const urls = formData.fileUrl
                        .split(/[\n,]+/)
                        .map(u => u.trim())
                        .filter(u => u.startsWith('http'));
                    finalImages = urls.map(u => dbService.formatDriveImage(u));
                }

                // Process direct file uploads (multiple images support)
                if (galleryFiles && galleryFiles.length > 0) {
                    const uploadPromises = galleryFiles.map(f => dbService.uploadFile(f, 'notices'));
                    const uploadedUrls = await Promise.all(uploadPromises);
                    finalImages = [...finalImages, ...uploadedUrls];
                }

                const noticeData = {
                    title: formData.title,
                    titleEn: formData.titleEn || '',
                    content: formData.content,
                    contentEn: formData.contentEn || '',
                    date: formData.date,
                    image: finalImages[0] || '', // Single URL fallback
                    images: finalImages, // Multiple URLs array
                    showPopup: formData.showPopup || false
                };

                if (editingId) {
                    savedItem = await Promise.race([dbService.updateNotice(editingId, noticeData), createTimeout()]);
                    setNotices(notices.map(n => n.id === editingId ? savedItem : n));
                } else {
                    savedItem = await Promise.race([dbService.addNotice(noticeData), createTimeout()]);
                    setNotices([savedItem, ...notices].sort((a, b) => new Date(b.date) - new Date(a.date)));
                }
            } else if (activeTab === 'site' || activeTab === 'intro' || activeTab === 'prayer' || activeTab === 'education_ministry' || activeTab === 'location' || activeTab === 'worship' || activeTab === 'mission') {
                let currentConfig = { ...siteConfig };

                // Ensure all text fields from formData are merged into currentConfig
                Object.keys(formData).forEach(key => {
                    // Do not merge complex objects or lists that are managed in siteConfig directly
                    if (['services', 'specialServices', 'otherMeetings', 'location', 'social', 'staff'].includes(key)) {
                        return;
                    }
                    // Do not merge lists unless saving their specific tab to prevent accidental data loss
                    if (['ministryItems', 'teamMinistryItems'].includes(key) && activeTab !== 'education_ministry') {
                        return;
                    }
                    if (!['heroImage', 'heroImageMobile', 'heroImage2', 'heroImage2Mobile', 'heroImage3', 'heroImage3Mobile', 'aboutBanner', 'newsBanner', 'ministryBanner', 'resourcesBanner', 'missionBanner', 'prayerBanner', 'teeBanner', 'teamBanner', 'prayerIntroImage', 'prayerRequestImage', 'missionSec2Image', 'missionSec3Image', 'missionSec4Image', 'missionSec5Image'].includes(key)) {
                        if (key.startsWith('pastor') && key !== 'pastor') {
                            const pastorKey = key.replace('pastor', '').toLowerCase();
                            if (pastorKey !== 'history' && pastorKey !== 'historyen') {
                                currentConfig.pastor = { ...currentConfig.pastor, [pastorKey]: formData[key] };
                            }
                        } else if (key !== 'pastor') {
                            currentConfig[key] = formData[key];
                        }
                    }
                });

                // Handle Banner Image Uploads
                const bannerKeys = [
                    'heroImage', 'heroImageMobile', 'heroImage2', 'heroImage2Mobile', 'heroImage3', 'heroImage3Mobile',
                    'aboutBanner', 'newsBanner', 'ministryBanner',
                    'resourcesBanner', 'missionBanner', 'prayerBanner', 'teeBanner', 'teamBanner', 'prayerIntroImage', 'prayerRequestImage',
                    'bibleStep1Image', 'bibleStep2Image', 'bibleStep3Image', 'bibleStep4Image',
                    'missionSec2Image', 'missionSec3Image', 'missionSec4Image', 'missionSec5Image'
                ];

                for (const key of bannerKeys) {
                    const localFile = bannerFiles[key];
                    if (localFile) {
                        try {
                            // No timeout for direct uploads
                            const uploadedUrl = await dbService.uploadFile(localFile, 'banners');
                            currentConfig[key] = uploadedUrl;
                        } catch (err) {
                            console.error(`Error uploading banner ${key}:`, err);
                        }
                    } else {
                        if (formData[key] !== undefined) {
                            currentConfig[key] = formData[key];
                        }
                        if (currentConfig[key] && currentConfig[key].includes('drive.google.com')) {
                            currentConfig[key] = dbService.formatDriveImage(currentConfig[key]);
                        }
                    }
                }

                // Handle Pastor Image
                if (staffFile) {
                    // No timeout for direct uploads
                    const uploadedUrl = await dbService.uploadFile(staffFile, 'staff');
                    currentConfig.pastor = { ...currentConfig.pastor, image: uploadedUrl };
                }

                // Handle Ministry Items Media
                if (currentConfig.ministryItems) {
                    const updatedMinistryItems = [...currentConfig.ministryItems];
                    for (let i = 0; i < updatedMinistryItems.length; i++) {
                        const fieldName = `ministry-${i}`;
                        const localFile = bannerFiles[fieldName];
                        if (localFile) {
                            try {
                                const uploadedUrl = await dbService.uploadFile(localFile, 'ministries');
                                updatedMinistryItems[i] = { ...updatedMinistryItems[i], image: uploadedUrl };
                            } catch (err) {
                                console.error(`Error uploading ministry image ${fieldName}:`, err);
                            }
                        } else if (updatedMinistryItems[i].image && updatedMinistryItems[i].image.includes('drive.google.com')) {
                            updatedMinistryItems[i] = { ...updatedMinistryItems[i], image: dbService.formatDriveImage(updatedMinistryItems[i].image) };
                        }
                    }
                    currentConfig.ministryItems = updatedMinistryItems;
                }

                // Handle Team Ministry Items Media
                if (currentConfig.teamMinistryItems) {
                    const updatedTeamItems = [...currentConfig.teamMinistryItems];
                    for (let i = 0; i < updatedTeamItems.length; i++) {
                        const fieldName = `team-${i}`;
                        const localFile = bannerFiles[fieldName];
                        if (localFile) {
                            try {
                                // No timeout for direct uploads
                                const uploadedUrl = await dbService.uploadFile(localFile, 'teams');
                                updatedTeamItems[i] = { ...updatedTeamItems[i], image: uploadedUrl };
                            } catch (err) {
                                console.error(`Error uploading team image ${fieldName}:`, err);
                            }
                        } else if (updatedTeamItems[i].image && updatedTeamItems[i].image.includes('drive.google.com')) {
                            updatedTeamItems[i] = { ...updatedTeamItems[i], image: dbService.formatDriveImage(updatedTeamItems[i].image) };
                        }
                    }
                    currentConfig.teamMinistryItems = updatedTeamItems;
                }

                await Promise.race([dbService.updateSiteConfig(currentConfig), createTimeout()]);
                setSiteConfig({ ...currentConfig });
                
                // Update formData with the final currentConfig to prevent uploaded URLs from being reset on subsequent saves
                setFormData(prev => ({
                    ...prev,
                    ...currentConfig,
                    pastorName: currentConfig.pastor?.name || '',
                    pastorNameEn: currentConfig.pastor?.nameEn || '',
                    pastorRole: currentConfig.pastor?.role || '',
                    pastorRoleEn: currentConfig.pastor?.roleEn || '',
                    pastorGreeting: currentConfig.pastor?.greeting || '',
                    pastorGreetingEn: currentConfig.pastor?.greetingEn || '',
                    pastorHistory: Array.isArray(currentConfig.pastor?.history) ? currentConfig.pastor.history.join('\n') : (currentConfig.pastor?.history || ''),
                    pastorHistoryEn: Array.isArray(currentConfig.pastor?.historyEn) ? currentConfig.pastor.historyEn.join('\n') : (currentConfig.pastor?.historyEn || ''),
                }));

                setBannerFiles({}); // Clear selected files after successful save
                setStaffFile(null); // Clear pastor file staffFile after successful save
                alert('✅ 모든 설정이 저장되었습니다!');
                setShowAddForm(false);
                setIsLoading(false);
                return;
            }
            setShowAddForm(false);
            setEditingId(null);
            setFile(null);
            setGalleryFiles([]);
            setFile2(null);
            setThumbnailFile(null);
            setStaffFile(null);

            // Perform resets based on active tab
            if (activeTab === 'site') {
                // Done inside the if (activeTab === 'site') block
            } else {
                setFormData({
                    ...formData,
                    title: '', titleEn: '', date: '', preacher: '', preacherEn: '', youtubeId: '', fileUrl: '', fileUrl2: '', type: 'image',
                    staffName: '', staffRole: '', staffEmail: '', staffPhotoUrl: '', thumbnailUrl: '',
                    note: '', eventType: 'default',
                    startDate: '', endDate: '', staffEnglishName: '', staffEnglishRole: '', staffHistoryEn: '',
                    sundaySchoolDescription: '', sundaySchoolDescriptionEn: '', facebookUrl: ''
                });
            }
            alert('성공적으로 저장되었습니다!');
        } catch (e) {
            console.error(e);
            setUploadProgressData({ isUploading: false, progress: 0, fileName: '' });
            if (e.message === 'TIMEOUT') {
                alert('연결 시간이 초과되었습니다. 파일 크기가 너무 크거나 네트워크 상태를 확인해 주세요.');
            } else if (e.code === 'permission-denied') {
                alert('권한이 거부되었습니다. Firestore 및 Storage 규칙을 확인해 주세요.');
            } else {
                alert('등록 중 오류가 발생했습니다: ' + (e.message || '알 수 없는 오류'));
            }
        }
        setIsLoading(false);
        setUploadProgressData({ isUploading: false, progress: 0, fileName: '' });
    };

    const handleDelete = async (type, id) => {
        if (!window.confirm('정말 삭제하시겠습니까?')) return;

        try {
            if (type === 'sermon') {
                await dbService.deleteSermon(id);
                setSermons(sermons.filter(s => s.id !== id));
            } else if (type === 'bulletin') {
                await dbService.deleteBulletin(id);
                setBulletins(bulletins.filter(b => b.id !== id));
            } else if (type === 'gallery') {
                await dbService.deleteGalleryItem(id);
                setGallery(gallery.filter(g => g.id !== id));
            } else if (type === 'column') {
                await dbService.deleteColumn(id);
                setColumns(columns.filter(c => c.id !== id));
            } else if (type === 'staff') {
                const newStaffList = staffList.filter(s => s.id !== id);
                await dbService.updateSiteConfig({ ...siteConfig, staff: newStaffList });
                setStaffList(newStaffList);
                setSiteConfig(prev => ({ ...prev, staff: newStaffList }));
            } else if (type === 'calendar') {
                await dbService.deleteCalendarEvent(id);
                setCalendarEvents(calendarEvents.filter(c => c.id !== id));
            } else if (type === 'notice') {
                await dbService.deleteNotice(id);
                setNotices(notices.filter(n => n.id !== id));
            }
            alert('삭제되었습니다.');
        } catch (e) {
            alert('파이어베이스 연결 오류로 삭제할 수 없습니다. (JSON 데이터는 직접 파일을 수정해야 합니다)');
        }
    };

    const handleEdit = (item, type) => {
        setEditingId(item.id);
        if (type === 'staff') {
            setFormData({
                ...formData,
                staffName: item.name,
                staffEnglishName: item.englishName || '',
                staffRole: item.role,
                staffEnglishRole: item.englishRole || '',
                staffEmail: item.email || '',
                staffHistoryEn: typeof item.historyEn === 'string' ? item.historyEn : (Array.isArray(item.historyEn) ? item.historyEn.join('\n') : ''),
                // If the image is a processed Drive thumbnail, don't put it in the input (it looks broken as text)
                staffPhotoUrl: (item.image && !item.image.includes('drive.google.com/thumbnail') && !item.image.includes('drive.google.com/uc')) ? item.image : ''
            });
            setStaffFile(null);
        } else if (type === 'bulletin') {
            setFormData({
                ...formData,
                title: item.title,
                date: item.date,
                fileUrl: item.fileUrl || '',
                fileUrl2: item.fileUrl2 || ''
            });
            setFile(null);
            setFile2(null);
        } else if (type === 'gallery') {
            const albumItems = gallery.filter(g => g.title === item.title && g.date === item.date);
            const allUrls = albumItems.map(g => g.url).join('\n');

            setFormData({
                ...formData,
                title: item.title,
                titleEn: item.titleEn || '',
                date: item.date,
                fileUrl: allUrls,
                thumbnailUrl: (item.thumbnailUrl && !item.thumbnailUrl.includes('thumbnail?id=')) ? item.thumbnailUrl : '',
                type: item.type || 'image'
            });
            setFile(null);
            setGalleryFiles([]);
            setThumbnailFile(null);
        } else if (type === 'sermon') {
            setFormData({
                ...formData,
                title: item.title,
                titleEn: item.titleEn || '',
                date: item.date,
                preacher: item.preacher || '',
                preacherEn: item.preacherEn || '',
                youtubeId: item.youtubeId || '',
                link: item.link || ''
            });
        } else if (type === 'column') {
            setFormData({
                ...formData,
                title: item.title,
                date: item.date,
                author: item.author || '',
                fileUrl: item.fileUrl || '',
                fileType: item.fileType || 'pdf',
                facebookUrl: item.facebookUrl || ''
            });
            setFile(null);
        } else if (type === 'notice') {
            setFormData({
                ...formData,
                title: item.title || '',
                titleEn: item.titleEn || '',
                date: item.date || '',
                content: item.content || '',
                contentEn: item.contentEn || '',
                fileUrl: item.images && item.images.length > 0 ? item.images.join(', ') : (item.image || ''),
                showPopup: item.showPopup || false
            });
            setFile(null);
            setGalleryFiles([]);
        } else if (type === 'calendar') {
            setFormData({
                ...formData,
                title: item.title || '',
                titleEn: item.titleEn || '',
                startDate: item.startDate || item.date || '',
                endDate: item.endDate || item.startDate || item.date || '',
                date: item.startDate || item.date || '',
                note: item.note || '',
                noteEn: item.noteEn || '',
                eventType: item.type || 'default'
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setShowAddForm(true);
    };

    const handleReset = async (type) => {
        const typeMap = {
            sermons: { label: '설교 영상', data: sermonsInitialData, func: dbService.resetSermons },
            bulletins: { label: '주보 파일', data: bulletinsInitialData, func: dbService.resetBulletins },
            notices: { label: '소식/공지', data: noticesInitialData, func: dbService.resetNotices }
        };

        const config = typeMap[type];
        if (!config) return;

        if (!window.confirm(`⚠️ 경고: 모든 ${config.label} 데이터가 삭제되고 초기 상태로 복구됩니다. 계속하시겠습니까?`)) {
            return;
        }

        setIsLoading(true);
        try {
            await config.func(config.data);
            await loadData(); // Refresh UI
            alert(`${config.label} 데이터가 성공적으로 초기화되었습니다.`);
        } catch (e) {
            console.error(e);
            alert('초기화 중 오류가 발생했습니다.');
        }
        setIsLoading(false);
    };

    const renderBannerSettings = (pageKey, label, imageField) => {
        const isHome = pageKey === 'hero';
        return (
            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm space-y-8">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Left Side: Media Manager */}
                    <div className="w-full md:w-1/2 space-y-6">
                        <BannerManager
                            label={isHome ? `${label} (1)` : label}
                            value={formData[imageField]}
                            fieldName={imageField}
                            bannerFiles={bannerFiles}
                            setBannerFiles={setBannerFiles}
                            onChange={(val) => {
                                setFormData(prev => ({ ...prev, [imageField]: val }));
                                setSiteConfig(prev => ({ ...prev, [imageField]: val }));
                            }}
                        />
                        {isHome && (
                            <>
                                {/* Mobile Image for Banner 1 */}
                                <div className="bg-violet-50 border border-violet-100 rounded-[2rem] p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-lg">📱</span>
                                        <span className="text-xs font-black text-violet-600 uppercase tracking-wider">배너 (1) 모바일 전용 이미지 (선택사항)</span>
                                    </div>
                                    <p className="text-[10px] text-violet-500 font-bold mb-3 leading-relaxed">
                                        세로형(9:16) 이미지를 업로드하면 모바일에서 자동으로 이 이미지가 표시됩니다.<br/>
                                        입력하지 않으면 위 PC 이미지가 모바일에서도 사용됩니다.
                                    </p>
                                    <BannerManager
                                        label="배너 (1) 모바일"
                                        value={formData.heroImageMobile}
                                        fieldName="heroImageMobile"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        aspectRatio="aspect-[9/16] max-w-[200px]"
                                        onChange={(val) => {
                                            setFormData(prev => ({ ...prev, heroImageMobile: val }));
                                            setSiteConfig(prev => ({ ...prev, heroImageMobile: val }));
                                        }}
                                    />
                                </div>

                                <BannerManager
                                    label={`${label} (2)`}
                                    value={formData.heroImage2}
                                    fieldName="heroImage2"
                                    bannerFiles={bannerFiles}
                                    setBannerFiles={setBannerFiles}
                                    onChange={(val) => {
                                        setFormData(prev => ({ ...prev, heroImage2: val }));
                                        setSiteConfig(prev => ({ ...prev, heroImage2: val }));
                                    }}
                                />
                                {/* Mobile Image for Banner 2 */}
                                <div className="bg-violet-50 border border-violet-100 rounded-[2rem] p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-lg">📱</span>
                                        <span className="text-xs font-black text-violet-600 uppercase tracking-wider">배너 (2) 모바일 전용 이미지 (선택사항)</span>
                                    </div>
                                    <p className="text-[10px] text-violet-500 font-bold mb-3 leading-relaxed">
                                        세로형(9:16) 이미지를 업로드하면 모바일에서 자동으로 이 이미지가 표시됩니다.
                                    </p>
                                    <BannerManager
                                        label="배너 (2) 모바일"
                                        value={formData.heroImage2Mobile}
                                        fieldName="heroImage2Mobile"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        aspectRatio="aspect-[9/16] max-w-[200px]"
                                        onChange={(val) => {
                                            setFormData(prev => ({ ...prev, heroImage2Mobile: val }));
                                            setSiteConfig(prev => ({ ...prev, heroImage2Mobile: val }));
                                        }}
                                    />
                                </div>

                                <BannerManager
                                    label={`${label} (3)`}
                                    value={formData.heroImage3}
                                    fieldName="heroImage3"
                                    bannerFiles={bannerFiles}
                                    setBannerFiles={setBannerFiles}
                                    onChange={(val) => {
                                        setFormData(prev => ({ ...prev, heroImage3: val }));
                                        setSiteConfig(prev => ({ ...prev, heroImage3: val }));
                                    }}
                                />
                                {/* Mobile Image for Banner 3 */}
                                <div className="bg-violet-50 border border-violet-100 rounded-[2rem] p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-lg">📱</span>
                                        <span className="text-xs font-black text-violet-600 uppercase tracking-wider">배너 (3) 모바일 전용 이미지 (선택사항)</span>
                                    </div>
                                    <p className="text-[10px] text-violet-500 font-bold mb-3 leading-relaxed">
                                        세로형(9:16) 이미지를 업로드하면 모바일에서 자동으로 이 이미지가 표시됩니다.
                                    </p>
                                    <BannerManager
                                        label="배너 (3) 모바일"
                                        value={formData.heroImage3Mobile}
                                        fieldName="heroImage3Mobile"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        aspectRatio="aspect-[9/16] max-w-[200px]"
                                        onChange={(val) => {
                                            setFormData(prev => ({ ...prev, heroImage3Mobile: val }));
                                            setSiteConfig(prev => ({ ...prev, heroImage3Mobile: val }));
                                        }}
                                    />
                                </div>
                            </>
                        )}
                        {pageKey === 'prayer' && (
                            <div className="max-w-2xl">
                                <BannerManager
                                    label="기도 페이지 소개 이미지"
                                    value={formData.prayerIntroImage}
                                    fieldName="prayerIntroImage"
                                    bannerFiles={bannerFiles}
                                    setBannerFiles={setBannerFiles}
                                    onChange={(val) => {
                                        setFormData(prev => ({ ...prev, prayerIntroImage: val }));
                                        setSiteConfig(prev => ({ ...prev, prayerIntroImage: val }));
                                    }}
                                    aspectRatio="aspect-[4/3]"
                                />
                            </div>
                        )}
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 flex justify-between mb-4">
                                <span>배경 어둡기 (Overlay Opacity)</span>
                                <span className="text-primary font-black">{formData[`${pageKey}OverlayOpacity`]}%</span>
                            </label>
                            <input
                                type="range"
                                min="0"
                                max="90"
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                value={formData[`${pageKey}OverlayOpacity`]}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData(prev => ({ ...prev, [`${pageKey}OverlayOpacity`]: val }));
                                    setSiteConfig(prev => ({ ...prev, [`${pageKey}OverlayOpacity`]: val }));
                                }}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 block">배경 높이 (Banner Height)</label>
                            <div className="grid grid-cols-4 gap-2">
                                {['short', 'medium', 'large', 'full'].map((h) => (
                                    <button
                                        key={h}
                                        type="button"
                                        onClick={() => {
                                            setFormData(prev => ({ ...prev, [`${pageKey}Height`]: h }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}Height`]: h }));
                                        }}
                                        className={clsx(
                                            "py-2 rounded-xl text-xs font-black transition-all border-2",
                                            formData[`${pageKey}Height`] === h
                                                ? "bg-primary text-white border-primary shadow-lg"
                                                : "bg-white text-gray-400 border-gray-100 hover:border-primary/30"
                                        )}
                                    >
                                        {h.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 block">배경 표시 방법 (Display Mode)</label>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { id: 'cover', label: '꽉 채우기 (Cover)' },
                                    { id: 'contain', label: '전체 보기 (Full)' }
                                ].map((fit) => (
                                    <button
                                        key={fit.id}
                                        type="button"
                                        onClick={() => {
                                            setFormData(prev => ({ ...prev, [`${pageKey}BannerFit`]: fit.id }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}BannerFit`]: fit.id }));
                                        }}
                                        className={clsx(
                                            "py-2 rounded-xl text-xs font-black transition-all border-2",
                                            formData[`${pageKey}BannerFit`] === fit.id
                                                ? "bg-primary text-white border-primary shadow-lg"
                                                : "bg-white text-gray-400 border-gray-100 hover:border-primary/30"
                                        )}
                                    >
                                        {fit.label}
                                    </button>
                                ))}
                            </div>
                            <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mt-4">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 flex justify-between mb-4">
                                    <span>배경 위치 (Y축)</span>
                                    <span className="text-primary font-black">{formData[`${pageKey}BannerPosition`]}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                    value={formData[`${pageKey}BannerPosition`]}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, [`${pageKey}BannerPosition`]: val }));
                                        setSiteConfig(prev => ({ ...prev, [`${pageKey}BannerPosition`]: val }));
                                    }}
                                />
                                <div className="flex justify-between text-[10px] text-gray-400 mt-1 px-1">
                                    <span>Top (0%)</span>
                                    <span>Center (50%)</span>
                                    <span>Bottom (100%)</span>
                                </div>
                            </div>

                            <p className="text-[10px] text-gray-400 px-1 mt-1 font-medium italic">
                                * '전체 보기' 선택 시 이미지가 잘리지 않고 전체가 보입니다.
                            </p>
                        </div>
                    </div>

                    {/* Right Side: Text & Font Settings */}
                    <div className="w-full md:w-1/2 space-y-6 md:border-l border-gray-100 md:pl-8">
                        <h3 className="font-bold text-gray-700 flex items-center gap-2">
                            <Type size={18} className="text-primary" />
                            텍스트 및 스타일 설정 ({label.split(' ')[0]} Text)
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">타이틀 (Korean Title) {isHome ? '(1)' : ''}</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                    value={formData[`${pageKey}Title`]}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, [`${pageKey}Title`]: val }));
                                        setSiteConfig(prev => ({ ...prev, [`${pageKey}Title`]: val }));
                                    }}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Title</label>
                                <input
                                    type="text"
                                    className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                    placeholder="Enter English Title"
                                    value={formData[`${pageKey}TitleEn`]}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, [`${pageKey}TitleEn`]: val }));
                                        setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleEn`]: val }));
                                    }}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">서브 타이틀 (Korean Subtitle)</label>
                                <textarea
                                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                    value={formData[`${pageKey}Subtitle`]}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, [`${pageKey}Subtitle`]: val }));
                                        setSiteConfig(prev => ({ ...prev, [`${pageKey}Subtitle`]: val }));
                                    }}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Subtitle</label>
                                <textarea
                                    className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                    placeholder="Enter English Subtitle"
                                    value={formData[`${pageKey}SubtitleEn`]}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, [`${pageKey}SubtitleEn`]: val }));
                                        setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleEn`]: val }));
                                    }}
                                />
                            </div>

                            {isHome && (
                                <div className="mt-6 pt-6 border-t border-gray-100 space-y-4">
                                    <h4 className="font-bold text-gray-600">배경 (2) 텍스트</h4>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">타이틀 (Korean Title)</label>
                                        <input
                                            type="text"
                                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                            value={formData.heroTitle2}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroTitle2: val }));
                                                setSiteConfig(prev => ({ ...prev, heroTitle2: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Title</label>
                                        <input
                                            type="text"
                                            className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                            value={formData.heroTitleEn2}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroTitleEn2: val }));
                                                setSiteConfig(prev => ({ ...prev, heroTitleEn2: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">서브 타이틀 (Korean Subtitle)</label>
                                        <textarea
                                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                            value={formData.heroSubtitle2}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroSubtitle2: val }));
                                                setSiteConfig(prev => ({ ...prev, heroSubtitle2: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Subtitle</label>
                                        <textarea
                                            className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                            value={formData.heroSubtitleEn2}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroSubtitleEn2: val }));
                                                setSiteConfig(prev => ({ ...prev, heroSubtitleEn2: val }));
                                            }}
                                        />
                                    </div>
                                    <div className="pt-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">배경 (2) 표시 방법 (Display Mode)</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {[
                                                { id: 'cover', label: '꽉 채우기 (Cover)' },
                                                { id: 'contain', label: '전체 보기 (Full)' }
                                            ].map((fit) => (
                                                <button
                                                    key={fit.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData(prev => ({ ...prev, heroBannerFit2: fit.id }));
                                                        setSiteConfig(prev => ({ ...prev, heroBannerFit2: fit.id }));
                                                    }}
                                                    className={clsx(
                                                        "py-2 rounded-xl text-xs font-black transition-all border-2",
                                                        formData.heroBannerFit2 === fit.id
                                                            ? "bg-primary text-white border-primary shadow-lg"
                                                            : "bg-white text-gray-400 border-gray-100 hover:border-primary/30"
                                                    )}
                                                >
                                                    {fit.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <h4 className="font-bold text-gray-600 mt-6 border-t border-gray-100 pt-6">배경 (3) 텍스트</h4>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">타이틀 (Korean Title)</label>
                                        <input
                                            type="text"
                                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                            value={formData.heroTitle3}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroTitle3: val }));
                                                setSiteConfig(prev => ({ ...prev, heroTitle3: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Title</label>
                                        <input
                                            type="text"
                                            className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-lg"
                                            value={formData.heroTitleEn3}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroTitleEn3: val }));
                                                setSiteConfig(prev => ({ ...prev, heroTitleEn3: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">서브 타이틀 (Korean Subtitle)</label>
                                        <textarea
                                            className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                            value={formData.heroSubtitle3}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroSubtitle3: val }));
                                                setSiteConfig(prev => ({ ...prev, heroSubtitle3: val }));
                                            }}
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider px-1 mb-1 block">English Subtitle</label>
                                        <textarea
                                            className="w-full p-3 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-20 resize-none"
                                            value={formData.heroSubtitleEn3}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, heroSubtitleEn3: val }));
                                                setSiteConfig(prev => ({ ...prev, heroSubtitleEn3: val }));
                                            }}
                                        />
                                    </div>
                                    <div className="pt-2">
                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">배경 (3) 표시 방법 (Display Mode)</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {[
                                                { id: 'cover', label: '꽉 채우기 (Cover)' },
                                                { id: 'contain', label: '전체 보기 (Full)' }
                                            ].map((fit) => (
                                                <button
                                                    key={fit.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData(prev => ({ ...prev, heroBannerFit3: fit.id }));
                                                        setSiteConfig(prev => ({ ...prev, heroBannerFit3: fit.id }));
                                                    }}
                                                    className={clsx(
                                                        "py-2 rounded-xl text-xs font-black transition-all border-2",
                                                        formData.heroBannerFit3 === fit.id
                                                            ? "bg-primary text-white border-primary shadow-lg"
                                                            : "bg-white text-gray-400 border-gray-100 hover:border-primary/30"
                                                    )}
                                                >
                                                    {fit.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">Title Font</label>
                                    <select
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-sm appearance-none cursor-pointer"
                                        value={formData[`${pageKey}TitleFont`]}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setFormData(prev => ({ ...prev, [`${pageKey}TitleFont`]: val }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleFont`]: val }));
                                        }}
                                    >
                                        <option value="font-sans">Basic Sans (고딕체)</option>
                                        <option value="font-nanum-serif">Serif (명조체)</option>
                                        <option value="font-nanum-pen">Script (흘림채)</option>
                                        <option value="font-nanum-brush">Brush (붓글씨)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">Subtitle Font</label>
                                    <select
                                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-2xl outline-none text-sm appearance-none cursor-pointer"
                                        value={formData[`${pageKey}SubtitleFont`]}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setFormData(prev => ({ ...prev, [`${pageKey}SubtitleFont`]: val }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleFont`]: val }));
                                        }}
                                    >
                                        <option value="font-sans">Basic Sans (고딕체)</option>
                                        <option value="font-nanum-serif">Serif (명조체)</option>
                                        <option value="font-nanum-pen">Script (흘림채)</option>
                                        <option value="font-nanum-brush">Brush (붓글씨)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id={`${pageKey}TitleItalic`}
                                            className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                                            checked={formData[`${pageKey}TitleItalic`]}
                                            onChange={(e) => {
                                                const val = e.target.checked;
                                                setFormData(prev => ({ ...prev, [`${pageKey}TitleItalic`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleItalic`]: val }));
                                            }}
                                        />
                                        <label htmlFor={`${pageKey}TitleItalic`} className="text-xs font-bold text-gray-500 cursor-pointer">Title Italic</label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id={`${pageKey}TitleBold`}
                                            className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                                            checked={formData[`${pageKey}TitleWeight`] === 'font-bold' || formData[`${pageKey}TitleWeight`] === 'font-black'}
                                            onChange={(e) => {
                                                const val = e.target.checked ? 'font-bold' : 'font-medium';
                                                setFormData(prev => ({ ...prev, [`${pageKey}TitleWeight`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleWeight`]: val }));
                                            }}
                                        />
                                        <label htmlFor={`${pageKey}TitleBold`} className="text-xs font-bold text-gray-500 cursor-pointer">Title Bold</label>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id={`${pageKey}SubtitleItalic`}
                                            className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                                            checked={formData[`${pageKey}SubtitleItalic`]}
                                            onChange={(e) => {
                                                const val = e.target.checked;
                                                setFormData(prev => ({ ...prev, [`${pageKey}SubtitleItalic`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleItalic`]: val }));
                                            }}
                                        />
                                        <label htmlFor={`${pageKey}SubtitleItalic`} className="text-xs font-bold text-gray-500 cursor-pointer">Subtitle Italic</label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id={`${pageKey}SubtitleBold`}
                                            className="w-4 h-4 rounded border-gray-300 text-primary cursor-pointer"
                                            checked={formData[`${pageKey}SubtitleWeight`] === 'font-bold'}
                                            onChange={(e) => {
                                                const val = e.target.checked ? 'font-bold' : 'font-medium';
                                                setFormData(prev => ({ ...prev, [`${pageKey}SubtitleWeight`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleWeight`]: val }));
                                            }}
                                        />
                                        <label htmlFor={`${pageKey}SubtitleBold`} className="text-xs font-bold text-gray-500 cursor-pointer">Subtitle Bold</label>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 flex justify-between mb-2">
                                        <span>Title Size</span>
                                        <span className="text-primary font-black">{formData[`${pageKey}TitleSize`]}px</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="20"
                                        max="120"
                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                        value={formData[`${pageKey}TitleSize`]}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value);
                                            setFormData(prev => ({ ...prev, [`${pageKey}TitleSize`]: val }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleSize`]: val }));
                                        }}
                                    />
                                </div>
                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 flex justify-between mb-2">
                                        <span>Subtitle Size</span>
                                        <span className="text-primary font-black">{formData[`${pageKey}SubtitleSize`]}px</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="12"
                                        max="60"
                                        className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                                        value={formData[`${pageKey}SubtitleSize`]}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value);
                                            setFormData(prev => ({ ...prev, [`${pageKey}SubtitleSize`]: val }));
                                            setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleSize`]: val }));
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">Title Color</label>
                                    <div className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-100 rounded-2xl">
                                        <input
                                            type="color"
                                            className="w-8 h-8 rounded-full cursor-pointer border-none bg-transparent p-0"
                                            value={formData[`${pageKey}TitleColor`]}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, [`${pageKey}TitleColor`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}TitleColor`]: val }));
                                            }}
                                        />
                                        <span className="text-xs font-mono text-gray-500 uppercase">{formData[`${pageKey}TitleColor`]}</span>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1 mb-1 block">Subtitle Color</label>
                                    <div className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-100 rounded-2xl">
                                        <input
                                            type="color"
                                            className="w-8 h-8 rounded-full cursor-pointer border-none bg-transparent p-0"
                                            value={formData[`${pageKey}SubtitleColor`]}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, [`${pageKey}SubtitleColor`]: val }));
                                                setSiteConfig(prev => ({ ...prev, [`${pageKey}SubtitleColor`]: val }));
                                            }}
                                        />
                                        <span className="text-xs font-mono text-gray-500 uppercase">{formData[`${pageKey}SubtitleColor`]}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const ResetButton = ({ type, label }) => (
        <button
            onClick={() => handleReset(type)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-500 hover:text-white rounded-xl text-xs font-bold transition-all border border-red-100"
        >
            <AlertTriangle size={14} />
            {label} 초기화
        </button>
    );

    if (!isLoggedIn) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50 p-4">
                <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md border border-gray-100">
                    <div className="text-center mb-10">
                        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                            <Shield size={40} />
                        </div>
                        <h1 className="text-2xl font-bold text-primary">CMS 관리자 로그인</h1>
                        <p className="text-gray-400 mt-2 text-sm italic">"The Church of the Sent"</p>
                    </div>
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">ID</label>
                            <input
                                type="text"
                                placeholder="admin"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-mono"
                                required
                            />
                            {error && <p className="text-red-500 text-sm mt-3 font-medium text-center">{error}</p>}
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-4 rounded-2xl font-bold hover:bg-primary-dark transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg mt-6"
                        >
                            시작하기
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col md:flex-row">
            {/* Sidebar */}
            <aside className="w-full md:w-72 bg-primary-dark text-white p-6 md:p-8 flex flex-col shadow-2xl z-20">
                <div className="flex items-center gap-3 mb-8 md:mb-12 px-2">
                    <div className="w-10 h-10 bg-accent rounded-2xl flex items-center justify-center text-white font-bold shadow-lg shadow-accent/20">S</div>
                    <div className="flex flex-col">
                        <span className="font-bold text-lg tracking-tight leading-none">Church CMS</span>
                        <span className="text-[10px] text-white/40 mt-1 uppercase tracking-widest font-bold font-sans">Administration</span>
                    </div>
                </div>

                <nav className="flex-grow space-y-3">
                    <SidebarItem
                        icon={<Settings size={20} />}
                        label="사이트 설정"
                        active={activeTab === 'site'}
                        onClick={() => { setActiveTab('site'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<BookOpen size={20} />}
                        label="교회소개/목사님"
                        active={activeTab === 'intro'}
                        onClick={() => { setActiveTab('intro'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Play size={20} />}
                        label="설교 영상 관리"
                        active={activeTab === 'sermons'}
                        onClick={() => { setActiveTab('sermons'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<FileText size={20} />}
                        label="신학 칼럼 관리"
                        active={activeTab === 'columns'}
                        onClick={() => { setActiveTab('columns'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Bell size={20} />}
                        label="공지사항 관리"
                        active={activeTab === 'notice'}
                        onClick={() => { setActiveTab('notice'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<FileText size={20} />}
                        label="주보 파일 관리"
                        active={activeTab === 'bulletins'}
                        onClick={() => { setActiveTab('bulletins'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Users size={20} />}
                        label="섬기는 분들 관리"
                        active={activeTab === 'staff'}
                        onClick={() => { setActiveTab('staff'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Heart size={20} />}
                        label="중보기도 관리"
                        active={activeTab === 'prayer'}
                        onClick={() => { setActiveTab('prayer'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<BookOpen size={20} />}
                        label="교육 및 사역 관리"
                        active={activeTab === 'education_ministry'}
                        onClick={() => { setActiveTab('education_ministry'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Globe size={20} />}
                        label="선교와 전도 관리"
                        active={activeTab === 'mission'}
                        onClick={() => { setActiveTab('mission'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Calendar size={20} />}
                        label="교회일정 관리"
                        active={activeTab === 'calendar'}
                        onClick={() => { setActiveTab('calendar'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Clock size={20} />}
                        label="예배 정보 관리"
                        active={activeTab === 'worship'}
                        onClick={() => { setActiveTab('worship'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<MapPin size={20} />}
                        label="오시는 길 & 정보"
                        active={activeTab === 'location'}
                        onClick={() => { setActiveTab('location'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<ImageIcon size={20} />}
                        label="갤러리 관리"
                        active={activeTab === 'gallery'}
                        onClick={() => { setActiveTab('gallery'); setShowAddForm(false); }}
                    />
                    <SidebarItem
                        icon={<Shield size={20} />}
                        label="회원 승인 관리"
                        active={activeTab === 'users'}
                        onClick={() => { setActiveTab('users'); setShowAddForm(false); }}
                    />

                </nav>

                <div className="mt-auto pt-10 border-t border-white/10">
                    <button
                        onClick={() => setIsLoggedIn(false)}
                        className="flex items-center gap-3 text-white/50 hover:text-white transition-all text-sm px-4 py-3 rounded-xl hover:bg-white/5 w-full font-medium"
                    >
                        로그아웃 <X size={16} />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-grow p-4 md:p-12 overflow-y-auto">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-primary">
                            {activeTab === 'sermons' && '🎥 설교 영상 관리'}
                            {activeTab === 'bulletins' && '📄 주보 파일 관리'}
                            {activeTab === 'notice' && '📢 공지사항 관리'}
                            {activeTab === 'gallery' && '🖼️ 갤러리 관리'}
                            {activeTab === 'columns' && '✍️ 신학 칼럼 관리'}
                            {activeTab === 'site' && '⚙️ 사이트 설정'}
                            {activeTab === 'intro' && '📖 교회소개 관리'}
                            {activeTab === 'staff' && '👥 섬기는 분들 관리'}
                            {activeTab === 'calendar' && '📅 교회일정 관리'}
                            {activeTab === 'location' && '📍 오시는길 관리'}
                            {activeTab === 'education_ministry' && '🎓 교육 및 사역 관리'}
                            {activeTab === 'mission' && '🌏 선교와 전도 관리'}
                            {activeTab === 'users' && '🔐 회원 가입 승인 관리'}
                        </h1>
                        <p className="flex items-center gap-2 text-sm mt-2 font-medium">
                            {isFirebaseConfigured ? (
                                <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full flex items-center gap-1.5 border border-emerald-100">
                                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                    Live Connection Active
                                </span>
                            ) : (
                                <span className="bg-amber-50 text-amber-600 px-3 py-1 rounded-full flex items-center gap-1.5 border border-amber-100">
                                    <span className="w-2 h-2 bg-amber-500 rounded-full" />
                                    Offline (JSON Preview)
                                </span>
                            )}
                        </p>
                    </div>
                    {isLoading && <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>}
                    {!showAddForm && activeTab !== 'site' && activeTab !== 'intro' && activeTab !== 'general' && activeTab !== 'worship' && activeTab !== 'prayer' && activeTab !== 'education_ministry' && activeTab !== 'location' && activeTab !== 'mission' && (
                        <div className="flex gap-2">
                            {(activeTab === 'sermons' || activeTab === 'columns' || activeTab === 'notice') && (
                                <button
                                    onClick={() => {
                                        const list = activeTab === 'sermons' ? sermons : activeTab === 'columns' ? columns : notices;
                                        const setList = activeTab === 'sermons' ? setSermons : activeTab === 'columns' ? setColumns : setNotices;
                                        const collectionName = activeTab === 'sermons' ? 'sermons' : activeTab === 'columns' ? 'columns' : 'notices';
                                        handleSortByDate(list, setList, collectionName);
                                    }}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-3.5 rounded-2xl font-bold transition-all flex items-center gap-2 active:scale-95"
                                >
                                    <Clock size={20} /> 최신순 정렬
                                </button>
                            )}
                            <button
                                onClick={() => {
                                    setEditingId(null);
                                    setFormData({
                                        ...formData,
                                        title: '', date: '', preacher: '', youtubeId: '', fileUrl: '', fileUrl2: '', category: '공지', content: '', important: false, type: 'image',
                                        staffName: '', staffRole: '', staffEmail: '', staffPhotoUrl: '', thumbnailUrl: '',
                                        note: '', eventType: 'default',
                                        startDate: '', endDate: '', staffEnglishName: ''
                                    });
                                    setStaffFile(null);
                                    setFile(null);
                                    setFile2(null);
                                    setShowAddForm(true);
                                }}
                                className="bg-primary hover:bg-primary-dark text-white px-6 py-3.5 rounded-2xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center gap-2 active:scale-95"
                            >
                                <Plus size={20} /> 새 항목 등록하기
                            </button>
                        </div>
                    )}
                </header>

                {uploadProgressData.isUploading && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                        <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl flex flex-col items-center">
                            <Upload size={48} className="text-primary mb-4 animate-bounce" />
                            <h3 className="text-lg font-black text-gray-800 mb-2">파일 업로드 중...</h3>
                            <p className="text-sm font-bold text-gray-500 mb-6 text-center break-all">{uploadProgressData.fileName}</p>
                            
                            <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden mb-2 relative">
                                <div 
                                    className="h-full bg-primary transition-all duration-300 ease-out"
                                    style={{ width: `${uploadProgressData.progress}%` }}
                                ></div>
                            </div>
                            <div className="text-center w-full flex justify-between text-xs font-black text-gray-400">
                                <span>{Math.round(uploadProgressData.progress)}%</span>
                                <span>100%</span>
                            </div>

                            {uploadProgressData.progress === 0 && (
                                <p className="text-[11px] text-amber-500 font-bold mt-4 text-center animate-pulse">
                                    업로드 대기 중입니다. 잠시만 기다려주세요...<br/>
                                    (0%에서 멈춘 경우 네트워크 연결을 확인하세요)
                                </p>
                            )}

                            <p className="text-[10px] text-red-400 font-bold mt-4 text-center">
                                * 업로드가 완료될 때까지 창을 닫거나 이동하지 마세요.<br/>파일 크기에 따라 시간이 걸릴 수 있습니다.
                            </p>

                            <button 
                                onClick={() => {
                                    if (window.confirm('업로드를 취소하시겠습니까?')) {
                                        setUploadProgressData({ isUploading: false, progress: 0, fileName: '' });
                                        setIsLoading(false);
                                        window.location.reload(); // Hard reset to kill any hanging promises
                                    }
                                }}
                                className="mt-6 px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-xl text-xs font-bold transition-all"
                            >
                                업로드 취소
                            </button>
                        </div>
                    </div>
                )}

                {/* Form Section */}
                {showAddForm && activeTab !== 'site' && activeTab !== 'staff' && activeTab !== 'general' && activeTab !== 'worship' && activeTab !== 'prayer' && activeTab !== 'education_ministry' && activeTab !== 'location' && (
                    <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 mb-10 animate-fade-in-up">
                        <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-50">
                            <h2 className="text-xl font-bold flex items-center gap-2 text-gray-700">
                                <Plus size={22} className="text-accent" />
                                {activeTab === 'sermons' ? (editingId ? '설교 정보 수정' : '새 설교 정보 입력') :
                                    activeTab === 'bulletins' ? (editingId ? '주보 정보 수정' : '새 주보 정보 입력') :
                                        activeTab === 'gallery' ? (editingId ? '갤러리 수정' : '새 갤러리 항목 등록') :
                                            activeTab === 'columns' ? (editingId ? '신학 칼럼 수정' : '새 신학 칼럼 등록') :
                                                activeTab === 'staff' ? (editingId ? '섬기는 분 정보 수정' : '새 섬기는 분 등록') :
                                                    activeTab === 'calendar' ? (editingId ? `교회 일정 수정: ${formData.title || ''} (${formData.startDate || ''})` : '새 일정 등록') :
                                                        activeTab === 'notice' ? (editingId ? '공지사항 수정' : '새 공지사항 등록') : '정보 수정'}
                            </h2>
                            <button onClick={() => setShowAddForm(false)} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-50 rounded-full">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-gray-500 ml-1">제목 (Korean Title)</label>
                                <input
                                    type="text"
                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 select-none outline-none"
                                    placeholder="예: 2026년 1월 25일 주보"
                                    required={activeTab !== 'staff'}
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-blue-500 ml-1">English Title</label>
                                <input
                                    type="text"
                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 select-none outline-none"
                                    placeholder="English version of the title"
                                    value={formData.titleEn}
                                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                                />
                                <p className="text-[10px] text-gray-400 ml-1 font-medium italic">
                                    {activeTab === 'notice' ? 'English Title' : ''}
                                </p>
                            </div>

                            {activeTab === 'calendar' && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">시작일 (Start Date)</label>
                                        <input
                                            type="date"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans font-bold"
                                            required
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">종료일 (End Date)</label>
                                        <input
                                            type="date"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans font-bold"
                                            required
                                            value={formData.endDate}
                                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">메모 (Note - 선택사항)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="일정에 대한 간단한 설명"
                                            value={formData.note || ''}
                                            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">English Note</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="Brief description in English"
                                            value={formData.noteEn || ''}
                                            onChange={(e) => setFormData({ ...formData, noteEn: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">일정 구분 (Event Type)</label>
                                        <div className="flex gap-4">
                                            <label className="flex items-center gap-2 px-5 py-3.5 bg-gray-50 rounded-2xl border border-gray-200 cursor-pointer text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all">
                                                <input
                                                    type="radio"
                                                    name="eventType"
                                                    value="default"
                                                    checked={formData.eventType !== 'special'}
                                                    onChange={() => setFormData({ ...formData, eventType: 'default' })}
                                                    className="w-4 h-4 text-primary focus:ring-primary"
                                                />
                                                일반 일정 (기본)
                                            </label>
                                            <label className="flex items-center gap-2 px-5 py-3.5 bg-rose-50/50 rounded-2xl border border-rose-200 cursor-pointer text-sm font-bold text-rose-700 hover:bg-rose-50 transition-all">
                                                <input
                                                    type="radio"
                                                    name="eventType"
                                                    value="special"
                                                    checked={formData.eventType === 'special'}
                                                    onChange={() => setFormData({ ...formData, eventType: 'special' })}
                                                    className="w-4 h-4 text-accent focus:ring-accent"
                                                />
                                                ★ 특별 일정 (달력 및 메인 화면 강조)
                                            </label>
                                        </div>
                                    </div>
                                </>
                            )}
                            {activeTab !== 'calendar' && (
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">발행일 (Service Date)</label>
                                    <input
                                        type="date"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans font-bold"
                                        required={activeTab !== 'calendar' && activeTab !== 'staff'}
                                        value={formData.date}
                                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    />
                                    <p className="text-[10px] text-gray-400 ml-1 font-medium">* 실제 홈페이지에 표시될 날짜입니다. 미리 올리실 경우 해당 주일 날짜를 선택해 주세요.</p>
                                </div>
                            )}

                            {activeTab === 'sermons' && (
                                <>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">설교자 (Korean Preacher)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="이남규 목사"
                                            value={formData.preacher}
                                            onChange={(e) => setFormData({ ...formData, preacher: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">English Preacher</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="Pastor Namgyu Lee"
                                            value={formData.preacherEn}
                                            onChange={(e) => setFormData({ ...formData, preacherEn: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">Youtube 영상 링크</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="https://www.youtube.com/watch?v=..."
                                            required
                                            value={formData.youtubeId}
                                            onChange={(e) => setFormData({ ...formData, youtubeId: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">설교원문보기 링크 (URL - 선택사항)</label>
                                        <input
                                            type="url"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            placeholder="https://drive.google.com/..."
                                            value={formData.link || ''}
                                            onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                                        />
                                        <p className="text-[10px] text-gray-400 ml-1 font-medium">* 설교 원문 텍스트 또는 문서(구글 드라이브, PDF 등)의 링크 주소를 입력해주세요.</p>
                                    </div>
                                </>
                            )}

                            {activeTab === 'bulletins' && (
                                <div className="space-y-6 md:col-span-2">
                                    <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex gap-4">
                                        <div className="text-blue-500 shrink-0">
                                            <ExternalLink size={24} />
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-bold text-blue-900 mb-1">💡 구글 드라이브 주보 등록 팁</p>
                                            <p className="text-blue-800/70 leading-relaxed">
                                                구글 드라이브에 파일을 올리고 <strong>'링크가 있는 모든 사용자'</strong>가 볼 수 있게 공유 설정을 하신 뒤, 아래 링크 칸에 붙여넣어 주세요!
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">주보 1면 / 파일 링크 (URL)</label>
                                            <input
                                                type="url"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                                placeholder="https://drive.google.com/..."
                                                value={formData.fileUrl}
                                                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">주보 2면 / 파일 링크 (선택사항)</label>
                                            <input
                                                type="url"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                                placeholder="https://drive.google.com/..."
                                                value={formData.fileUrl2}
                                                onChange={(e) => setFormData({ ...formData, fileUrl2: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="relative flex items-center gap-4 py-2">
                                        <div className="flex-grow border-t border-gray-100"></div>
                                        <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">혹은 파일 직접 업로드</span>
                                        <div className="flex-grow border-t border-gray-100"></div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-80">
                                        <div className="relative group">
                                            <input
                                                type="file"
                                                accept=".pdf"
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                onChange={(e) => setFile(e.target.files[0])}
                                            />
                                            <div className={clsx(
                                                "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all text-center",
                                                file ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                                            )}>
                                                {file ? (
                                                    <div className="flex items-center gap-2">
                                                        <Check size={16} className="text-emerald-600" />
                                                        <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[120px]">{file.name}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-gray-400">1면 파일 선택</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="relative group">
                                            <input
                                                type="file"
                                                accept=".pdf"
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                onChange={(e) => setFile2(e.target.files[0])}
                                            />
                                            <div className={clsx(
                                                "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all text-center",
                                                file2 ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                                            )}>
                                                {file2 ? (
                                                    <div className="flex items-center gap-2">
                                                        <Check size={16} className="text-emerald-600" />
                                                        <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[120px]">{file2.name}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[10px] font-bold text-gray-400">2면 파일 선택</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}



                            {activeTab === 'gallery' && (
                                <div className="space-y-6 md:col-span-2">
                                    <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 flex gap-4">
                                        <div className="text-blue-500 shrink-0">
                                            <ImageIcon size={24} />
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-bold text-blue-900 mb-1">💡 갤러리 활용 팁</p>
                                            <p className="text-blue-800/70 leading-relaxed text-xs">
                                                • <strong>사진</strong>: '사진 파일 선택' 버튼으로 직접 올리거나 이미지 주소를 넣으세요.<br />
                                                • <strong>영상</strong>: 유튜브 주소를 '이미지 또는 영상 링크' 칸에 붙여넣으세요.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">이미지 또는 영상 링크 (URL) - 여러 개 입력 시 줄바꿈으로 구분</label>
                                            <textarea
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans h-32 resize-none"
                                                placeholder="https://..."
                                                value={formData.fileUrl}
                                                onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">콘텐츠 종류</label>
                                            <select
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                                value={formData.type}
                                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                            >
                                                <option value="image">사진 (Image)</option>
                                                <option value="video">영상 (Video)</option>
                                                <option value="audio">음악 (Music)</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label htmlFor="gallery-file-upload" className="text-sm font-bold text-gray-500 ml-1 cursor-pointer">
                                                    {formData.type === 'audio' ? '🎵 음악 원본 파일 업로드' : (formData.type === 'video' ? '🎬 영상 원본 파일 업로드' : '📸 사진 파일 업로드 (다중 선택 가능)')}
                                                </label>
                                                <div className="relative group">
                                                    <input
                                                        type="file"
                                                        multiple
                                                        id="gallery-file-upload"
                                                        accept={formData.type === 'audio' ? 'audio/*' : (formData.type === 'video' ? 'video/*' : 'image/*')}
                                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                        onChange={(e) => setGalleryFiles(Array.from(e.target.files))}
                                                    />
                                                    <div className={clsx(
                                                        "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all min-h-[160px]",
                                                        galleryFiles.length > 0 ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                                                    )}>
                                                        {galleryFiles.length > 0 ? (
                                                            <div className="flex flex-col items-center text-center">
                                                                <Check size={24} className="text-emerald-600 mb-2" />
                                                                <span className="text-sm font-bold text-emerald-700">
                                                                    {galleryFiles.length === 1 ? galleryFiles[0].name : `${galleryFiles.length}개의 파일 선택됨`}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <div className="flex flex-col items-center gap-2 text-center">
                                                                <Upload size={28} className="text-gray-400" />
                                                                <span className="text-xs font-bold text-gray-400">
                                                                    이곳을 클릭하여 파일 선택
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* File Preview Area */}
                                                {galleryFiles.length > 0 && (
                                                    <div className="mt-4 grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                                        {galleryFiles.map((file, idx) => (
                                                            <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group shadow-sm bg-white">
                                                                {file.type.startsWith('image/') ? (
                                                                    <img 
                                                                        src={URL.createObjectURL(file)} 
                                                                        className="w-full h-full object-cover" 
                                                                        alt="Preview" 
                                                                        onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                                                                    />
                                                                ) : (
                                                                    <div className="w-full h-full bg-slate-50 flex items-center justify-center text-slate-400">
                                                                        {file.type.startsWith('video/') ? <Video size={24} /> : <FileText size={24} />}
                                                                    </div>
                                                                )}
                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setGalleryFiles(prev => prev.filter((_, i) => i !== idx))}
                                                                        className="bg-red-500 text-white rounded-full p-1.5 hover:scale-110 transition-transform shadow-lg"
                                                                    >
                                                                        <X size={14} />
                                                                    </button>
                                                                </div>
                                                                <div className="absolute bottom-0 inset-x-0 bg-black/60 px-1.5 py-0.5">
                                                                    <p className="text-[8px] text-white font-medium truncate">{file.name}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {(formData.type === 'video' || formData.type === 'audio') && (
                                            <div className="space-y-4 bg-primary/5 p-5 rounded-2xl border border-primary/10 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-bl-full -mr-4 -mt-4 opacity-50 pointer-events-none"></div>
                                                <h4 className="text-sm font-black text-primary flex items-center gap-2">
                                                    <ImageIcon size={16} />
                                                    썸네일(미리보기) 이미지 업로드
                                                </h4>
                                                <p className="text-[11px] text-primary/70 leading-tight">
                                                    영상이나 음악이 갤러리 목록에서 예쁘게 보이려면 썸네일 이미지를 등록해주세요. (필수 권장)
                                                </p>
                                                
                                                <div className="space-y-4 pt-2">
                                                    <div className="relative group">
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                            onChange={(e) => setThumbnailFile(e.target.files[0])}
                                                        />
                                                        <div className={clsx(
                                                            "w-full border-2 border-dashed rounded-xl p-4 flex items-center justify-center transition-all min-h-[80px]",
                                                            thumbnailFile ? "border-primary bg-white shadow-sm" : "border-primary/20 bg-white/50 group-hover:border-primary/40"
                                                        )}>
                                                            {thumbnailFile ? (
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-10 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                                                                        <img src={URL.createObjectURL(thumbnailFile)} className="w-full h-full object-cover" />
                                                                    </div>
                                                                    <span className="text-xs font-bold text-primary truncate max-w-[150px]">{thumbnailFile.name}</span>
                                                                    <button type="button" onClick={(e) => { e.stopPropagation(); setThumbnailFile(null); }} className="p-1 hover:bg-primary/10 text-primary rounded-full z-20 relative">
                                                                        <X size={12} />
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <div className="flex flex-col items-center gap-1 text-center">
                                                                    <Upload size={16} className="text-primary/60" />
                                                                    <span className="text-[10px] font-bold text-primary/60">이미지 파일 첨부</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <div className="h-px bg-primary/10 flex-grow"></div>
                                                        <span className="text-[9px] font-black text-primary/40 uppercase">또는 링크 사용</span>
                                                        <div className="h-px bg-primary/10 flex-grow"></div>
                                                    </div>

                                                    <div className="flex gap-3">
                                                        <input
                                                            type="url"
                                                            className="flex-grow p-3 bg-white border border-primary/20 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-xs"
                                                            placeholder="썸네일 이미지 주소 (https://...)"
                                                            value={formData.thumbnailUrl || ''}
                                                            onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                                                        />
                                                        {formData.thumbnailUrl && (
                                                            <div className="w-10 h-10 rounded overflow-hidden border border-primary/20 bg-white flex-shrink-0">
                                                                <img 
                                                                    src={formData.thumbnailUrl.includes('google.com') ? dbService.formatDriveImage(formData.thumbnailUrl, 'w200') : formData.thumbnailUrl} 
                                                                    className="w-full h-full object-cover" 
                                                                    onError={(e) => e.target.src = 'https://via.placeholder.com/100?text=Error'}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'columns' && (
                                <div className="space-y-6 md:col-span-2">
                                    <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-100 flex gap-4">
                                        <div className="text-emerald-500 shrink-0">
                                            <BookOpen size={24} />
                                        </div>
                                        <div className="text-sm">
                                            <p className="font-bold text-emerald-900 mb-1">💡 신학 칼럼 등록 안내</p>
                                            <p className="text-emerald-800/70 leading-relaxed text-xs">
                                                칼럼의 종류(문서, 사진, 영상)를 선택하고 링크를 입력하거나 파일을 직접 업로드해 주세요. <br />
                                                <strong>영상</strong>인 경우 유튜브 링크를, <strong>사진</strong>이나 <strong>문서</strong>는 구글 드라이브 링크를 추천합니다.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">칼럼 종류 (Content Type)</label>
                                            <select
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold"
                                                value={formData.fileType}
                                                onChange={(e) => setFormData({ ...formData, fileType: e.target.value })}
                                            >
                                                <option value="pdf">문서 (PDF/Doc)</option>
                                                <option value="image">사진 (Image)</option>
                                                <option value="video">영상 (Video/YouTube)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">작성자 (Korean Author)</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                                placeholder="이남규 목사"
                                                value={formData.author}
                                                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-blue-500 ml-1">English Author</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                                placeholder="Pastor Namgyu Lee"
                                                value={formData.authorEn}
                                                onChange={(e) => setFormData({ ...formData, authorEn: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">파일 또는 영상 주소 (URL)</label>
                                        <input
                                            type="url"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                            placeholder={formData.fileType === 'video' ? "https://www.youtube.com/watch?v=..." : "https://drive.google.com/..."}
                                            value={formData.fileUrl}
                                            onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">페이스북 원본 링크 (Facebook URL)</label>
                                        <input
                                            type="url"
                                            className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                            placeholder="https://www.facebook.com/..."
                                            value={formData.facebookUrl}
                                            onChange={(e) => setFormData({ ...formData, facebookUrl: e.target.value })}
                                        />
                                    </div>

                                    {formData.fileType !== 'video' && (
                                        <div className="space-y-2 opacity-80">
                                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">또는 파일 직접 업로드</label>
                                            <div className="relative group">
                                                <input
                                                    type="file"
                                                    accept={formData.fileType === 'image' ? 'image/*' : '.pdf,.doc,.docx'}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    onChange={(e) => setFile(e.target.files[0])}
                                                />
                                                <div className={clsx(
                                                    "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all",
                                                    file ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                                                )}>
                                                    {file ? (
                                                        <div className="flex items-center gap-2">
                                                            <Check size={16} className="text-emerald-600" />
                                                            <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[200px]">{file.name}</span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload size={20} className="text-gray-400" />
                                                            <span className="text-[10px] font-bold text-gray-400">파일 선택</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'notice' && (
                                <div className="space-y-6 md:col-span-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">내용 (Korean Content)</label>
                                        <textarea
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-32 resize-none"
                                            placeholder="내용을 입력하세요."
                                            required
                                            value={formData.content}
                                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">English Content</label>
                                        <textarea
                                            className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-32 resize-none"
                                            placeholder="Enter English content."
                                            value={formData.contentEn}
                                            onChange={(e) => setFormData({ ...formData, contentEn: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-500 ml-1">
                                                {activeTab === 'notice' ? '첨부 이미지 링크 (줄마다 1개씩 최대 6개)' : '배경 이미지 링크 (URL)'}
                                            </label>
                                            {activeTab === 'notice' ? (
                                                <>
                                                    <textarea
                                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans text-xs h-36 resize-none"
                                                        placeholder={"구글 드라이브 링크를 줄마다 하나씩 붙여넣으세요 (최대 6개):\nhttps://drive.google.com/file/d/.../view\nhttps://drive.google.com/file/d/.../view\nhttps://drive.google.com/file/d/.../view"}
                                                        value={formData.fileUrl}
                                                        onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                                    />
                                                    <p className="text-[10px] text-amber-600 font-semibold ml-1">
                                                        💡 구글 드라이브 공유 링크를 줄마다 하나씩 입력하세요. 입력한 순서대로 슬라이드에 표시됩니다.
                                                    </p>
                                                </>
                                            ) : (
                                                <input
                                                    type="url"
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                                    placeholder="https://..."
                                                    value={formData.fileUrl}
                                                    onChange={(e) => setFormData({ ...formData, fileUrl: e.target.value })}
                                                />
                                            )}
                                        </div>
                                        <div className="space-y-2 opacity-80">
                                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">
                                                {activeTab === 'notice' ? '파일 직접 업로드' : '이미지 직접 업로드'}
                                            </label>
                                            <div className="relative group">
                                                <input
                                                    type="file"
                                                    multiple={activeTab === 'notice'}
                                                    accept="image/*"
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    onChange={(e) => {
                                                        if (activeTab === 'notice') {
                                                            setGalleryFiles(Array.from(e.target.files));
                                                        } else {
                                                            setFile(e.target.files[0]);
                                                        }
                                                    }}
                                                />
                                                <div className={clsx(
                                                    "w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center transition-all",
                                                    (activeTab === 'notice' ? galleryFiles.length > 0 : file) ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50 group-hover:border-primary/30"
                                                )}>
                                                    {(activeTab === 'notice' ? galleryFiles.length > 0 : file) ? (
                                                        <div className="flex items-center gap-2">
                                                            <Check size={16} className="text-emerald-600" />
                                                            <span className="text-[10px] font-bold text-emerald-700 truncate max-w-[200px]">
                                                                {activeTab === 'notice' 
                                                                    ? (galleryFiles.length === 1 ? galleryFiles[0].name : `${galleryFiles.length}개의 이미지 선택됨`)
                                                                    : file.name}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-1">
                                                            <Upload size={20} className="text-gray-400" />
                                                            <span className="text-[10px] font-bold text-gray-400">
                                                                {activeTab === 'notice' ? '사진 선택 (다중 선택 가능)' : '사진 선택'}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {activeTab === 'notice' && (
                                        <div className="space-y-2 mt-4 p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-center justify-between col-span-2">
                                            <div>
                                                <label className="text-sm font-bold text-amber-900 block">📢 이 공지사항을 홈페이지 팝업으로 띄우기</label>
                                                <p className="text-xs text-amber-700/80">활성화하면 사용자가 홈페이지를 방문할 때 팝업창에 이 공지가 노출됩니다.</p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={formData.showPopup || false}
                                                onChange={(e) => setFormData({ ...formData, showPopup: e.target.checked })}
                                                className="w-6 h-6 rounded text-primary focus:ring-primary/20 accent-primary"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="md:col-span-2 pt-4 flex gap-4">
                                <button type="submit" className="flex-grow bg-accent text-white py-4 rounded-2xl font-bold shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all">
                                    {editingId ? '수정사항 저장하기' : '확인하고 등록하기'}
                                </button>
                                <button type="button" onClick={() => setShowAddForm(false)} className="px-8 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200 transition-all">
                                    취소
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Staff Form */}
                {
                    showAddForm && activeTab === 'staff' && (
                        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 mb-10 animate-fade-in-up">
                            <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-50">
                                <h2 className="text-xl font-bold flex items-center gap-2 text-gray-700">
                                    <Plus size={22} className="text-accent" /> {editingId ? '섬기는 분 정보 수정' : '새 섬기는 분 등록'}
                                </h2>
                                <button onClick={() => { setShowAddForm(false); setEditingId(null); }} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-50 rounded-full">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">이름 (Name)</label>
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                        value={formData.staffName}
                                        onChange={(e) => setFormData({ ...formData, staffName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">영문 이름 (English Name)</label>
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                        placeholder="예: LEE NAMGYU"
                                        value={formData.staffEnglishName}
                                        onChange={(e) => setFormData({ ...formData, staffEnglishName: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">직분/역할 (Korean Role)</label>
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                        placeholder="예: 담임목사, 교육전도사"
                                        value={formData.staffRole}
                                        onChange={(e) => setFormData({ ...formData, staffRole: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-blue-500 ml-1">English Role</label>
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                        placeholder="e.g., Senior Pastor"
                                        value={formData.staffEnglishRole}
                                        onChange={(e) => setFormData({ ...formData, staffEnglishRole: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">이메일 (Email)</label>
                                    <input
                                        type="text"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                        value={formData.staffEmail}
                                        onChange={(e) => setFormData({ ...formData, staffEmail: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-sm font-bold text-blue-500 ml-1">English Biography / Description (For About page)</label>
                                    <textarea
                                        className="w-full p-4 bg-blue-50/50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-32 resize-none leading-relaxed"
                                        placeholder="Enter english biography lines (use enter to create bullets if needed)"
                                        value={formData.staffHistoryEn || ''}
                                        onChange={(e) => setFormData({ ...formData, staffHistoryEn: e.target.value })}
                                    />
                                    <p className="text-[10px] text-gray-400 font-medium ml-1 mt-1">* This description will be shown on the English version of the About page.</p>
                                </div>

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">사진 주소 (URL - 구글링크 등)</label>
                                        <input
                                            type="text"
                                            id="drive-input-staffPhotoUrl"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                            placeholder="https://drive.google.com/..."
                                            value={formData.staffPhotoUrl || ''}
                                            onChange={(e) => setFormData({ ...formData, staffPhotoUrl: e.target.value })}
                                        />
                                        <p className="text-[10px] text-blue-500 font-bold mt-1 ml-2">* 파일 업로드가 안 될 경우, 여기에 구글 드라이브 링크를 넣으세요.</p>
                                    </div>
                                    <div className="flex gap-2 px-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const inputElement = document.getElementById('drive-input-staffPhotoUrl');
                                                const input = inputElement?.value;
                                                if (input && input.includes('drive.google.com')) {
                                                    const formatted = dbService.formatDriveImage(input);
                                                    setFormData({ ...formData, staffPhotoUrl: formatted });
                                                    alert('✅ 드라이브 이미지가 변환되었습니다!');
                                                } else {
                                                    alert('구글 드라이브 링크를 먼저 입력해주세요.');
                                                }
                                            }}
                                            className="flex-grow py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1.5"
                                        >
                                            🖼️ 이미지로 변환
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">본인 사진 직접 업로드 (프로필)</label>
                                    <div className="space-y-4">
                                        <p className="font-bold text-sm text-gray-700">관리자 사진 업로드</p>

                                        {/* Standard Native Input for maximum reliability */}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="block w-full text-sm text-slate-500
                                                file:mr-4 file:py-2 file:px-4
                                                file:rounded-full file:border-0
                                                file:text-sm file:font-semibold
                                                file:bg-emerald-50 file:text-emerald-700
                                                hover:file:bg-emerald-100
                                            "
                                            onChange={(e) => {
                                                // File selected
                                                if (e.target.files && e.target.files[0]) {
                                                    setStaffFile(e.target.files[0]);
                                                }
                                            }}
                                        />

                                        {staffFile && (
                                            <button
                                                type="button"
                                                onClick={() => setStaffFile(null)}
                                                className="text-xs text-red-500 underline font-bold"
                                            >
                                                [선택 취소] (링크로 올리려면 취소를 눌러주세요)
                                            </button>
                                        )}

                                        {/* Preview Area */}
                                        <div className="flex justify-center p-4 bg-gray-50 rounded-xl border border-gray-100">
                                            {staffFile ? (
                                                <div className="text-center">
                                                    <img
                                                        src={URL.createObjectURL(staffFile)}
                                                        alt="New File"
                                                        className="w-32 h-32 rounded-full object-cover mx-auto mb-2 border-4 border-emerald-200"
                                                    />
                                                    <p className="text-xs text-emerald-600 font-bold">새로운 사진 선택됨</p>
                                                </div>
                                            ) : formData.staffPhotoUrl ? (
                                                <div className="text-center">
                                                    <img
                                                        src={formData.staffPhotoUrl}
                                                        alt="Current"
                                                        className="w-32 h-32 rounded-full object-cover mx-auto mb-2 border-4 border-gray-200"
                                                        onError={(e) => e.target.style.display = 'none'}
                                                    />
                                                    <p className="text-xs text-gray-500">현재 등록된 사진</p>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-gray-400">사진이 선택되지 않았습니다.</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-2 pt-4 flex gap-4">
                                    <button
                                        type="button"
                                        onClick={(e) => handleStaffSubmit(e)}
                                        disabled={isLoading}
                                        className="flex-grow bg-accent text-white py-4 rounded-2xl font-bold shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                                        {isLoading ? '저장 중...' : (editingId ? '수정 완료' : '등록하기')}
                                    </button>
                                    <button type="button" onClick={() => { setShowAddForm(false); setEditingId(null); }} className="px-8 py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold hover:bg-gray-200 transition-all">
                                        취소
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
                {/* Prayer Management Section */}
                {
                    activeTab === 'prayer' && (
                        <section className="space-y-12 animate-fade-in">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-primary">중보기도 관리</h2>
                                    <p className="text-gray-500 mt-2 font-medium">중보기도 페이지의 상단 이미지와 기도 제목을 관리합니다.</p>
                                </div>
                                <button
                                    onClick={handleFormSubmit}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                                >
                                    {isLoading ? <span className="animate-pulse">저장 중...</span> : <><Check size={20} /> 설정 저장하기</>}
                                </button>
                            </div>

                            <div className="space-y-8">
                                {/* EmailJS Configuration Section */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><Mail size={20} /></div>
                                        이메일 발송 설정 (EmailJS Configuration)
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium">
                                        중보기도 요청을 이메일로 받기 위한 EmailJS 설정입니다. (발급받은 키 값을 입력해 주세요)
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">Service ID</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/10 outline-none font-mono text-sm"
                                                placeholder="예: service_xxxxxx"
                                                value={formData.emailjsServiceId}
                                                onChange={(e) => setFormData({ ...formData, emailjsServiceId: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">Template ID</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/10 outline-none font-mono text-sm"
                                                placeholder="예: template_xxxxxx"
                                                value={formData.emailjsTemplateId}
                                                onChange={(e) => setFormData({ ...formData, emailjsTemplateId: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">Public Key</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/10 outline-none font-mono text-sm"
                                                placeholder="예: xxxxxxxx-xxxx-xxxx"
                                                value={formData.emailjsPublicKey}
                                                onChange={(e) => setFormData({ ...formData, emailjsPublicKey: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-6 space-y-2">
                                        <label className="text-sm font-bold text-gray-600 ml-1">수신자 이메일 목록 (Receivers)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-indigo-500/10 outline-none font-medium text-sm"
                                            placeholder="예: email1@example.com, email2@example.com, email3@example.com (쉼표로 구분)"
                                            value={formData.emailjsReceivers}
                                            onChange={(e) => setFormData({ ...formData, emailjsReceivers: e.target.value })}
                                        />
                                        <p className="text-xs text-gray-400 ml-1">* 최대 3개의 이메일까지 입력 가능하며, 쉼표(,)로 구분해 주세요.</p>
                                    </div>
                                </div>
                                {/* Intro Photo Banner Section */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-primary/10 rounded-xl text-primary"><ImageIcon size={20} /></div>
                                        소개 사진 배너 (Intro Photo Banner)
                                    </h3>
                                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div className="max-w-2xl">
                                            <BannerManager
                                                label="소개 섹션 하단 이미지 배너"
                                                value={formData.prayerIntroImage}
                                                fieldName="prayerIntroImage"
                                                bannerFiles={bannerFiles}
                                                setBannerFiles={setBannerFiles}
                                                onChange={(val) => setFormData(prev => ({ ...prev, prayerIntroImage: val }))}
                                                aspectRatio="aspect-video"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-400 mt-4 ml-1">
                                            * 중보기도 소개 문구 바로 아래에 표시되는 가로형 배너 이미지입니다.
                                        </p>
                                    </div>
                                </div>

                                {/* Prayer Topics Section */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-accent/10 rounded-xl text-accent"><Heart size={20} /></div>
                                        보내심을 받은 생명의소리 교회 기도 제목
                                    </h3>

                                    <div className="space-y-8">
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-gray-600 ml-1">사역의 핵심 가치 섹션 타이틀 (Korean Title)</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                        placeholder="예: 중보기도 사역의 핵심 가치"
                                                        value={formData.prayerCoreValuesTitle || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerCoreValuesTitle: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-blue-500 ml-1">English Core Values Title</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                        placeholder="Enter English Title"
                                                        value={formData.prayerCoreValuesTitleEn || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerCoreValuesTitleEn: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-gray-600 ml-1">사역의 핵심 가치 (Korean Core Values)</label>
                                                    <textarea
                                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                        placeholder="예: 하나님과의 친밀함, 정결한 삶..."
                                                        value={formData.prayerCoreValues}
                                                        onChange={(e) => setFormData({ ...formData, prayerCoreValues: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-blue-500 ml-1">English Core Values Content</label>
                                                    <textarea
                                                        className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                        placeholder="Enter English core values"
                                                        value={formData.prayerCoreValuesEn}
                                                        onChange={(e) => setFormData({ ...formData, prayerCoreValuesEn: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">중보기도부 목표 섹션 타이틀 (Korean Title)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                    placeholder="예: 중보기도부 목표"
                                                    value={formData.prayerGoalsTitle || ''}
                                                    onChange={(e) => setFormData({ ...formData, prayerGoalsTitle: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Goals Title</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                    placeholder="Enter English Title"
                                                    value={formData.prayerGoalsTitleEn || ''}
                                                    onChange={(e) => setFormData({ ...formData, prayerGoalsTitleEn: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">중보기도부 목표 (Korean Goals)</label>
                                                <textarea
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                    placeholder="예: 기도의 용사를 양성하고..."
                                                    value={formData.prayerGoals}
                                                    onChange={(e) => setFormData({ ...formData, prayerGoals: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Goals Content</label>
                                                <textarea
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                    placeholder="Enter English goals"
                                                    value={formData.prayerGoalsEn}
                                                    onChange={(e) => setFormData({ ...formData, prayerGoalsEn: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">운영시간 섹션 타이틀 (Korean Title)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                    placeholder="예: 운영시간"
                                                    value={formData.prayerHoursTitle || ''}
                                                    onChange={(e) => setFormData({ ...formData, prayerHoursTitle: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Hours Title</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold"
                                                    placeholder="Enter English Title"
                                                    value={formData.prayerHoursTitleEn || ''}
                                                    onChange={(e) => setFormData({ ...formData, prayerHoursTitleEn: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">운영시간 (Korean Operating Hours)</label>
                                                <textarea
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                    placeholder="예: 매주 금요일 오후 8시..."
                                                    value={formData.prayerHours}
                                                    onChange={(e) => setFormData({ ...formData, prayerHours: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Operating Hours Content</label>
                                                <textarea
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-32 resize-none leading-relaxed"
                                                    placeholder="Enter English hours (e.g., Every Friday 8pm)"
                                                    value={formData.prayerHoursEn}
                                                    onChange={(e) => setFormData({ ...formData, prayerHoursEn: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-4 mb-8 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-gray-600 ml-1">기도제목 섹션 타이틀 (Korean Title)</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold text-lg"
                                                        placeholder="예: 생명의 소리 교회 중보기도 내용"
                                                        value={formData.prayerTopicsTitle || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerTopicsTitle: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-blue-500 ml-1">English Topics Title</label>
                                                    <input
                                                        type="text"
                                                        className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-bold text-lg"
                                                        placeholder="Enter English Title"
                                                        value={formData.prayerTopicsTitleEn || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerTopicsTitleEn: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-gray-600 ml-1">기도제목 섹션 서브타이틀 (Korean Subtitle)</label>
                                                    <textarea
                                                        className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-24 resize-none leading-relaxed"
                                                        placeholder="예: 우리 교회는 서로를 위해 기도하는 공동체입니다..."
                                                        value={formData.prayerTopicsSubtitle || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerTopicsSubtitle: e.target.value })}
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-sm font-bold text-blue-500 ml-1">English Topics Subtitle</label>
                                                    <textarea
                                                        className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-24 resize-none leading-relaxed"
                                                        placeholder="Enter English Subtitle"
                                                        value={formData.prayerTopicsSubtitleEn || ''}
                                                        onChange={(e) => setFormData({ ...formData, prayerTopicsSubtitleEn: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <p className="text-xs text-gray-400 ml-1">* 줄바꿈을 하려면 Enter를 누르거나 &lt;br/&gt; 태그를 사용하세요.</p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">교회를 위한 기도 (Korean Prayer for Church)</label>
                                                <textarea
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-48 resize-none leading-relaxed"
                                                    placeholder="예: 1. 2026년 표어...&#13;&#10;2. 비전..."
                                                    value={formData.prayerChurchTopics2026}
                                                    onChange={(e) => setFormData({ ...formData, prayerChurchTopics2026: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Prayer for Church</label>
                                                <textarea
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-48 resize-none leading-relaxed"
                                                    placeholder="Enter English prayer topics for the church"
                                                    value={formData.prayerChurchTopics2026En}
                                                    onChange={(e) => setFormData({ ...formData, prayerChurchTopics2026En: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">공동기도제목 (Korean Common Prayer Topics)</label>
                                                <textarea
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-96 resize-none leading-relaxed"
                                                    placeholder="예: 1. 나라와 민족을 위해...&#13;&#10;2. 한국교회를 위해..."
                                                    value={formData.prayerCommonTopics}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, prayerCommonTopics: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">English Common Prayer Topics</label>
                                                <textarea
                                                    className="w-full p-4 bg-blue-50 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-accent/10 outline-none font-medium h-96 resize-none leading-relaxed"
                                                    placeholder="Enter English common prayer topics"
                                                    value={formData.prayerCommonTopicsEn}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, prayerCommonTopicsEn: val }));
                                                    }}
                                                />
                                                <p className="text-xs text-gray-400 ml-1">
                                                    * 여러 줄로 입력하면 자동으로 목록으로 변환되어 표시됩니다.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Prayer Request Image Section */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-primary/10 rounded-xl text-primary"><Send size={20} /></div>
                                        중보기도 요청 섹션 이미지 (Prayer Request Section Image)
                                    </h3>
                                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                        <div className="max-w-2xl">
                                            <BannerManager
                                                label="중보기도 요청 배경 이미지"
                                                value={formData.prayerRequestImage}
                                                fieldName="prayerRequestImage"
                                                bannerFiles={bannerFiles}
                                                setBannerFiles={setBannerFiles}
                                                onChange={(val) => setFormData(prev => ({ ...prev, prayerRequestImage: val }))}
                                                aspectRatio="aspect-video"
                                            />
                                        </div>
                                        <p className="text-xs text-gray-400 mt-4 ml-1">
                                            * '함께 기도해요' 섹션의 배경 이미지입니다.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )
                }

                {/* Education & Ministry Management Section (Renamed from Bible Study) */}
                {
                    activeTab === 'education_ministry' && (
                        <section className="space-y-12 animate-fade-in">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-primary">교육 및 사역 관리 (Education & Ministry)</h2>
                                    <p className="text-gray-500 mt-2 font-medium">성경공부, 부서별 사역, 팀사역 등의 콘텐츠를 통합 관리합니다.</p>
                                </div>
                                <button
                                    onClick={handleFormSubmit}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                                >
                                    {isLoading ? <span className="animate-pulse">저장 중...</span> : <><Check size={20} /> 설정 저장하기</>}
                                </button>
                            </div>

                            <div className="space-y-8">
                                {/* Bible Study Management Section */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-10">
                                    <div className="border-b border-gray-100 pb-5">
                                        <h3 className="text-2xl font-black text-gray-800 flex items-center gap-3">
                                            <div className="p-2.5 bg-blue-50 rounded-2xl text-blue-600"><BookOpen size={24} /></div>
                                            성경공부 관리 (Bible Study Management)
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1.5 ml-12 font-medium">
                                            요한복음 성경공부 페이지의 커리큘럼 테마별 이미지와 스터디 안내(일시, 준비물, 학습방식)를 디테일하게 관리합니다.
                                        </p>
                                    </div>

                                    {/* 1. 커리큘럼 테마별 이미지 관리 섹션 */}
                                    <div className="space-y-6">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600"><ImageIcon size={18} /></div>
                                                <h4 className="text-lg font-bold text-gray-800">커리큘럼 테마별 이미지 관리 (Curriculum Themes)</h4>
                                            </div>
                                            <span className="text-xs text-gray-400 font-medium">* 각 Theme 카드의 우측에 표시될 이미지/영상</span>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {[1, 2, 3, 4].map((step) => (
                                                <div key={step} className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                                    <div className="mb-4">
                                                        <span className="inline-block px-3 py-1 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-600 mb-2">
                                                            THEME {step}
                                                        </span>
                                                        <p className="text-xs text-gray-400">
                                                            * Theme {step} 커리큘럼 카드 우측에 표시될 이미지입니다.
                                                        </p>
                                                    </div>
                                                    <BannerManager
                                                        label={`Theme ${step} 이미지`}
                                                        value={formData[`bibleStep${step}Image`]}
                                                        fieldName={`bibleStep${step}Image`}
                                                        bannerFiles={bannerFiles}
                                                        setBannerFiles={setBannerFiles}
                                                        onChange={(val) => setFormData(prev => ({ ...prev, [`bibleStep${step}Image`]: val }))}
                                                        aspectRatio="aspect-square"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Divider */}
                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-gray-100"></div>
                                        </div>
                                        <div className="relative flex justify-center">
                                            <span className="bg-white px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Study Guide Settings</span>
                                        </div>
                                    </div>

                                    {/* 2. 스터디 안내 섹션 */}
                                    <div className="space-y-6">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <div className="p-1.5 bg-blue-50 rounded-lg text-blue-600"><Calendar size={18} /></div>
                                                <h4 className="text-lg font-bold text-gray-800">스터디 안내 관리 (Study Guide Details)</h4>
                                            </div>
                                            <p className="text-xs text-gray-400 mt-1 ml-8">
                                                성경공부 페이지 하단의 스터디 안내 카드(일시, 준비물, 학습방식) 내용을 수정할 수 있습니다. (미입력 시 기본 문구가 적용됩니다)
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-blue-50/20 rounded-2xl border border-blue-100/50">
                                            {/* 안내 제목 */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                                                    안내 박스 제목 (Korean)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-800"
                                                    placeholder="스터디 안내"
                                                    value={formData.bibleGuideTitle || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideTitle: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideTitle: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
                                                    Guide Box Title (English)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-blue-700"
                                                    placeholder="Study Details"
                                                    value={formData.bibleGuideTitleEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideTitleEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideTitleEn: val }));
                                                    }}
                                                />
                                            </div>

                                            {/* 일시 */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                                                    <Calendar size={15} className="text-blue-600" /> 일시 (Korean)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-800"
                                                    placeholder="일시: 매주 수요일 오전 9:30 (Online Zoom)"
                                                    value={formData.bibleGuideTime || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideTime: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideTime: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
                                                    <Calendar size={15} className="text-blue-600" /> Time (English)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-blue-700"
                                                    placeholder="Time: Wednesdays at 9:30 AM (Online via Zoom)"
                                                    value={formData.bibleGuideTimeEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideTimeEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideTimeEn: val }));
                                                    }}
                                                />
                                            </div>

                                            {/* 준비물 */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                                                    <Pencil size={15} className="text-blue-600" /> 준비물 (Korean)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-800"
                                                    placeholder="준비물: 성경책 (개역개정 또는 새번역)"
                                                    value={formData.bibleGuideMaterial || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideMaterial: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideMaterial: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
                                                    <Pencil size={15} className="text-blue-600" /> Material (English)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-blue-700"
                                                    placeholder="Text: The Bible (NIV, ESV, or other translations)"
                                                    value={formData.bibleGuideMaterialEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideMaterialEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideMaterialEn: val }));
                                                    }}
                                                />
                                            </div>

                                            {/* 학습방식 */}
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5">
                                                    <BookOpen size={15} className="text-blue-600" /> 학습방식 (Korean)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-gray-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-gray-800"
                                                    placeholder="학습방식: 본문 읽기 → 흐름 파악 → 핵심 강해 → 삶의 나눔"
                                                    value={formData.bibleGuideMethod || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideMethod: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideMethod: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-600 flex items-center gap-1.5">
                                                    <BookOpen size={15} className="text-blue-600" /> Method / Format (English)
                                                </label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-white border border-blue-200 rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-medium text-blue-700"
                                                    placeholder="Format: Scripture Reading → Understanding the Flow → Teaching → Life Application & Sharing"
                                                    value={formData.bibleGuideMethodEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, bibleGuideMethodEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, bibleGuideMethodEn: val }));
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Link to TEE Admin */}
                                <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-white rounded-xl text-amber-500 shadow-sm border border-amber-100">
                                            <BookOpen size={24} />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-amber-900">TEE 교육 관리</h4>
                                            <p className="text-sm text-amber-700/80">TEE 페이지의 콘텐츠는 별도 탭이나 교회소개에서 관리됩니다.</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Sunday School Intro Settings */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Type size={20} /></div>
                                        주일학교/청소년부 소개글 (Sunday School Intro)
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">주일학교 메인 타이틀 (Korean)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                                    value={formData.sundaySchoolTitle || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolTitle: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolTitle: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">Sunday School Main Title (English)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium text-blue-600"
                                                    placeholder="e.g., Our Sunday School..."
                                                    value={formData.sundaySchoolTitleEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolTitleEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolTitleEn: val }));
                                                    }}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">주일학교 상세 설명 (Main Description - Korean)</label>
                                                <textarea
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-32 resize-none"
                                                    placeholder="우리 Sunday School은 아이들이 말씀 안에서..."
                                                    value={formData.sundaySchoolDescription || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolDescription: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolDescription: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-600 ml-1">주일학교 말씀/소제목 (Verse/Subtitle - Korean)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                                    placeholder="마땅히 행할 길을 아이에게 가르치라... (잠 22:6)"
                                                    value={formData.sundaySchoolSubtitle || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolSubtitle: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolSubtitle: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">Sunday School Description (English)</label>
                                                <textarea
                                                    className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium h-32 resize-none text-blue-600"
                                                    placeholder="Enter English description..."
                                                    value={formData.sundaySchoolDescriptionEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolDescriptionEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolDescriptionEn: val }));
                                                    }}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-blue-500 ml-1">Sunday School Subtitle (English)</label>
                                                <input
                                                    type="text"
                                                    className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium text-blue-600"
                                                    placeholder="Train up a child... (Proverbs 22:6)"
                                                    value={formData.sundaySchoolSubtitleEn || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setFormData(prev => ({ ...prev, sundaySchoolSubtitleEn: val }));
                                                        setSiteConfig(prev => ({ ...prev, sundaySchoolSubtitleEn: val }));
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-400 ml-1 italic">
                                        * 교육(TSC/TSY) 페이지 상단에 표시되는 공통 소개 문구입니다.
                                    </p>
                                </div>

                                {/* Ministry List Management */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Users size={20} /></div>
                                        사역 리스트 관리 (Ministry List)
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium ml-1">
                                        홈페이지의 [사역내용] 메뉴에 표시될 사역들을 관리합니다. (예: 주일학교, 선교사역 등)
                                    </p>

                                    <div className="space-y-8">
                                        {formData.ministryItems.map((item, idx) => (
                                            <div key={item.id || idx} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-6 relative group">
                                                <div className="absolute top-6 right-6 z-10">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (window.confirm(`'${item.name}' 사역을 정말 삭제하시겠습니까?`)) {
                                                                const newItems = formData.ministryItems.filter((_, i) => i !== idx);
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }
                                                        }}
                                                        className="p-2 bg-white text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all shadow-sm border border-gray-100"
                                                        title="삭제"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">사역 이름 (Korean Name)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-gray-700"
                                                                value={item.name}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.ministryItems];
                                                                    newItems[idx] = { ...newItems[idx], name: val };
                                                                    setFormData({ ...formData, ministryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                                }}
                                                                placeholder="예: The Sent Children"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Name</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-gray-700"
                                                                value={item.nameEn || ''}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.ministryItems];
                                                                    newItems[idx] = { ...newItems[idx], nameEn: val };
                                                                    setFormData({ ...formData, ministryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                                }}
                                                                placeholder="e.g., The Sent Children"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">아이디 (ID - URL Key)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium font-sans"
                                                                value={item.id}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.ministryItems];
                                                                    newItems[idx] = { ...newItems[idx], id: val };
                                                                    setFormData({ ...formData, ministryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                                }}
                                                                placeholder="예: tsc"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">대상 (Korean Target)</label>
                                                        <input
                                                            type="text"
                                                            className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm"
                                                            value={item.target || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], target: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                            placeholder="예: 영유아 및 초등부"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Target</label>
                                                        <input
                                                            type="text"
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm"
                                                            value={item.targetEn || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], targetEn: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                            placeholder="e.g., Infants, toddlers, and elementary school students"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">요약 설명 (Korean Short Description)</label>
                                                        <textarea
                                                            className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[80px] resize-none"
                                                            value={item.description || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], description: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                            placeholder="사역에 대한 간단한 설명을 입력하세요."
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Short Description</label>
                                                        <textarea
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[80px] resize-none"
                                                            value={item.descriptionEn || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], descriptionEn: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                            placeholder="Enter a short English description."
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">상세 내용 (Korean Detail Content)</label>
                                                        <textarea
                                                            className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[120px]"
                                                            placeholder="상세 페이지에 표시될 내용입니다."
                                                            value={item.detail || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], detail: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Detail Content</label>
                                                        <textarea
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[120px]"
                                                            placeholder="Detailed content for the English page."
                                                            value={item.detailEn || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.ministryItems];
                                                                newItems[idx] = { ...newItems[idx], detailEn: val };
                                                                setFormData({ ...formData, ministryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                            }}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">이미지 (Image)</label>
                                                    <BannerManager
                                                        label={`${item.name} 대표 이미지`}
                                                        value={item.image}
                                                        fieldName={`ministry-${idx}`}
                                                        bannerFiles={bannerFiles}
                                                        setBannerFiles={setBannerFiles}
                                                        onChange={(val) => {
                                                            const newItems = [...formData.ministryItems];
                                                            newItems[idx] = { ...newItems[idx], image: val };
                                                            setFormData({ ...formData, ministryItems: newItems });
                                                            setSiteConfig({ ...siteConfig, ministryItems: newItems });
                                                        }}
                                                        showPreview={true}
                                                        aspectRatio="aspect-video"
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFormData({
                                                    ...formData,
                                                    ministryItems: [
                                                        ...formData.ministryItems,
                                                        {
                                                            id: "new_ministry",
                                                            name: "새 사역",
                                                            target: "",
                                                            description: "",
                                                            detail: "",
                                                            image: ""
                                                        }
                                                    ]
                                                });
                                            }}
                                            className="w-full py-5 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-bold hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={20} />
                                            새 사역 추가하기
                                        </button>
                                    </div>
                                </div>

                                {/* Team Ministry Management */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Users size={20} /></div>
                                        팀사역 관리 (Team Ministry Management)
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium ml-1">
                                        홈페이지의 [팀사역] 페이지에 표시될 팀들을 관리합니다.
                                    </p>

                                    <div className="space-y-8">
                                        {formData.teamMinistryItems.map((team, idx) => (
                                            <div key={team.id || idx} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-6 relative group">
                                                <div className="absolute top-6 right-6 z-10">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            if (window.confirm(`'${team.name}' 팀을 정말 삭제하시겠습니까?`)) {
                                                                const newItems = formData.teamMinistryItems.filter((_, i) => i !== idx);
                                                                setFormData({ ...formData, teamMinistryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                            }
                                                        }}
                                                        className="p-2 bg-white text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all shadow-sm border border-gray-100"
                                                        title="삭제"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">팀 이름 (Korean Name)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-gray-700"
                                                                value={team.name}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.teamMinistryItems];
                                                                    newItems[idx] = { ...newItems[idx], name: val };
                                                                    setFormData({ ...formData, teamMinistryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                                }}
                                                                placeholder="예: 찬양팀"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Name</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-bold text-gray-700"
                                                                value={team.nameEn || ''}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.teamMinistryItems];
                                                                    newItems[idx] = { ...newItems[idx], nameEn: val };
                                                                    setFormData({ ...formData, teamMinistryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                                }}
                                                                placeholder="e.g., Praise Team"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">아이디 (ID)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-medium font-sans"
                                                                value={team.id}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.teamMinistryItems];
                                                                    newItems[idx] = { ...newItems[idx], id: val };
                                                                    setFormData({ ...formData, teamMinistryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                                }}
                                                                placeholder="예: praise"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">아이콘 (Icon)</label>
                                                            <select
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm appearance-none cursor-pointer"
                                                                value={team.icon || 'HandHeart'}
                                                                onChange={(e) => {
                                                                    const val = e.target.value;
                                                                    const newItems = [...formData.teamMinistryItems];
                                                                    newItems[idx] = { ...newItems[idx], icon: val };
                                                                    setFormData({ ...formData, teamMinistryItems: newItems });
                                                                    setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                                }}
                                                            >
                                                                <option value="Users">Users (사람들)</option>
                                                                <option value="Video">Video (미디어)</option>
                                                                <option value="Heart">Heart (예배/사랑)</option>
                                                                <option value="Settings">Settings (운영/설정)</option>
                                                                <option value="PieChart">PieChart (재정)</option>
                                                                <option value="Music">Music (찬양)</option>
                                                                <option value="Coffee">Coffee (친교)</option>
                                                                <option value="HandHeart">HandHeart (봉사)</option>
                                                            </select>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">팀 설명 (Korean Description)</label>
                                                        <textarea
                                                            className="w-full p-4 bg-white border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[100px] resize-none"
                                                            value={team.description}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.teamMinistryItems];
                                                                newItems[idx] = { ...newItems[idx], description: val };
                                                                setFormData({ ...formData, teamMinistryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                            }}
                                                            placeholder="팀의 사역을 설명해 주세요."
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold text-blue-500 uppercase tracking-wider ml-1">English Description</label>
                                                        <textarea
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none text-sm min-h-[100px] resize-none"
                                                            value={team.descriptionEn || ''}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const newItems = [...formData.teamMinistryItems];
                                                                newItems[idx] = { ...newItems[idx], descriptionEn: val };
                                                                setFormData({ ...formData, teamMinistryItems: newItems });
                                                                setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                            }}
                                                            placeholder="Enter English description."
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">이미지 (Image)</label>
                                                    <BannerManager
                                                        label={`${team.name} 대표 이미지`}
                                                        value={team.image}
                                                        fieldName={`team-${idx}`}
                                                        bannerFiles={bannerFiles}
                                                        setBannerFiles={setBannerFiles}
                                                        onChange={(val) => {
                                                            const newItems = [...formData.teamMinistryItems];
                                                            newItems[idx] = { ...newItems[idx], image: val };
                                                            setFormData({ ...formData, teamMinistryItems: newItems });
                                                            setSiteConfig({ ...siteConfig, teamMinistryItems: newItems });
                                                        }}
                                                        showPreview={true}
                                                        aspectRatio="aspect-video"
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFormData({
                                                    ...formData,
                                                    teamMinistryItems: [
                                                        ...formData.teamMinistryItems,
                                                        {
                                                            name: "",
                                                            id: "",
                                                            icon: "HandHeart",
                                                            description: "",
                                                            image: ""
                                                        }
                                                    ]
                                                });
                                            }}
                                            className="w-full py-5 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 font-bold hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={20} />
                                            새 팀 사역 추가하기
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )
                }

                {/* Worship Management Section */}
                {
                    activeTab === 'worship' && (
                        <section className="space-y-12 animate-fade-in">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-primary">예배 정보 관리</h2>
                                    <p className="text-gray-500 mt-2 font-medium">홈페이지의 '예배안내' 페이지에 표시되는 정보를 관리합니다.</p>
                                </div>
                                <button
                                    onClick={handleFormSubmit}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                                >
                                    {isLoading ? <span className="animate-pulse">저장 중...</span> : <><Check size={20} /> 설정 저장하기</>}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 gap-8">
                                {/* Sunday Services */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-primary/10 rounded-xl text-primary"><Clock size={20} /></div>
                                        주일예배 (Sunday Services)
                                    </h3>
                                    <div className="space-y-6">
                                        {(siteConfig.services || churchData.services).map((service, index) => (
                                            <div key={index} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 relative group">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (window.confirm('이 예배 정보를 삭제하시겠습니까?')) {
                                                            const newServices = (siteConfig.services || churchData.services).filter((_, i) => i !== index);
                                                            setSiteConfig({ ...siteConfig, services: newServices });
                                                        }
                                                    }}
                                                    className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all opacity-0 group-hover:opacity-100"
                                                    title="예배 삭제"
                                                >
                                                    <Trash2 size={18} />
                                                </button>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-sm font-bold text-gray-600 ml-1">예배 명칭 (Korean Name)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                                                value={service.name}
                                                                onChange={(e) => {
                                                                    const newServices = [...(siteConfig.services || churchData.services)];
                                                                    newServices[index] = { ...service, name: e.target.value };
                                                                    setSiteConfig({ ...siteConfig, services: newServices });
                                                                }}
                                                                placeholder="예: 1부 주일예배"
                                                            />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <label className="text-sm font-bold text-blue-500 ml-1">English Name</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-xl focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                                                value={service.nameEn || ''}
                                                                onChange={(e) => {
                                                                    const newServices = [...(siteConfig.services || churchData.services)];
                                                                    newServices[index] = { ...service, nameEn: e.target.value };
                                                                    setSiteConfig({ ...siteConfig, services: newServices });
                                                                }}
                                                                placeholder="e.g., 1st Sunday Service"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="space-y-4">
                                                        <div className="space-y-2">
                                                            <label className="text-sm font-bold text-gray-600 ml-1">예배 시간 (Time)</label>
                                                            <input
                                                                type="text"
                                                                className="w-full p-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/10 outline-none font-medium"
                                                                value={service.time}
                                                                onChange={(e) => {
                                                                    const newServices = [...(siteConfig.services || churchData.services)];
                                                                    newServices[index] = { ...service, time: e.target.value };
                                                                    setSiteConfig({ ...siteConfig, services: newServices });
                                                                }}
                                                                placeholder="예: 11:00 AM"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-bold text-gray-600 ml-1">설명 / 비고 (Korean Description)</label>
                                                        <input
                                                            type="text"
                                                            className="w-full p-4 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm"
                                                            value={service.description || ''}
                                                            onChange={(e) => {
                                                                const newServices = [...(siteConfig.services || churchData.services)];
                                                                newServices[index] = { ...service, description: e.target.value };
                                                                setSiteConfig({ ...siteConfig, services: newServices });
                                                            }}
                                                            placeholder="예: 본당 / 한국어 예배"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-sm font-bold text-blue-500 ml-1">English Description</label>
                                                        <input
                                                            type="text"
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-xl focus:ring-2 focus:ring-primary/10 outline-none font-medium text-sm"
                                                            value={service.descriptionEn || ''}
                                                            onChange={(e) => {
                                                                const newServices = [...(siteConfig.services || churchData.services)];
                                                                newServices[index] = { ...service, descriptionEn: e.target.value };
                                                                setSiteConfig({ ...siteConfig, services: newServices });
                                                            }}
                                                            placeholder="e.g., Main Hall / Korean Service"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const newServices = [
                                                    ...(siteConfig.services || churchData.services),
                                                    { name: "새 예배", time: "11:00 AM", description: "" }
                                                ];
                                                setSiteConfig({ ...siteConfig, services: newServices });
                                            }}
                                            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={20} />
                                            새로운 주일 예배 추가하기
                                        </button>
                                    </div>
                                </div>

                                {/* Dawn Prayer / Special Services */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-accent/10 rounded-xl text-accent"><Video size={20} /></div>
                                        새벽 기도회 / 온라인 모임 (Dawn & Special)
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">새벽기도 일정 (Korean)</label>
                                            <textarea
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium min-h-[100px]"
                                                value={siteConfig.specialServices?.dawn?.schedule || ''}
                                                placeholder="예: 매달 첫째 둘째주 6:00 AM"
                                                onChange={(e) => setSiteConfig({
                                                    ...siteConfig,
                                                    specialServices: {
                                                        ...siteConfig.specialServices,
                                                        dawn: { ...(siteConfig.specialServices?.dawn || {}), schedule: e.target.value }
                                                    }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-blue-500 ml-1">Early Morning Service Schedule (English)</label>
                                            <textarea
                                                className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium min-h-[100px]"
                                                value={siteConfig.specialServices?.dawn?.scheduleEn || ''}
                                                placeholder="e.g., 1st & 2nd Saturday 6:00 AM"
                                                onChange={(e) => setSiteConfig({
                                                    ...siteConfig,
                                                    specialServices: {
                                                        ...siteConfig.specialServices,
                                                        dawn: { ...(siteConfig.specialServices?.dawn || {}), scheduleEn: e.target.value }
                                                    }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">Zoom 링크 / ID</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium"
                                                value={siteConfig.specialServices?.dawn?.link || ''}
                                                placeholder="예: 777 011 0112"
                                                onChange={(e) => setSiteConfig({
                                                    ...siteConfig,
                                                    specialServices: {
                                                        ...siteConfig.specialServices,
                                                        dawn: { ...(siteConfig.specialServices?.dawn || {}), link: e.target.value }
                                                    }
                                                })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Other Meetings */}
                                <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <div className="p-2 bg-green-50 rounded-xl text-green-600"><Users size={20} /></div>
                                        기타 모임 (Other Meetings)
                                    </h3>
                                    <div className="space-y-4">
                                        {(siteConfig.otherMeetings || churchData.other_meetings).map((meeting, index) => (
                                            <div key={index} className="flex gap-2 items-start">
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 flex-grow">
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">모임 명칭 (Korean)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="모임 명칭"
                                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl outline-none font-medium"
                                                            value={meeting.name}
                                                            onChange={(e) => {
                                                                const newMeetings = [...(siteConfig.otherMeetings || churchData.other_meetings)];
                                                                newMeetings[index] = { ...meeting, name: e.target.value };
                                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-blue-500 ml-1 uppercase tracking-wider">English Name</label>
                                                        <input
                                                            type="text"
                                                            placeholder="English Name"
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-xl outline-none font-medium"
                                                            value={meeting.nameEn || ''}
                                                            onChange={(e) => {
                                                                const newMeetings = [...(siteConfig.otherMeetings || churchData.other_meetings)];
                                                                newMeetings[index] = { ...meeting, nameEn: e.target.value };
                                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">시간 (Time)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="시간"
                                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl outline-none font-medium"
                                                            value={meeting.time}
                                                            onChange={(e) => {
                                                                const newMeetings = [...(siteConfig.otherMeetings || churchData.other_meetings)];
                                                                newMeetings[index] = { ...meeting, time: e.target.value };
                                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-gray-400 ml-1 uppercase">장소 (Korean)</label>
                                                        <input
                                                            type="text"
                                                            placeholder="장소"
                                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl outline-none font-medium"
                                                            value={meeting.location}
                                                            onChange={(e) => {
                                                                const newMeetings = [...(siteConfig.otherMeetings || churchData.other_meetings)];
                                                                newMeetings[index] = { ...meeting, location: e.target.value };
                                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[10px] font-bold text-blue-500 ml-1 uppercase tracking-wider">English Location</label>
                                                        <input
                                                            type="text"
                                                            placeholder="English Location"
                                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-xl outline-none font-medium"
                                                            value={meeting.locationEn || ''}
                                                            onChange={(e) => {
                                                                const newMeetings = [...(siteConfig.otherMeetings || churchData.other_meetings)];
                                                                newMeetings[index] = { ...meeting, locationEn: e.target.value };
                                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (window.confirm('이 모임 정보를 삭제하시겠습니까?')) {
                                                            const newMeetings = (siteConfig.otherMeetings || churchData.other_meetings)
                                                                .filter((_, i) => i !== index);
                                                            setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                                        }
                                                    }}
                                                    className="p-4 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"
                                                    title="모임 삭제"
                                                >
                                                    <Trash2 size={20} />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const newMeetings = [
                                                    ...(siteConfig.otherMeetings || churchData.other_meetings),
                                                    { name: "", time: "", location: "" } // New empty meeting
                                                ];
                                                setSiteConfig({ ...siteConfig, otherMeetings: newMeetings });
                                            }}
                                            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-primary hover:text-primary hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Plus size={20} />
                                            새로운 기타 모임 추가하기
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </section>
                    )
                }
                {/* Location Section */}
                {
                    activeTab === 'location' && (
                        <div className="animate-fade-in-up space-y-6 max-w-4xl">
                            {/* Site Identity Section (Logo/Name) */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
                                <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                    <Settings size={20} className="text-primary" /> 기본 사이트 정보 (교회 이름 & 로고)
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">교회 이름 (Korean Name)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={siteConfig.general?.name || churchData.general.name}
                                            onChange={(e) => setSiteConfig({
                                                ...siteConfig,
                                                general: { ...(siteConfig.general || {}), name: e.target.value }
                                            })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">영문 이름 (English Name)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={siteConfig.general?.englishName || churchData.general.englishName}
                                            onChange={(e) => setSiteConfig({
                                                ...siteConfig,
                                                general: { ...(siteConfig.general || {}), englishName: e.target.value }
                                            })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-sm font-bold text-gray-500 ml-1">교회 로고 (Logo URL)</label>
                                    <div className="flex gap-4 items-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 p-2 shrink-0">
                                            <img src={siteConfig.general?.logo || churchData.general.logo} alt="Logo" className="w-full h-full object-contain" />
                                        </div>
                                        <input
                                            type="text"
                                            className="flex-grow p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans text-xs"
                                            value={siteConfig.general?.logo || ''}
                                            onChange={(e) => setSiteConfig({
                                                ...siteConfig,
                                                general: { ...(siteConfig.general || {}), logo: e.target.value }
                                            })}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Location & Map Section */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
                                <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                    <MapPin size={20} className="text-primary" /> 오시는 길 및 연락처 설정
                                </h3>
                                <div className="grid grid-cols-1 gap-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-600 ml-1">교회 주소 (Korean Address)</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium"
                                                placeholder="예: 9025 Glover Road, Fort Langley"
                                                value={siteConfig.location?.address || ''}
                                                onChange={(e) => setSiteConfig({
                                                    ...siteConfig,
                                                    location: { ...siteConfig.location, address: e.target.value }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-blue-500 ml-1">English Address</label>
                                            <input
                                                type="text"
                                                className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium"
                                                placeholder="e.g., 9025 Glover Road, Fort Langley"
                                                value={siteConfig.location?.addressEn || ''}
                                                onChange={(e) => setSiteConfig({
                                                    ...siteConfig,
                                                    location: { ...siteConfig.location, addressEn: e.target.value }
                                                })}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <label className="text-sm font-bold text-gray-600 ml-1">대표 연락처 (Phone)</label>
                                            <span className="text-[10px] text-orange-500 font-bold bg-orange-50 px-2 py-0.5 rounded-full animate-pulse">
                                                번호 두 개면 / 로 구분해 주세요
                                            </span>
                                        </div>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-orange-500/10 outline-none font-medium"
                                            placeholder="예: (604) 123-4567 / (604) 987-6543"
                                            value={siteConfig.location?.phone || ''}
                                            onChange={(e) => setSiteConfig({
                                                ...siteConfig,
                                                location: { ...siteConfig.location, phone: e.target.value }
                                            })}
                                        />
                                        <p className="text-[10px] text-gray-400 ml-2">여러 개인 경우 쉼표(,)로 구분해 주세요.</p>
                                    </div>
                                </div>

                                <div className="flex justify-end pt-4 border-t border-gray-100">
                                    <button
                                        onClick={handleFormSubmit}
                                        id="save-location-btn"
                                        className="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg hover:bg-primary-dark transition-all flex items-center gap-2"
                                    >
                                        <Check size={18} />
                                        {isLoading ? '저장 중...' : '정보 저장하기'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }
                {/* Site Settings Section */}
                {
                    activeTab === 'site' && (
                        <div className="animate-fade-in-up space-y-10 pb-20">
                            <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100 flex flex-col md:flex-row gap-6 items-center">
                                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm border border-blue-100 shrink-0">
                                    <ExternalLink size={32} />
                                </div>
                                <div className="flex-grow text-center md:text-left">
                                    <h2 className="font-black text-blue-900 text-xl mb-1 flex items-center justify-center md:justify-start gap-2">🔗 무료 고화질 배경 관리 (Direct Link Mode)</h2>
                                    <p className="text-blue-800/70 leading-relaxed text-sm font-medium">
                                        구글 드라이브나 유튜브 링크를 사용하여 추가 비용 없이 홈페이지를 멋지게 꾸밀 수 있습니다. <br />
                                        모든 배경은 링크를 넣고 아래 **'전체 설정 저장하기'**를 눌러야 최종 반영됩니다.
                                    </p>
                                </div>
                                <div className="shrink-0 flex gap-2">
                                    <div className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black shadow-lg shadow-blue-200 uppercase">Always Free</div>
                                </div>
                            </div>

                            <div className="space-y-12">
                                 {renderBannerSettings('hero', '🏠 메인 홈 히어로 (Home Hero)', 'heroImage')}
                                {renderBannerSettings('about', '⛪ 교회 소개 (About Church)', 'aboutBanner')}
                                {renderBannerSettings('news', '📢 교회소식 (News)', 'newsBanner')}
                                {renderBannerSettings('resources', '⛪ 설교와 말씀 (Sermons)', 'resourcesBanner')}
                                {renderBannerSettings('ministry', '🎓 교육 (Education)', 'ministryBanner')}
                                {renderBannerSettings('tee', '📖 TEE 교육 (TEE)', 'teeBanner')}
                                {renderBannerSettings('bible', '📖 성경 공부 (Bible Study)', 'bibleBanner')}
                                {renderBannerSettings('mission', '🌏 선교사역 (Mission)', 'missionBanner')}


                                {renderBannerSettings('team', '👥 팀사역 (Team Ministry)', 'teamBanner')}
                                {renderBannerSettings('prayer', '🙏 중보기도 (Intercessory Prayer)', 'prayerBanner')}

                                {/* 팝업 설정 (Popup Settings) */}
                                <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm space-y-6">
                                    <div className="flex items-center gap-3 border-b border-gray-50 pb-4 mb-4">
                                        <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                                            <Bell size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-gray-800">홈페이지 팝업창 노출 설정</h3>
                                            <p className="text-gray-400 text-xs font-bold">메인 홈페이지 방문 시 띄울 팝업 노출 여부를 선택합니다.</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                            <div>
                                                <span className="font-bold text-gray-700 block text-sm">📢 공지사항 팝업 활성화</span>
                                                <span className="text-[10px] text-gray-400">활성화하면 설정된 공지사항 팝업창이 나타납니다.</span>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={formData.showNoticePopup !== false}
                                                onChange={(e) => setFormData({ ...formData, showNoticePopup: e.target.checked })}
                                                className="w-6 h-6 rounded text-primary focus:ring-primary/20 accent-primary"
                                            />
                                        </div>
                                    </div>
                                </div>



                                {/* Reset to Defaults Section */}
                                <div className="bg-red-50/30 rounded-[2rem] p-8 border border-red-100/50 mt-12 mb-12">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-3 bg-red-500 text-white rounded-2xl shadow-lg shadow-red-200">
                                            <AlertTriangle size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-red-600">데이터 초기화 (Danger Zone)</h3>
                                            <p className="text-red-400 text-sm font-medium">실행 시 현재 라이브 데이터가 삭제되고 코드 내의 초기 데이터로 대체됩니다.</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <ResetButton type="sermons" label="설교 영상" />
                                        <ResetButton type="bulletins" label="주보 파일" />
                                        <ResetButton type="notices" label="소식/공지" />
                                    </div>
                                </div>

                                <div className="flex justify-center md:justify-end sticky bottom-8 z-30">
                                    <button
                                        type="button"
                                        onClick={handleFormSubmit}
                                        disabled={isLoading}
                                        className="px-12 py-6 bg-primary text-white rounded-[2rem] font-black text-xl hover:bg-primary-dark transition-all shadow-2xl shadow-primary/40 disabled:opacity-50 flex items-center gap-4 hover:scale-105 active:scale-95"
                                    >
                                        {isLoading ? (
                                            <>
                                                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                                저장 중...
                                            </>
                                        ) : (
                                            <>
                                                전체 설정 저장하기
                                                <Check size={28} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div >
                        </div >
                    )
                }

                {
                    activeTab === 'intro' && (
                        <div className="space-y-6 md:col-span-2">
                            <div className="bg-amber-50/50 p-6 rounded-2xl border border-amber-100 flex gap-4">
                                <div className="text-amber-500 shrink-0">
                                    <BookOpen size={24} />
                                </div>
                                <div className="text-sm">
                                    <p className="font-bold text-amber-900 mb-1">💡 교회소개 / 목사님 페이지 관리</p>
                                    <p className="text-amber-800/70 leading-relaxed text-xs">
                                        이곳에서 교회소개 페이지의 상단 배너와 제목, 그리고 담임목사님 소개를 수정할 수 있습니다.
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6 border-b border-gray-100 pb-8 mb-8">
                                <h3 className="text-lg font-bold text-gray-700 flex items-center gap-2">
                                    <LayoutDashboard size={20} className="text-primary" /> 페이지 상단 설정
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                                            <p className="text-sm font-bold text-primary mb-2 flex items-center gap-2">
                                                <Settings size={18} />
                                                배너 스타일 설정
                                            </p>
                                            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                                                교회 소개 페이지의 상단 배너 이미지, 제목, 글자 크기 및 색상은 이제 <b>[사이트 기본 설정]</b> 탭의 <b>'⛪ 교회 소개 (About Church)'</b> 섹션에서 통합 관리됩니다. 모든 디자인 설정을 한 곳에서 편리하게 변경하실 수 있습니다.
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => setActiveTab('site')}
                                                className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-black hover:bg-primary-dark transition-all"
                                            >
                                                스타일 설정하러 가기
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">목사님 성함 (Korean Name)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={formData.pastorName || ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, pastorName: val }));
                                                setSiteConfig(prev => ({
                                                    ...prev,
                                                    pastor: { ...prev.pastor, name: val }
                                                }));
                                            }}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">English Name</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={formData.pastorNameEn || ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, pastorNameEn: val }));
                                                setSiteConfig(prev => ({
                                                    ...prev,
                                                    pastor: { ...prev.pastor, nameEn: val }
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">직분/역할 (예: 담임목사)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={formData.pastorRole || ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, pastorRole: val }));
                                                setSiteConfig(prev => ({
                                                    ...prev,
                                                    pastor: { ...prev.pastor, role: val }
                                                }));
                                            }}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-blue-500 ml-1">English Role (e.g., Senior Pastor)</label>
                                        <input
                                            type="text"
                                            className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none"
                                            value={formData.pastorRoleEn || ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setFormData(prev => ({ ...prev, pastorRoleEn: val }));
                                                setSiteConfig(prev => ({
                                                    ...prev,
                                                    pastor: { ...prev.pastor, roleEn: val }
                                                }));
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-600 ml-1">인사말 (Korean Greeting)</label>
                                    <textarea
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-48"
                                        value={formData.pastorGreeting || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setFormData(prev => ({ ...prev, pastorGreeting: val }));
                                            setSiteConfig(prev => ({
                                                ...prev,
                                                pastor: { ...prev.pastor, greeting: val }
                                            }));
                                        }}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-blue-500 ml-1">English Greeting</label>
                                    <textarea
                                        className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-48"
                                        value={formData.pastorGreetingEn || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setFormData(prev => ({ ...prev, pastorGreetingEn: val }));
                                            setSiteConfig(prev => ({
                                                ...prev,
                                                pastor: { ...prev.pastor, greetingEn: val }
                                            }));
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">약력 (Korean Biography) - 줄바꿈 구분</label>
                                    <textarea
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-32"
                                        placeholder="서울신학대학교 졸업&#13;&#10;기둥교회 부목사"
                                        value={formData.pastorHistory || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            const historyArray = val.split('\n').filter(line => line.trim() !== '');
                                            setFormData(prev => ({ ...prev, pastorHistory: val }));
                                            setSiteConfig(prev => ({
                                                ...prev,
                                                pastor: { ...prev.pastor, history: historyArray }
                                            }));
                                        }}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-blue-500 ml-1">English Biography - New lines for bullets</label>
                                    <textarea
                                        className="w-full p-4 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none h-32"
                                        placeholder="Graduated from Seoul Theological University&#13;&#10;Associate Pastor at Pillar Church"
                                        value={formData.pastorHistoryEn || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            const historyArray = val.split('\n').filter(line => line.trim() !== '');
                                            setFormData(prev => ({ ...prev, pastorHistoryEn: val }));
                                            setSiteConfig(prev => ({
                                                ...prev,
                                                pastor: { ...prev.pastor, historyEn: historyArray }
                                            }));
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-emerald-50/30 rounded-3xl border border-emerald-100/50">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-black text-emerald-800 flex items-center gap-2">
                                        <Shield size={16} /> 소속 총회 및 단체 (Korean)
                                    </h4>
                                    <textarea
                                        className="w-full p-4 bg-white border border-emerald-100 rounded-2xl focus:ring-2 focus:ring-emerald-500/10 outline-none h-32 resize-none"
                                        placeholder="예: 대한예수교복음교회(KEC)&#13;&#10;세계복음연맹(WEA) 정회원"
                                        value={siteConfig.aboutAffiliatedOrgs || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSiteConfig(prev => ({ ...prev, aboutAffiliatedOrgs: val }));
                                            setFormData(prev => ({ ...prev, aboutAffiliatedOrgs: val }));
                                        }}
                                    />
                                </div>
                                <div className="space-y-4">
                                    <h4 className="text-sm font-black text-blue-800 flex items-center gap-2">
                                        <Globe size={16} /> Affiliated Organizations (English)
                                    </h4>
                                    <textarea
                                        className="w-full p-4 bg-white border border-blue-100 rounded-2xl focus:ring-2 focus:ring-blue-500/10 outline-none h-32 resize-none text-blue-600"
                                        placeholder="e.g., Korea Evangelical Church (KEC)&#13;&#10;Member of WEA"
                                        value={siteConfig.aboutAffiliatedOrgsEn || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSiteConfig(prev => ({ ...prev, aboutAffiliatedOrgsEn: val }));
                                            setFormData(prev => ({ ...prev, aboutAffiliatedOrgsEn: val }));
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <label className="text-sm font-bold text-gray-500 ml-1">목사님 사진 링크 (Drive URL)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="url"
                                        id="drive-input-pastor-image"
                                        className="w-full p-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-primary/10 outline-none font-sans"
                                        placeholder="https://drive.google.com/..."
                                        value={siteConfig.pastor?.image || ''}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setSiteConfig(prev => ({
                                                ...prev,
                                                pastor: { ...prev.pastor, image: val }
                                            }));
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const inputElement = document.getElementById('drive-input-pastor-image');
                                            const input = inputElement?.value;
                                            if (input && input.includes('drive.google.com')) {
                                                const formatted = dbService.formatDriveImage(input);
                                                setSiteConfig(prev => ({
                                                    ...prev,
                                                    pastor: { ...prev.pastor, image: formatted }
                                                }));
                                                inputElement.value = formatted;
                                                alert('✅ 이미지로 변환되었습니다!');
                                            }
                                        }}
                                        className="px-4 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors shrink-0 text-sm"
                                    >
                                        이미지 변환
                                    </button>
                                </div>
                                {siteConfig.pastor?.image && (
                                    <div className="mt-4 w-48 h-64 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shadow-lg mx-auto md:mx-0">
                                        <img src={siteConfig.pastor.image} alt="Pastor Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 flex justify-end">
                                <button
                                    onClick={handleFormSubmit}
                                    id="save-pastor-btn"
                                    className="px-8 py-3 bg-primary text-white rounded-xl font-bold shadow-lg hover:bg-primary-dark transition-all"
                                >
                                    {isLoading ? '저장 중...' : '설정 저장하기'}
                                </button>
                            </div>
                        </div>
                    )
                }

                {/* Dashboard Card */}
                {
                    (activeTab === 'sermons' || activeTab === 'bulletins' || activeTab === 'gallery' || activeTab === 'columns') && (
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-white">
                                <h2 className="font-black text-primary text-xl flex items-center gap-3">
                                    <LayoutDashboard size={22} className="text-accent" />
                                    {activeTab.toUpperCase()} DATABASE
                                    <span className="text-sm font-bold text-gray-300 ml-2">
                                        {activeTab === 'sermons' ? sermons.length :
                                            activeTab === 'bulletins' ? bulletins.length :
                                                gallery.length} Items
                                    </span>
                                </h2>
                            </div>

                            {/* Desktop Table View */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="text-left bg-gray-50/50 text-[11px] uppercase tracking-[0.2em] text-gray-400 font-black">
                                            <th className="px-8 py-6 border-b border-gray-50 whitespace-nowrap">Date</th>
                                            <th className="px-8 py-6 border-b border-gray-50">Title & Information</th>
                                            <th className="px-8 py-6 border-b border-gray-50 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {activeTab === 'sermons' && sermons.map((item, idx) => (
                                            <AdminTableRow
                                                key={item.id || idx}
                                                idx={idx}
                                                date={item.date}
                                                title={item.title}
                                                subText={item.preacher}
                                                onEdit={() => handleEdit(item, 'sermon')}
                                                onDelete={() => handleDelete('sermon', item.id)}
                                                link={item.link || (item.youtubeId ? `https://youtube.com/watch?v=${item.youtubeId}` : null)}
                                                onMoveUp={() => handleMoveItem(idx, -1, 'sermons')}
                                                onMoveDown={() => handleMoveItem(idx, 1, 'sermons')}
                                                isFirst={idx === 0}
                                                isLast={idx === sermons.length - 1}
                                            />
                                        ))}
                                        {activeTab === 'bulletins' && bulletins.map((item, idx) => (
                                            <AdminTableRow
                                                key={item.id || idx}
                                                idx={idx}
                                                date={item.date}
                                                title={item.title}
                                                subText="PDF Bulletin"
                                                onEdit={() => handleEdit(item, 'bulletin')}
                                                onDelete={() => handleDelete('bulletin', item.id)}
                                                link={item.fileUrl}
                                                isFirst={idx === 0}
                                                isLast={idx === bulletins.length - 1}
                                            />
                                        ))}

                                        {activeTab === 'gallery' && (() => {
                                            const groups = gallery.reduce((acc, item) => {
                                                const key = `${item.date}_${item.title}`;
                                                if (!acc[key]) {
                                                    acc[key] = { ...item, items: [item] };
                                                } else {
                                                    acc[key].items.push(item);
                                                }
                                                return acc;
                                            }, {});
                                            
                                            return Object.values(groups).map((group, idx) => (
                                                <AdminTableRow
                                                    key={group.id || idx}
                                                    date={group.date}
                                                    title={group.title}
                                                    subText={`${group.items.length} ${group.type === 'video' ? 'Video' : group.type === 'audio' ? 'Audio' : 'Image'}(s)`}
                                                    onEdit={() => handleEdit(group.items[0], 'gallery')}
                                                    onDelete={async () => {
                                                        if (window.confirm(`'${group.title}' 그룹의 모든 항목(${group.items.length}개)을 삭제하시겠습니까?`)) {
                                                            setIsLoading(true);
                                                            try {
                                                                for (const item of group.items) {
                                                                    await dbService.deleteGalleryItem(item.id);
                                                                }
                                                                setGallery(prev => prev.filter(g => !group.items.some(gi => gi.id === g.id)));
                                                                alert('삭제되었습니다.');
                                                            } catch (e) {
                                                                alert('삭제 중 오류가 발생했습니다.');
                                                            } finally {
                                                                setIsLoading(false);
                                                            }
                                                        }
                                                    }}
                                                    link={group.items[0].url}
                                                />
                                            ));
                                        })()}
                                        {activeTab === 'columns' && columns.map((item, idx) => (
                                            <AdminTableRow
                                                key={item.id || idx}
                                                idx={idx}
                                                date={item.date}
                                                title={item.title}
                                                subText={item.author || '이남규 목사'}
                                                onEdit={() => handleEdit(item, 'column')}
                                                onDelete={() => handleDelete('column', item.id)}
                                                link={item.fileUrl}
                                                onMoveUp={() => handleMoveItem(idx, -1, 'columns')}
                                                onMoveDown={() => handleMoveItem(idx, 1, 'columns')}
                                                isFirst={idx === 0}
                                                isLast={idx === columns.length - 1}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile Card View */}
                            <div className="md:hidden space-y-4">
                                {activeTab === 'sermons' && sermons.map((item, idx) => (
                                    <AdminMobileCard
                                        key={item.id || idx}
                                        idx={idx}
                                        date={item.date}
                                        title={item.title}
                                        subText={item.preacher}
                                        onEdit={() => handleEdit(item, 'sermon')}
                                        onDelete={() => handleDelete('sermon', item.id)}
                                        link={item.link || (item.youtubeId ? `https://youtube.com/watch?v=${item.youtubeId}` : null)}
                                        onMoveUp={() => handleMoveItem(idx, -1, 'sermons')}
                                        onMoveDown={() => handleMoveItem(idx, 1, 'sermons')}
                                        isFirst={idx === 0}
                                        isLast={idx === sermons.length - 1}
                                    />
                                ))}
                                {activeTab === 'bulletins' && bulletins.map((item, idx) => (
                                    <AdminMobileCard
                                        key={item.id || idx}
                                        idx={idx}
                                        date={item.date}
                                        title={item.title}
                                        subText="PDF Bulletin"
                                        onEdit={() => handleEdit(item, 'bulletin')}
                                        onDelete={() => handleDelete('bulletin', item.id)}
                                        link={item.fileUrl}
                                        isFirst={idx === 0}
                                        isLast={idx === bulletins.length - 1}
                                    />
                                ))}
                                {activeTab === 'gallery' && (() => {
                                    const groups = gallery.reduce((acc, item) => {
                                        const key = `${item.date}_${item.title}`;
                                        if (!acc[key]) {
                                            acc[key] = { ...item, items: [item] };
                                        } else {
                                            acc[key].items.push(item);
                                        }
                                        return acc;
                                    }, {});
                                    
                                    return Object.values(groups).map((group, idx) => (
                                        <AdminMobileCard
                                            key={group.id || idx}
                                            date={group.date}
                                            title={group.title}
                                            subText={`${group.items.length} ${group.type === 'video' ? 'Video' : group.type === 'audio' ? 'Audio' : 'Image'}(s)`}
                                            onEdit={() => handleEdit(group.items[0], 'gallery')}
                                            onDelete={async () => {
                                                if (window.confirm(`'${group.title}' 그룹의 모든 항목(${group.items.length}개)을 삭제하시겠습니까?`)) {
                                                    setIsLoading(true);
                                                    try {
                                                        for (const item of group.items) {
                                                            await dbService.deleteGalleryItem(item.id);
                                                        }
                                                        setGallery(prev => prev.filter(g => !group.items.some(gi => gi.id === g.id)));
                                                        alert('삭제되었습니다.');
                                                    } catch (e) {
                                                        alert('삭제 중 오류가 발생했습니다.');
                                                    } finally {
                                                        setIsLoading(false);
                                                    }
                                                }
                                            }}
                                            link={group.items[0].url}
                                        />
                                    ));
                                })()}
                                {activeTab === 'columns' && columns.map((item, idx) => (
                                    <AdminMobileCard
                                        key={item.id || idx}
                                        idx={idx}
                                        date={item.date}
                                        title={item.title}
                                        subText={item.author || '이남규 목사'}
                                        onEdit={() => handleEdit(item, 'column')}
                                        onDelete={() => handleDelete('column', item.id)}
                                        link={item.fileUrl}
                                        onMoveUp={() => handleMoveItem(idx, -1, 'columns')}
                                        onMoveDown={() => handleMoveItem(idx, 1, 'columns')}
                                        isFirst={idx === 0}
                                        isLast={idx === columns.length - 1}
                                    />
                                ))}
                            </div>

                            {/* Empty State */}
                            {(activeTab === 'sermons' ? sermons :
                                activeTab === 'bulletins' ? bulletins :
                                    activeTab === 'columns' ? columns : gallery).length === 0 && (
                                    <div className="p-20 text-center text-gray-400 font-medium">
                                        데이터가 없습니다. 상단 '새 항목 등록하기'를 눌러 추가해 주세요.
                                    </div>
                                )}
                        </div>
                    )
                }

                {/* Notice List View */}
                {
                    activeTab === 'notice' && !showAddForm && (
                        <div className="animate-fade-in space-y-6">
                            <div className="flex justify-between items-center bg-gray-50 p-6 rounded-[2rem] border border-gray-100">
                                <div>
                                    <h3 className="font-black text-gray-800 text-lg">등록된 공지사항 목록</h3>
                                    <p className="text-gray-400 text-xs font-bold">홈페이지 공지사항 및 팝업창을 관리할 수 있습니다.</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {notices.length === 0 ? (
                                    <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border border-gray-100 shadow-sm">
                                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                                            <Bell size={40} />
                                        </div>
                                        <p className="text-gray-400 font-bold mb-2">등록된 공지사항이 없습니다.</p>
                                        <p className="text-gray-300 text-sm">새 항목 등록하기 버튼을 눌러 추가해주세요.</p>
                                    </div>
                                ) : (
                                    notices.map((item, idx) => (
                                        <div key={item.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group transition-all hover:shadow-lg flex flex-col relative">
                                            <div className="aspect-video relative overflow-hidden bg-slate-100">
                                                <img
                                                    src={item.image || "https://images.unsplash.com/photo-1544427920-24e832256f72?auto=format&fit=crop&q=80&w=800"}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                                <div className="absolute top-2 left-2 flex gap-1">
                                                    <span className="bg-black/60 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px] font-bold border border-white/10">
                                                        {item.date}
                                                    </span>
                                                    {item.showPopup && (
                                                        <span className="bg-amber-500 text-white px-2 py-0.5 rounded text-[10px] font-black shadow-sm">
                                                            팝업 노출 중
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="absolute top-2 right-2 flex gap-1 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleMoveNotice(idx, -1);
                                                        }}
                                                        disabled={idx === 0}
                                                        className="p-1 bg-black/60 backdrop-blur-sm text-white rounded hover:bg-white hover:text-black transition-all border border-white/20 disabled:opacity-30"
                                                        title="Move Up"
                                                    >
                                                        <ArrowUp size={12} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleMoveNotice(idx, 1);
                                                        }}
                                                        disabled={idx === notices.length - 1}
                                                        className="p-1 bg-black/60 backdrop-blur-sm text-white rounded hover:bg-white hover:text-black transition-all border border-white/20 disabled:opacity-30"
                                                        title="Move Down"
                                                    >
                                                        <ArrowDown size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="p-4 flex-grow flex flex-col">
                                                <h3 className="font-bold text-primary text-sm mb-1 truncate">
                                                    {item.title}
                                                </h3>
                                                {item.titleEn && (
                                                    <p className="text-[10px] text-blue-500 font-bold truncate mb-2">{item.titleEn}</p>
                                                )}
                                                <p className="text-gray-400 text-xs leading-snug break-keep line-clamp-3 mb-4">
                                                    {item.content}
                                                </p>
                                                <div className="mt-auto flex gap-1 pt-3 border-t border-gray-50">
                                                    <button
                                                        onClick={() => handleEdit(item, 'notice')}
                                                        className="flex-grow py-2 bg-gray-50 text-gray-500 rounded-lg text-xs font-bold hover:bg-primary/10 hover:text-primary transition-all"
                                                    >
                                                        수정
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete('notice', item.id)}
                                                        className="p-2 bg-red-50 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )
                }
                {
                    !isFirebaseConfigured && (
                        <div className="mt-10 p-10 bg-amber-50 rounded-[2.5rem] border border-amber-100 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                                <Shield size={120} />
                            </div>
                            <div className="p-5 bg-amber-100 rounded-3xl text-amber-600 shadow-sm border border-amber-200">
                                <AlertTriangle size={32} />
                            </div>
                            <div className="relative z-10 font-sans">
                                <h4 className="font-black text-amber-900 text-xl mb-3 flex items-center gap-2">
                                    Firebase Firestore 활성화가 필요합니다
                                </h4>
                                <p className="text-amber-800/80 leading-relaxed max-w-2xl mb-8 font-medium">
                                    현재 <code className="bg-amber-100 px-2 py-0.5 rounded text-amber-900">src/lib/firebase.js</code>에 프로젝트 키는 잘 입력되었습니다.
                                    마지막으로 **Firebase Console** 사이트에서 [Firestore Database]를 활성화(테스트 모드로 시작)해 주셔야 여기서 저장하는 내용이 전 세계에 실시간 반영됩니다.
                                </p>
                                <div className="flex flex-wrap gap-4">
                                    <a href="https://console.firebase.google.com/" target="_blank" className="bg-amber-600 text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-amber-600/20 hover:bg-amber-700 transition-all flex items-center gap-2">파이어베이스 콘솔 바로가기 <ExternalLink size={16} /></a>
                                    <button onClick={loadData} className="bg-white text-amber-800 border border-amber-200 px-8 py-3.5 rounded-2xl font-bold hover:bg-amber-100 transition-all">연결 재시도</button>
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Staff List View */}
                {
                    activeTab === 'staff' && !showAddForm && (
                        <div className="animate-fade-in-up">
                            {staffList.length === 0 ? (
                                <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100 shadow-sm">
                                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-gray-300">
                                        <Users size={40} />
                                    </div>
                                    <p className="text-gray-400 font-bold mb-2">등록된 섬기는 분이 없습니다.</p>
                                    <p className="text-gray-300 text-sm">새 항목 등록하기 버튼을 눌러 추가해주세요.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {staffList.map((staff) => (
                                        <div key={staff.id || staff.name} className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
                                            <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                                <button
                                                    onClick={() => handleEdit(staff, 'staff')}
                                                    className="p-2 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-100 transition-colors shadow-sm"
                                                    title="수정"
                                                >
                                                    <Settings size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete('staff', staff.id)}
                                                    className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors shadow-sm"
                                                    title="삭제"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>

                                            <div className="flex flex-col items-center">
                                                <div className="w-48 h-48 bg-gray-100 rounded-full mb-6 overflow-hidden border-8 border-gray-50 shadow-inner group-hover:scale-105 transition-transform duration-300">
                                                    {staff.image ? (
                                                        <img
                                                            src={staff.image}
                                                            alt={staff.name}
                                                            referrerPolicy="no-referrer"
                                                            className="w-full h-full object-cover"
                                                            onError={(e) => {
                                                                e.target.onerror = null;
                                                                e.target.style.display = 'none';
                                                                e.target.parentElement.classList.add('flex', 'items-center', 'justify-center', 'bg-gray-100');
                                                                e.target.parentElement.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="opacity-50 text-gray-400"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>';
                                                            }}
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-gray-300 bg-gray-100">
                                                            <Users size={64} className="opacity-50" />
                                                        </div>
                                                    )}
                                                </div>
                                                <h3 className="text-xl font-bold text-gray-800">{staff.name}</h3>
                                                {staff.englishName && <p className="text-[10px] font-bold text-gray-400 -mt-1 uppercase tracking-wider">{staff.englishName}</p>}
                                                <p className="text-accent font-medium text-sm mb-1 mt-1">{staff.role}</p>
                                                {staff.englishRole && <p className="text-blue-500 font-medium text-[10px] mb-2">{staff.englishRole}</p>}
                                                <p className="text-gray-400 text-xs px-3 py-1 bg-gray-50 rounded-full">{staff.email || '이메일 없음'}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )
                }

                {/* Mission & Evangelism Management Section */}
                {
                    activeTab === 'mission' && (
                        <section className="space-y-12 animate-fade-in">
                            <div className="flex items-center justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-primary">선교와 전도 관리</h2>
                                    <p className="text-gray-500 mt-2 font-medium">선교와 전도(성경번역 선교) 페이지의 모든 텍스트 내용을 통합 관리합니다.</p>
                                </div>
                                <button
                                    onClick={handleFormSubmit}
                                    disabled={isLoading}
                                    className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold hover:bg-primary-dark transition-all shadow-lg hover:shadow-primary/20 disabled:opacity-50"
                                >
                                    {isLoading ? <span className="animate-pulse">저장 중...</span> : <><Check size={20} /> 설정 저장하기</>}
                                </button>
                            </div>



                            {/* Section 2: 하나님의 말씀은 모든 민족에게 */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><BookOpen size={20} /></div>
                                    Section 2: 하나님의 말씀은 모든 민족에게
                                </h3>
                                <div className="space-y-4">
                                    <BannerManager
                                        label="섹션 이미지 업로드"
                                        value={formData.missionSec2Image}
                                        fieldName="missionSec2Image"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        onChange={(val) => setFormData(prev => ({ ...prev, missionSec2Image: val }))}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (한국어)</label>
                                            <input type="text" value={formData.missionSec2Title} onChange={e => setFormData(p => ({...p, missionSec2Title: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (English)</label>
                                            <input type="text" value={formData.missionSec2TitleEn} onChange={e => setFormData(p => ({...p, missionSec2TitleEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (한국어)</label>
                                            <textarea rows={6} value={formData.missionSec2Content} onChange={e => setFormData(p => ({...p, missionSec2Content: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (English)</label>
                                            <textarea rows={6} value={formData.missionSec2ContentEn} onChange={e => setFormData(p => ({...p, missionSec2ContentEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: 카니누와를 향한 하나님의 사랑 */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600"><Heart size={20} /></div>
                                    Section 3: 카니누와를 향한 하나님의 사랑
                                </h3>
                                <div className="space-y-4">
                                    <BannerManager
                                        label="섹션 이미지 업로드"
                                        value={formData.missionSec3Image}
                                        fieldName="missionSec3Image"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        onChange={(val) => setFormData(prev => ({ ...prev, missionSec3Image: val }))}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (한국어)</label>
                                            <input type="text" value={formData.missionSec3Title} onChange={e => setFormData(p => ({...p, missionSec3Title: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (English)</label>
                                            <input type="text" value={formData.missionSec3TitleEn} onChange={e => setFormData(p => ({...p, missionSec3TitleEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (한국어)</label>
                                            <textarea rows={6} value={formData.missionSec3Content} onChange={e => setFormData(p => ({...p, missionSec3Content: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (English)</label>
                                            <textarea rows={6} value={formData.missionSec3ContentEn} onChange={e => setFormData(p => ({...p, missionSec3ContentEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>

                                    {/* 현재 사역 리스트 (4개) */}
                                    <div className="p-5 bg-gray-50 rounded-2xl space-y-4">
                                        <h4 className="font-bold text-gray-700 text-sm">현재 사역 리스트 (4가지 항목)</h4>
                                        {[1, 2, 3, 4].map(num => (
                                            <div key={num} className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-gray-200/50 pb-3 last:border-b-0 last:pb-0">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-400 mb-1">사역 {num} (한국어)</label>
                                                    <input type="text" value={formData[`missionSec3Activity${num}`]} onChange={e => setFormData(p => ({...p, [`missionSec3Activity${num}`]: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-400 mb-1">사역 {num} (English)</label>
                                                    <input type="text" value={formData[`missionSec3Activity${num}En`]} onChange={e => setFormData(p => ({...p, [`missionSec3Activity${num}En`]: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Section 4: 성경번역은 한 사람의 헌신으로 완성되지 않습니다. */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-amber-50 rounded-xl text-amber-600"><Users size={20} /></div>
                                    Section 4: 성경번역은 한 사람의 헌신으로 완성되지 않습니다.
                                </h3>
                                <div className="space-y-4">
                                    <BannerManager
                                        label="섹션 이미지 업로드"
                                        value={formData.missionSec4Image}
                                        fieldName="missionSec4Image"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        onChange={(val) => setFormData(prev => ({ ...prev, missionSec4Image: val }))}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (한국어)</label>
                                            <input type="text" value={formData.missionSec4Title} onChange={e => setFormData(p => ({...p, missionSec4Title: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (English)</label>
                                            <input type="text" value={formData.missionSec4TitleEn} onChange={e => setFormData(p => ({...p, missionSec4TitleEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (한국어)</label>
                                            <textarea rows={6} value={formData.missionSec4Content} onChange={e => setFormData(p => ({...p, missionSec4Content: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (English)</label>
                                            <textarea rows={6} value={formData.missionSec4ContentEn} onChange={e => setFormData(p => ({...p, missionSec4ContentEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Section 5: 말씀을 넘어 삶으로 */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600"><CheckCircle2 size={20} /></div>
                                    Section 5: 말씀을 넘어 삶으로
                                </h3>
                                <div className="space-y-4">
                                    <BannerManager
                                        label="섹션 이미지 업로드"
                                        value={formData.missionSec5Image}
                                        fieldName="missionSec5Image"
                                        bannerFiles={bannerFiles}
                                        setBannerFiles={setBannerFiles}
                                        onChange={(val) => setFormData(prev => ({ ...prev, missionSec5Image: val }))}
                                    />
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (한국어)</label>
                                            <input type="text" value={formData.missionSec5Title} onChange={e => setFormData(p => ({...p, missionSec5Title: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">소제목 (English)</label>
                                            <input type="text" value={formData.missionSec5TitleEn} onChange={e => setFormData(p => ({...p, missionSec5TitleEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (한국어)</label>
                                            <textarea rows={6} value={formData.missionSec5Content} onChange={e => setFormData(p => ({...p, missionSec5Content: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (English)</label>
                                            <textarea rows={6} value={formData.missionSec5ContentEn} onChange={e => setFormData(p => ({...p, missionSec5ContentEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Missionary Video Message Section */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-blue-50 rounded-xl text-blue-600"><Video size={20} /></div>
                                    선교지 영상 편지 관리
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 mb-1">동영상 링크 (YouTube 또는 Google Drive 공유 링크)</label>
                                        <input type="text" value={formData.missionVideoUrl} onChange={e => setFormData(p => ({...p, missionVideoUrl: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" placeholder="https://drive.google.com/file/d/.../view?usp=sharing" />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">영상 편지 제목 (한국어)</label>
                                            <input type="text" value={formData.missionVideoTitle} onChange={e => setFormData(p => ({...p, missionVideoTitle: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">영상 편지 제목 (English)</label>
                                            <input type="text" value={formData.missionVideoTitleEn} onChange={e => setFormData(p => ({...p, missionVideoTitleEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (한국어)</label>
                                            <textarea rows={3} value={formData.missionVideoDesc} onChange={e => setFormData(p => ({...p, missionVideoDesc: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">설명 내용 (English)</label>
                                            <textarea rows={3} value={formData.missionVideoDescEn} onChange={e => setFormData(p => ({...p, missionVideoDescEn: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Prayer Requests Section */}
                            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
                                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <div className="p-2 bg-red-50 rounded-xl text-red-600"><Heart size={20} /></div>
                                    기도 제목 (4개)
                                </h3>
                                {[1, 2, 3, 4].map(num => (
                                    <div key={num} className="p-5 bg-gray-50 rounded-2xl space-y-4">
                                        <h4 className="font-bold text-gray-700 text-sm">기도 제목 {num}</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">기도 제목 (한국어)</label>
                                                <textarea rows={2} value={formData[`missionPrayer${num}`]} onChange={e => setFormData(p => ({...p, [`missionPrayer${num}`]: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 mb-1">기도 제목 (English)</label>
                                                <textarea rows={2} value={formData[`missionPrayer${num}En`]} onChange={e => setFormData(p => ({...p, [`missionPrayer${num}En`]: e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary/20 bg-white" />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )
                }

                {/* Calendar List & Manager */}
                {
                    activeTab === 'calendar' && (
                        <div className="animate-fade-in-up">
                            <AdminCalendarManager
                                calendarEvents={calendarEvents}
                                onEdit={(item) => handleEdit(item, 'calendar')}
                                onDelete={(id) => handleDelete('calendar', id)}
                                onAddNew={(dateStr) => {
                                    setEditingId(null);
                                    setFormData({
                                        ...formData,
                                        title: '',
                                        titleEn: '',
                                        date: dateStr || '',
                                        startDate: dateStr || '',
                                        endDate: dateStr || '',
                                        note: '',
                                        noteEn: '',
                                        eventType: 'default'
                                    });
                                    setShowAddForm(true);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            />
                        </div>
                    )
                }

                {/* 회원 승인 관리 (User Management) */}
                {
                    activeTab === 'users' && (
                        <div className="space-y-10 animate-fade-in-up">
                            {/* 멤버십 전용 메뉴 설정 (Membership Access Settings) */}
                            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-white flex-wrap gap-4">
                                    <h2 className="font-black text-primary text-xl flex items-center gap-3">
                                        <Settings size={22} className="text-accent" />
                                        멤버십 전용 메뉴 설정 (권한 제어)
                                    </h2>
                                    <button
                                        onClick={handleSaveProtectedPaths}
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl text-xs font-black hover:bg-primary-dark transition-all shadow-md active:scale-95 hover:scale-102"
                                    >
                                        메뉴 설정 저장하기 💾
                                    </button>
                                </div>

                                <div className="p-8 space-y-6">
                                    <p className="text-sm text-gray-500 font-medium">
                                        체크된 메뉴는 **로그인하여 관리자 승인을 받은 정회원만** 접근할 수 있습니다.
                                        체크가 해제된 메뉴는 비회원을 포함한 모든 방문자에게 전체 공개됩니다.
                                    </p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {[
                                            { label: '🎥 주일예배 말씀 전체', path: '/sermons', category: '설교와 말씀' },
                                            { label: '✍️ 신학 칼럼', path: '/sermons/column', category: '설교와 말씀' },
                                            { label: '🎓 교육/사역 전체', path: '/ministry', category: '교육 & 사역' },
                                            { label: '📖 TEE 교육', path: '/ministry/tee', category: '교육 & 사역' },
                                            { label: '📖 Bible Study', path: '/ministry/bible', category: '교육 & 사역' },
                                            { label: '👥 팀사역', path: '/ministry/team', category: '교육 & 사역' },
                                            { label: '🙏 중보기도', path: '/ministry/prayer', category: '교육 & 사역' },
                                            { label: '🌏 선교와 전도', path: '/ministry/mission', category: '교육 & 사역' },
                                            { label: '📄 주보 전체', path: '/news/bulletin', category: '교회 소식' },
                                            { label: '📅 교회 일정', path: '/news/calendar', category: '교회 소식' },
                                            { label: '🖼️ 갤러리', path: '/news/gallery', category: '교회 소식' },
                                            { label: '📢 공지사항', path: '/news/notice', category: '교회 소식' }
                                        ].map((item) => (
                                            <label
                                                key={item.path}
                                                className={clsx(
                                                    "flex items-center justify-between p-5 rounded-2xl border cursor-pointer transition-all hover:bg-gray-50/50 hover:border-gray-200",
                                                    selectedPaths.includes(item.path)
                                                        ? "bg-primary/5 border-primary/20 text-primary-dark"
                                                        : "bg-white border-gray-100 text-gray-700"
                                                )}
                                            >
                                                <div className="flex flex-col text-left">
                                                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{item.category}</span>
                                                    <span className="text-sm font-black mt-0.5">{item.label}</span>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedPaths.includes(item.path)}
                                                    onChange={() => handleTogglePath(item.path)}
                                                    className="w-5 h-5 rounded text-primary focus:ring-primary/20 accent-primary cursor-pointer shrink-0"
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* 회원 가입 신청 데이터베이스 */}
                            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-white">
                                    <h2 className="font-black text-primary text-xl flex items-center gap-3">
                                        <Shield size={22} className="text-accent" />
                                        회원 가입 신청 데이터베이스
                                        <span className="text-sm font-bold text-gray-300 ml-2">
                                            총 {usersList.length}명
                                        </span>
                                    </h2>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="text-left bg-gray-50/50 text-[11px] uppercase tracking-[0.2em] text-gray-400 font-black">
                                                <th className="px-8 py-6 border-b border-gray-50">이름</th>
                                                <th className="px-8 py-6 border-b border-gray-50">이메일</th>
                                                <th className="px-8 py-6 border-b border-gray-50">연락처</th>
                                                <th className="px-8 py-6 border-b border-gray-50">가입일</th>
                                                <th className="px-8 py-6 border-b border-gray-50 text-center">승인 상태</th>
                                                <th className="px-8 py-6 border-b border-gray-50 text-right">작업</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {usersList.length === 0 ? (
                                                <tr>
                                                    <td colSpan="6" className="px-8 py-20 text-center text-gray-400 font-medium">
                                                        가입한 회원이 아직 없습니다.
                                                    </td>
                                                </tr>
                                            ) : (
                                                usersList.map((user) => (
                                                    <tr key={user.id} className="hover:bg-gray-50/50 transition-all">
                                                        <td className="px-8 py-5 text-sm font-black text-slate-800">{user.name}</td>
                                                        <td className="px-8 py-5 text-sm text-gray-500">{user.email}</td>
                                                        <td className="px-8 py-5 text-sm text-gray-500 font-mono">{user.phone || '-'}</td>
                                                        <td className="px-8 py-5 text-xs text-gray-400 font-mono">
                                                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                                                        </td>
                                                        <td className="px-8 py-5 text-center">
                                                            <span className={clsx(
                                                                "text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider inline-block",
                                                                user.status === 'approved' 
                                                                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                                                                    : "bg-amber-50 text-amber-600 border border-amber-100 animate-pulse"
                                                            )}>
                                                                {user.status === 'approved' ? '승인 완료' : '대기 중'}
                                                            </span>
                                                        </td>
                                                        <td className="px-8 py-5 text-right whitespace-nowrap space-x-2">
                                                            {user.status === 'pending' ? (
                                                                <>
                                                                    <button
                                                                        onClick={async () => {
                                                                            if (window.confirm(`${user.name} 님의 회원 가입을 승인하시겠습니까?`)) {
                                                                                await dbService.updateItem('users', user.id, { status: 'approved' });
                                                                            }
                                                                        }}
                                                                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                                                                    >
                                                                        승인
                                                                    </button>
                                                                    <button
                                                                        onClick={async () => {
                                                                            if (window.confirm(`정말 ${user.name} 님의 가입 신청을 거절하고 삭제하시겠습니까?`)) {
                                                                                await dbService.deleteItem('users', user.id);
                                                                            }
                                                                        }}
                                                                        className="px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold transition-all"
                                                                    >
                                                                        거절
                                                                    </button>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        onClick={async () => {
                                                                            if (window.confirm(`${user.name} 님의 승인을 취소하고 대기 상태로 변경하시겠습니까?`)) {
                                                                                await dbService.updateItem('users', user.id, { status: 'pending' });
                                                                            }
                                                                        }}
                                                                        className="px-3 py-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-lg text-xs font-bold transition-all"
                                                                    >
                                                                        승인 취소
                                                                    </button>
                                                                    <button
                                                                        onClick={async () => {
                                                                            if (window.confirm(`정말 ${user.name} 회원을 강제 탈퇴(삭제) 처리하시겠습니까?`)) {
                                                                                await dbService.deleteItem('users', user.id);
                                                                            }
                                                                        }}
                                                                        className="px-3 py-1.5 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-xs font-bold transition-all"
                                                                    >
                                                                        삭제
                                                                    </button>
                                                                </>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )
                }
            </main>
        </div>
    );
};

const SidebarItem = ({ icon, label, active, onClick }) => (
    <button
        onClick={onClick}
        className={clsx(
            "w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold text-sm group",
            active
                ? "bg-white text-primary shadow-xl shadow-black/20"
                : "text-white/40 hover:text-white hover:bg-white/5"
        )}
    >
        <span className={clsx("transition-transform duration-300", active && "scale-110")}>{icon}</span>
        {label}
        {active && <div className="ml-auto w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />}
    </button>
);

const AdminTableRow = React.memo(({ idx, date, title, subText, tag, onEdit, onDelete, link, showView = true, onMoveUp, onMoveDown, isFirst, isLast }) => (
    <tr className="hover:bg-gray-50/50 transition-all group">
        <td className="px-4 md:px-8 py-5 md:py-7 whitespace-nowrap text-xs md:text-sm text-gray-400 font-mono font-bold">{date || '-'}</td>
        <td className="px-4 md:px-8 py-5 md:py-7">
            <div className="flex items-center gap-3">
                <div className="flex flex-col">
                    <span className="text-sm font-black text-slate-800 line-clamp-1">{title || '제목 없음'}</span>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-gray-100 text-gray-500 rounded">{subText}</span>
                        {tag && <span className="text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-500 rounded">필독</span>}
                    </div>
                </div>
                {link && showView && (
                    <a href={link} target="_blank" rel="noopener noreferrer" className="opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-primary/5 text-primary rounded-lg hover:bg-primary hover:text-white shrink-0">
                        <ExternalLink size={14} />
                    </a>
                )}
            </div>
        </td>
        <td className="px-4 md:px-8 py-5 md:py-7 whitespace-nowrap text-right space-x-2 flex justify-end items-center">
            {onMoveUp && onMoveDown && (
                <div className="flex flex-col gap-1 mr-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={onMoveUp}
                        disabled={isFirst}
                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-primary disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                    >
                        <ArrowUp size={14} />
                    </button>
                    <button
                        onClick={onMoveDown}
                        disabled={isLast}
                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-primary disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-gray-400"
                    >
                        <ArrowDown size={14} />
                    </button>
                </div>
            )}
            <button
                onClick={onEdit}
                className="text-gray-200 hover:text-primary transition-all p-2.5 md:p-3 hover:bg-primary/5 rounded-2xl group/btn active:scale-90"
            >
                <Settings size={18} className="md:w-5 md:h-5 text-gray-400 group-hover/btn:text-primary" />
            </button>
            <button
                onClick={onDelete}
                className="text-gray-200 hover:text-red-500 transition-all p-2.5 md:p-3 hover:bg-red-50 rounded-2xl group/btn active:scale-90"
            >
                <Trash2 size={18} className="md:w-5 md:h-5" />
            </button>
        </td>
    </tr>
), (prev, next) => {
    return prev.idx === next.idx && prev.date === next.date && prev.title === next.title && prev.subText === next.subText && prev.tag === next.tag && prev.link === next.link && prev.isFirst === next.isFirst && prev.isLast === next.isLast;
});

const AdminMobileCard = React.memo(({ idx, date, title, subText, tag, onEdit, onDelete, link, onMoveUp, onMoveDown, isFirst, isLast }) => (
    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative group">
        <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-gray-400 font-mono bg-gray-50 px-2 py-1 rounded">{date || '-'}</span>
            <div className="flex gap-2">
                {onEdit && (
                    <button onClick={onEdit} className="p-2 bg-gray-50 text-gray-400 rounded-xl hover:bg-primary hover:text-white transition-colors">
                        <Settings size={16} />
                    </button>
                )}
                {onDelete && (
                    <button onClick={onDelete} className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
        <h3 className="font-bold text-gray-800 text-lg mb-1 line-clamp-2">{title || '제목 없음'}</h3>
        <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">{subText}</span>
            {tag && <span className="text-xs font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded">필독</span>}
        </div>

        <div className="flex justify-between items-center border-t border-gray-50 pt-3">
            <div className="flex gap-1">
                {onMoveUp && onMoveDown && (
                    <>
                        <button onClick={onMoveUp} disabled={isFirst} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 disabled:opacity-20 active:bg-gray-200">
                            <ArrowUp size={16} />
                        </button>
                        <button onClick={onMoveDown} disabled={isLast} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 disabled:opacity-20 active:bg-gray-200">
                            <ArrowDown size={16} />
                        </button>
                    </>
                )}
            </div>
            {link && (
                <a href={link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                    보기 <ExternalLink size={12} />
                </a>
            )}
        </div>
    </div>
), (prev, next) => {
    return prev.idx === next.idx && prev.date === next.date && prev.title === next.title && prev.subText === next.subText && prev.tag === next.tag && prev.link === next.link && prev.isFirst === next.isFirst && prev.isLast === next.isLast;
});

export default Admin;

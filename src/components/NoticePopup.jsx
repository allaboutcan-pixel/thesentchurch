import { useState, useEffect } from 'react';
import { X, ArrowRight, ChevronLeft, ChevronRight, Bell } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

const MotionDiv = motion.div;

const NoticePopup = ({ notice }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentSlide, setCurrentSlide] = useState(0);
    const { i18n } = useTranslation();

    const isEn = i18n.language === 'en';
    const images = notice?.images && notice.images.length > 0
        ? notice.images
        : (notice?.image ? [notice.image] : []);

    useEffect(() => {
        // Only show if the notice exists and has showPopup true
        if (!notice || !notice.showPopup) return;

        const lastClosed = localStorage.getItem('notice_closed_date');

        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const todayStr = `${year}-${month}-${day}`;

        if (lastClosed !== todayStr) {
            // Delay popup slightly for better UX
            const timer = setTimeout(() => {
                setCurrentSlide(0);
                setIsOpen(true);
            }, 150);
            return () => clearTimeout(timer);
        }
    }, [notice]);

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const handleClose = (dontShowToday = false) => {
        if (dontShowToday) {
            const d = new Date();
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const todayStr = `${year}-${month}-${day}`;
            localStorage.setItem('notice_closed_date', todayStr);
        }
        setIsOpen(false);
    };

    if (!notice) return null;

    const title = isEn && notice.titleEn ? notice.titleEn : notice.title;
    const content = isEn && notice.contentEn ? notice.contentEn : notice.content;
    const formattedDate = notice.date ? String(notice.date).substring(0, 10) : '';

    return (
        <AnimatePresence>
            {isOpen && (
                <MotionDiv
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => handleClose(false)}
                    className="fixed inset-0 z-[160] flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-md"
                >
                    <MotionDiv
                        initial={{ opacity: 0, scale: 0.96, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 12 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="notice-popup-title"
                        className="relative w-full max-w-lg max-h-[90vh] bg-white rounded-[28px] shadow-[0_25px_70px_-15px_rgba(15,76,129,0.28)] border border-slate-200/80 overflow-hidden flex flex-col"
                    >
                        {/* Top Accent Line */}
                        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-primary-light to-accent shrink-0" />

                        {/* Header */}
                        <div className="px-6 pt-4 pb-3.5 flex items-center justify-between border-b border-slate-100 shrink-0">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-tight shrink-0">
                                    <Bell size={13} className="shrink-0" />
                                    {isEn ? 'Notice' : '공지사항'}
                                </span>
                                {formattedDate && (
                                    <span className="text-xs font-medium text-slate-400 truncate">
                                        {formattedDate}
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => handleClose(false)}
                                aria-label={isEn ? 'Close notice' : '공지사항 닫기'}
                                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors shrink-0"
                            >
                                <X size={17} />
                            </button>
                        </div>

                        {/* Scrollable Body (Image + Full Text) */}
                        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                            {/* Multi-Image Slider/Carousel */}
                            {images.length > 0 && (
                                <div className="px-5 pt-5">
                                    <div className="relative w-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                                        <div
                                            className="flex w-full transition-transform duration-500 ease-out"
                                            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                                        >
                                            {images.map((imgUrl, idx) => (
                                                <div
                                                    key={idx}
                                                    className="w-full flex-shrink-0 flex items-center justify-center bg-slate-50"
                                                >
                                                    <img
                                                        src={imgUrl}
                                                        alt={`${title || 'Notice'} - ${idx + 1}`}
                                                        className="w-full max-h-[38vh] object-contain"
                                                        referrerPolicy="no-referrer"
                                                    />
                                                </div>
                                            ))}
                                        </div>

                                        {/* Navigation Arrows & Dots */}
                                        {images.length > 1 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentSlide(prev => (prev === 0 ? images.length - 1 : prev - 1))}
                                                    aria-label={isEn ? 'Previous image' : '이전 이미지'}
                                                    className="absolute left-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-700 p-1.5 rounded-full shadow-md transition-all backdrop-blur-sm z-20"
                                                >
                                                    <ChevronLeft size={18} />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentSlide(prev => (prev === images.length - 1 ? 0 : prev + 1))}
                                                    aria-label={isEn ? 'Next image' : '다음 이미지'}
                                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-700 p-1.5 rounded-full shadow-md transition-all backdrop-blur-sm z-20"
                                                >
                                                    <ChevronRight size={18} />
                                                </button>

                                                <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-sm z-20">
                                                    {images.map((_, idx) => (
                                                        <button
                                                            key={idx}
                                                            type="button"
                                                            onClick={() => setCurrentSlide(idx)}
                                                            aria-label={`${idx + 1}`}
                                                            className={`h-1.5 rounded-full transition-all duration-300 ${
                                                                currentSlide === idx ? "bg-white w-4" : "bg-white/55 w-1.5"
                                                            }`}
                                                        />
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Title & Full Content */}
                            <div className="px-6 py-5">
                                <h4
                                    id="notice-popup-title"
                                    className="text-slate-900 font-extrabold text-lg sm:text-xl leading-snug tracking-tight break-words"
                                >
                                    {title}
                                </h4>
                                {content && (
                                    <div className="mt-3 pt-3 border-t border-slate-100">
                                        <p className="text-slate-600 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[15px] leading-[1.75]">
                                            {content}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="px-6 py-3.5 bg-slate-50/90 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={() => handleClose(true)}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-800 py-1.5 px-2 -ml-2 rounded-lg hover:bg-slate-200/60 transition-colors"
                            >
                                {isEn ? "Don't show today" : '오늘 하루 보지 않기'}
                            </button>
                            <Link
                                to="/news/notice"
                                state={{ openItem: JSON.parse(JSON.stringify(notice)) }}
                                className="inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl shadow-md shadow-primary/20 transition-all"
                                onClick={() => handleClose(false)}
                            >
                                <span>{isEn ? 'View Details' : '자세히 보기'}</span>
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    </MotionDiv>
                </MotionDiv>
            )}
        </AnimatePresence>
    );
};

export default NoticePopup;

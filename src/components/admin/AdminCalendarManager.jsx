import React, { useState, useMemo } from 'react';
import { 
    Calendar as CalendarIcon, 
    List, 
    ChevronLeft, 
    ChevronRight, 
    Search, 
    Plus, 
    Settings, 
    Trash2, 
    Info, 
    Sparkles, 
    RotateCcw,
    CalendarDays
} from 'lucide-react';
import clsx from 'clsx';
import { parseDateLocal, getDayName } from '../../utils/dateUtils';

// Helper to format Date object to YYYY-MM-DD
const formatDateKey = (date) => {
    if (!date) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

// Helper to format date display in Korean
const formatDisplayDate = (startDateStr, endDateStr) => {
    if (!startDateStr) return { primary: '-', dayName: '', isRange: false, fullText: '-' };
    try {
        const sDate = parseDateLocal(startDateStr);
        const sDay = getDayName(startDateStr, 'ko');
        const sYear = sDate.getFullYear();
        const sMonth = String(sDate.getMonth() + 1).padStart(2, '0');
        const sDayNum = String(sDate.getDate()).padStart(2, '0');
        
        if (!endDateStr || endDateStr === startDateStr) {
            return {
                primary: `${sYear}.${sMonth}.${sDayNum} (${sDay})`,
                dayName: sDay,
                isRange: false,
                fullText: `${sYear}.${sMonth}.${sDayNum} (${sDay})`
            };
        }

        const eDate = parseDateLocal(endDateStr);
        const eDay = getDayName(endDateStr, 'ko');
        const eYear = eDate.getFullYear();
        const eMonth = String(eDate.getMonth() + 1).padStart(2, '0');
        const eDayNum = String(eDate.getDate()).padStart(2, '0');

        const isSameYear = sYear === eYear;
        const isSameMonth = isSameYear && sMonth === eMonth;

        let endFormatted = '';
        if (isSameMonth) {
            endFormatted = `${eDayNum} (${eDay})`;
        } else if (isSameYear) {
            endFormatted = `${eMonth}.${eDayNum} (${eDay})`;
        } else {
            endFormatted = `${eYear}.${eMonth}.${eDayNum} (${eDay})`;
        }

        return {
            primary: `${sYear}.${sMonth}.${sDayNum} (${sDay}) ~ ${endFormatted}`,
            dayName: sDay,
            isRange: true,
            fullText: `${sYear}.${sMonth}.${sDayNum} (${sDay}) ~ ${eYear}.${eMonth}.${eDayNum} (${eDay})`
        };
    } catch (e) {
        return {
            primary: startDateStr,
            dayName: '',
            isRange: false,
            fullText: startDateStr
        };
    }
};

// Check if a given Date falls within an event's date range
const isDateInEventRange = (date, event) => {
    if (!date || !event || (!event.startDate && !event.date)) return false;
    try {
        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
        const startRaw = event.startDate || event.date;
        const endRaw = event.endDate || event.startDate || event.date;

        const startObj = parseDateLocal(startRaw);
        const endObj = parseDateLocal(endRaw);

        const s = new Date(startObj.getFullYear(), startObj.getMonth(), startObj.getDate()).getTime();
        const e = new Date(endObj.getFullYear(), endObj.getMonth(), endObj.getDate()).getTime();

        return d >= s && d <= e;
    } catch (err) {
        return false;
    }
};

const isSameDay = (d1, d2) => {
    if (!d1 || !d2) return false;
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
};

const AdminCalendarManager = ({ calendarEvents = [], onEdit, onDelete, onAddNew }) => {
    const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'list'
    const [currentMonthDate, setCurrentMonthDate] = useState(() => new Date());
    const [selectedDate, setSelectedDate] = useState(() => new Date());

    // Filter states for list view
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedYear, setSelectedYear] = useState('all');
    const [selectedMonth, setSelectedMonth] = useState('all');

    // Available years from events
    const availableYears = useMemo(() => {
        const years = new Set();
        const currentYear = new Date().getFullYear();
        years.add(currentYear);
        calendarEvents.forEach(item => {
            const raw = item.startDate || item.date;
            if (raw) {
                const y = raw.split('-')[0];
                if (y && !isNaN(y)) years.add(parseInt(y, 10));
            }
        });
        return Array.from(years).sort((a, b) => b - a);
    }, [calendarEvents]);

    // Calendar grid calculations
    const year = currentMonthDate.getFullYear();
    const month = currentMonthDate.getMonth(); // 0-indexed

    const prevMonth = () => setCurrentMonthDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentMonthDate(new Date(year, month + 1, 1));
    const goToToday = () => {
        const today = new Date();
        setCurrentMonthDate(new Date(today.getFullYear(), today.getMonth(), 1));
        setSelectedDate(today);
    };

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfWeek = new Date(year, month, 1).getDay();

    const gridDays = useMemo(() => {
        const days = [];
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = firstDayOfWeek - 1; i >= 0; i--) {
            days.push({
                date: new Date(year, month - 1, prevMonthLastDay - i),
                currentMonth: false
            });
        }
        for (let i = 1; i <= daysInMonth; i++) {
            days.push({
                date: new Date(year, month, i),
                currentMonth: true
            });
        }
        const totalSlots = Math.ceil(days.length / 7) * 7;
        const remaining = totalSlots - days.length;
        for (let i = 1; i <= remaining; i++) {
            days.push({
                date: new Date(year, month + 1, i),
                currentMonth: false
            });
        }
        return days;
    }, [year, month, daysInMonth, firstDayOfWeek]);

    const weeks = useMemo(() => {
        const rows = [];
        for (let i = 0; i < gridDays.length; i += 7) {
            rows.push(gridDays.slice(i, i + 7));
        }
        return rows;
    }, [gridDays]);

    // Events for selected date
    const selectedDateEvents = useMemo(() => {
        return calendarEvents.filter(event => isDateInEventRange(selectedDate, event));
    }, [calendarEvents, selectedDate]);

    // Filtered events for list view
    const filteredEvents = useMemo(() => {
        return calendarEvents.filter(item => {
            const startDateStr = item.startDate || item.date || '';
            const endDateStr = item.endDate || startDateStr;

            // Year filter
            if (selectedYear !== 'all') {
                const sYear = startDateStr.split('-')[0];
                const eYear = endDateStr.split('-')[0];
                if (sYear !== String(selectedYear) && eYear !== String(selectedYear)) {
                    return false;
                }
            }

            // Month filter
            if (selectedMonth !== 'all') {
                const paddedMonth = String(selectedMonth).padStart(2, '0');
                const sMonth = startDateStr.split('-')[1];
                const eMonth = endDateStr.split('-')[1];
                if (sMonth !== paddedMonth && eMonth !== paddedMonth) {
                    return false;
                }
            }

            // Search query
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase().trim();
                const matchTitle = (item.title || '').toLowerCase().includes(q);
                const matchTitleEn = (item.titleEn || '').toLowerCase().includes(q);
                const matchNote = (item.note || '').toLowerCase().includes(q);
                const matchDate = startDateStr.includes(q) || endDateStr.includes(q);
                if (!matchTitle && !matchTitleEn && !matchNote && !matchDate) {
                    return false;
                }
            }

            return true;
        }).sort((a, b) => {
            const dateA = a.startDate || a.date || '';
            const dateB = b.startDate || b.date || '';
            return new Date(dateA) - new Date(dateB);
        });
    }, [calendarEvents, selectedYear, selectedMonth, searchQuery]);

    const selectedDateFormatted = useMemo(() => {
        const y = selectedDate.getFullYear();
        const m = selectedDate.getMonth() + 1;
        const d = selectedDate.getDate();
        const dayName = ['일', '월', '화', '수', '목', '금', '토'][selectedDate.getDay()];
        return `${y}년 ${m}월 ${d}일 (${dayName})`;
    }, [selectedDate]);

    return (
        <div className="space-y-6">
            {/* Top Toolbar: View Switcher */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                        <CalendarDays size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-black text-gray-800">교회 일정 관리</h2>
                        <p className="text-xs font-bold text-gray-400 mt-0.5">
                            총 {calendarEvents.length}개의 일정이 등록되어 있습니다.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    {/* View Mode Toggle */}
                    <div className="bg-gray-100 p-1.5 rounded-2xl flex items-center gap-1 w-full md:w-auto">
                        <button
                            type="button"
                            onClick={() => setViewMode('calendar')}
                            className={clsx(
                                "flex-1 md:flex-initial px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2",
                                viewMode === 'calendar'
                                    ? "bg-white text-primary shadow-sm"
                                    : "text-gray-500 hover:text-gray-900"
                            )}
                        >
                            <CalendarIcon size={16} />
                            달력으로 보기
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            className={clsx(
                                "flex-1 md:flex-initial px-5 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2",
                                viewMode === 'list'
                                    ? "bg-white text-primary shadow-sm"
                                    : "text-gray-500 hover:text-gray-900"
                            )}
                        >
                            <List size={16} />
                            목록으로 보기
                        </button>
                    </div>
                </div>
            </div>

            {/* View 1: Calendar View */}
            {viewMode === 'calendar' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
                    {/* Main Monthly Calendar */}
                    <div className="lg:col-span-8 bg-white rounded-3xl p-6 shadow-xl border border-gray-100 flex flex-col">
                        {/* Month Navigation Header */}
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <h3 className="text-2xl font-black text-primary">
                                    {year}년 {month + 1}월
                                </h3>
                                <button
                                    onClick={goToToday}
                                    className="px-3 py-1 bg-gray-100 hover:bg-primary/10 hover:text-primary text-gray-500 rounded-xl text-xs font-bold transition-all"
                                >
                                    오늘
                                </button>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={prevMonth}
                                    className="p-2.5 hover:bg-gray-100 text-gray-400 hover:text-primary rounded-2xl transition-all"
                                    title="이전 달"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={nextMonth}
                                    className="p-2.5 hover:bg-gray-100 text-gray-400 hover:text-primary rounded-2xl transition-all"
                                    title="다음 달"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Weekday Labels */}
                        <div className="grid grid-cols-7 border-b border-gray-100 mb-3 pb-3 text-center">
                            {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
                                <div
                                    key={d}
                                    className={clsx(
                                        "text-xs font-black uppercase tracking-wider",
                                        i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-gray-400"
                                    )}
                                >
                                    {d}
                                </div>
                            ))}
                        </div>

                        {/* Calendar Grid */}
                        <div className="flex-grow flex flex-col gap-1.5">
                            {weeks.map((week, wIdx) => (
                                <div key={wIdx} className="grid grid-cols-7 gap-1.5 min-h-[5.5rem]">
                                    {week.map((day, dIdx) => {
                                        const dayEvents = calendarEvents.filter(e => isDateInEventRange(day.date, e));
                                        const isSelected = isSameDay(day.date, selectedDate);
                                        const isToday = isSameDay(day.date, new Date());
                                        const isSunday = day.date.getDay() === 0;
                                        const isSaturday = day.date.getDay() === 6;

                                        return (
                                            <div
                                                key={dIdx}
                                                onClick={() => setSelectedDate(day.date)}
                                                className={clsx(
                                                    "relative p-2 rounded-2xl transition-all cursor-pointer flex flex-col border",
                                                    day.currentMonth ? "bg-white" : "bg-gray-50/40 opacity-40",
                                                    isSelected
                                                        ? "ring-2 ring-primary border-primary bg-primary/[0.03] shadow-md z-10"
                                                        : "border-gray-100 hover:border-primary/30 hover:bg-gray-50/60"
                                                )}
                                            >
                                                {/* Day Number */}
                                                <div className="flex items-center justify-between">
                                                    <span
                                                        className={clsx(
                                                            "text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full transition-colors",
                                                            isToday
                                                                ? "bg-accent text-white font-black shadow-sm"
                                                                : isSelected
                                                                    ? "bg-primary text-white font-black"
                                                                    : isSunday
                                                                        ? "text-red-500"
                                                                        : isSaturday
                                                                            ? "text-blue-500"
                                                                            : "text-gray-700"
                                                        )}
                                                    >
                                                        {day.date.getDate()}
                                                    </span>

                                                    {dayEvents.length > 0 && (
                                                        <span className="text-[10px] font-black text-gray-400">
                                                            {dayEvents.length}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Event Badges */}
                                                <div className="mt-1.5 space-y-1 overflow-hidden">
                                                    {dayEvents.slice(0, 3).map((event) => (
                                                        <div
                                                            key={event.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedDate(day.date);
                                                                if (onEdit) onEdit(event);
                                                            }}
                                                            className={clsx(
                                                                "px-1.5 py-0.5 rounded text-[10px] font-bold truncate transition-all flex items-center gap-1",
                                                                event.type === 'special'
                                                                    ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-100"
                                                                    : "bg-primary/10 text-primary hover:bg-primary/20 border border-primary/10"
                                                            )}
                                                            title={`${event.title} (클릭하여 수정)`}
                                                        >
                                                            {event.type === 'special' && (
                                                                <Sparkles size={9} className="shrink-0 text-accent" />
                                                            )}
                                                            <span className="truncate">{event.title}</span>
                                                        </div>
                                                    ))}
                                                    {dayEvents.length > 3 && (
                                                        <div className="text-[9px] text-gray-400 font-bold px-1">
                                                            +{dayEvents.length - 3}개 더보기
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Selected Date Details & Actions Sidebar */}
                    <div className="lg:col-span-4 flex flex-col gap-4">
                        <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 flex flex-col h-full">
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">선택한 날짜</span>
                                    <h4 className="text-lg font-black text-gray-800 mt-0.5">
                                        {selectedDateFormatted}
                                    </h4>
                                </div>
                                <button
                                    onClick={() => onAddNew && onAddNew(formatDateKey(selectedDate))}
                                    className="bg-primary hover:bg-primary-dark text-white px-3.5 py-2 rounded-2xl shadow-md transition-all active:scale-95 flex items-center gap-1 text-xs font-bold"
                                    title="이 날짜에 새 일정 등록"
                                >
                                    <Plus size={16} />
                                    <span>일정 추가</span>
                                </button>
                            </div>

                            {/* List of events on this date */}
                            <div className="mt-4 flex-grow space-y-3 overflow-y-auto max-h-[460px] pr-1">
                                {selectedDateEvents.length === 0 ? (
                                    <div className="py-12 text-center text-gray-400 flex flex-col items-center justify-center">
                                        <Info size={36} className="text-gray-200 mb-2" />
                                        <p className="text-sm font-bold">이 날짜에 등록된 일정이 없습니다.</p>
                                        <button
                                            onClick={() => onAddNew && onAddNew(formatDateKey(selectedDate))}
                                            className="mt-4 px-4 py-2 bg-gray-50 hover:bg-gray-100 text-primary rounded-xl text-xs font-bold transition-all border border-gray-200 flex items-center gap-1.5"
                                        >
                                            <Plus size={14} /> 이 날짜에 새 일정 등록하기
                                        </button>
                                    </div>
                                ) : (
                                    selectedDateEvents.map((item) => {
                                        const dateDisplay = formatDisplayDate(item.startDate || item.date, item.endDate);
                                        return (
                                            <div
                                                key={item.id}
                                                className="p-4 bg-gray-50/70 hover:bg-gray-50 rounded-2xl border border-gray-100 transition-all group"
                                            >
                                                <div className="flex items-start justify-between gap-2 mb-2">
                                                    <span
                                                        className={clsx(
                                                            "text-[10px] font-bold px-2 py-0.5 rounded-full",
                                                            item.type === 'special'
                                                                ? "bg-rose-100 text-rose-600"
                                                                : "bg-gray-200 text-gray-600"
                                                        )}
                                                    >
                                                        {item.type === 'special' ? '★ 특별 일정' : '일반 일정'}
                                                    </span>

                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => onEdit && onEdit(item)}
                                                            className="p-1.5 text-gray-400 hover:text-primary hover:bg-white rounded-lg transition-all"
                                                            title="일정 수정"
                                                        >
                                                            <Settings size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => onDelete && onDelete(item.id)}
                                                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg transition-all"
                                                            title="일정 삭제"
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <h5 className="text-base font-black text-gray-800 leading-snug">
                                                    {item.title}
                                                </h5>
                                                {item.titleEn && (
                                                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                                                        {item.titleEn}
                                                    </p>
                                                )}

                                                <div className="mt-2 text-xs font-mono font-bold text-gray-500 flex items-center gap-1">
                                                    <CalendarIcon size={12} className="text-primary" />
                                                    <span>{dateDisplay.fullText}</span>
                                                </div>

                                                {item.note && (
                                                    <p className="mt-2 text-xs text-gray-600 bg-white p-2.5 rounded-xl border border-gray-100 leading-relaxed font-medium">
                                                        {item.note}
                                                    </p>
                                                )}

                                                <div className="mt-3 pt-2 border-t border-gray-100 flex justify-end">
                                                    <button
                                                        onClick={() => onEdit && onEdit(item)}
                                                        className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                                                    >
                                                        ✏️ 이 일정 바로 수정하기
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View 2: Enhanced List View */}
            {viewMode === 'list' && (
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in">
                    {/* Filters & Search Header */}
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Year Filter */}
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                                className="px-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="all">전체 연도</option>
                                {availableYears.map(yr => (
                                    <option key={yr} value={yr}>{yr}년</option>
                                ))}
                            </select>

                            {/* Month Filter */}
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                                className="px-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-bold text-gray-700 outline-none focus:ring-2 focus:ring-primary/20"
                            >
                                <option value="all">전체 월</option>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                    <option key={m} value={m}>{m}월</option>
                                ))}
                            </select>

                            {(selectedYear !== 'all' || selectedMonth !== 'all' || searchQuery) && (
                                <button
                                    onClick={() => {
                                        setSelectedYear('all');
                                        setSelectedMonth('all');
                                        setSearchQuery('');
                                    }}
                                    className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-500 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
                                    title="필터 초기화"
                                >
                                    <RotateCcw size={12} />
                                    초기화
                                </button>
                            )}
                        </div>

                        {/* Search Input */}
                        <div className="relative min-w-[240px]">
                            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="일정명 또는 날짜(예: 03-15) 검색"
                                className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-2xl text-xs font-medium outline-none focus:ring-2 focus:ring-primary/20"
                            />
                        </div>
                    </div>

                    {/* Desktop Table View */}
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                                    <th className="px-8 py-5 w-64">날짜 (Date)</th>
                                    <th className="px-8 py-5">일정명 (Event)</th>
                                    <th className="px-8 py-5">메모 (Note)</th>
                                    <th className="px-8 py-5 text-right w-36">관리 (Actions)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {filteredEvents.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-8 py-16 text-center text-gray-400 font-medium">
                                            <CalendarIcon size={32} className="mx-auto text-gray-300 mb-2" />
                                            {searchQuery || selectedYear !== 'all' || selectedMonth !== 'all' ? (
                                                <span>검색 조건에 맞는 일정이 없습니다.</span>
                                            ) : (
                                                <span>등록된 일정이 없습니다.</span>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredEvents.map((item) => {
                                        const dateDisplay = formatDisplayDate(item.startDate || item.date, item.endDate);
                                        const isSunday = dateDisplay.dayName === '일';
                                        const isSaturday = dateDisplay.dayName === '토';

                                        return (
                                            <tr key={item.id} className="hover:bg-gray-50/60 transition-all group">
                                                {/* Date Column */}
                                                <td className="px-8 py-5 whitespace-nowrap">
                                                    <span
                                                        className={clsx(
                                                            "text-xs font-mono font-black px-3 py-1.5 rounded-xl border inline-block",
                                                            isSunday
                                                                ? "bg-red-50 text-red-600 border-red-100"
                                                                : isSaturday
                                                                    ? "bg-blue-50 text-blue-600 border-blue-100"
                                                                    : "bg-gray-50 text-gray-700 border-gray-200"
                                                        )}
                                                    >
                                                        {dateDisplay.primary}
                                                    </span>
                                                </td>

                                                {/* Title Column */}
                                                <td className="px-8 py-5">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm font-black text-slate-800">
                                                                {item.title}
                                                            </span>
                                                            <span
                                                                className={clsx(
                                                                    "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0",
                                                                    item.type === 'special'
                                                                        ? "bg-rose-50 text-rose-600 border border-rose-100"
                                                                        : "bg-gray-100 text-gray-500"
                                                                )}
                                                            >
                                                                {item.type === 'special' ? '★ 특별 일정' : '일반 일정'}
                                                            </span>
                                                        </div>
                                                        {item.titleEn && (
                                                            <span className="text-xs text-gray-400 mt-0.5">
                                                                {item.titleEn}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Note Column */}
                                                <td className="px-8 py-5 text-sm text-gray-500 max-w-xs truncate">
                                                    {item.note || '-'}
                                                </td>

                                                {/* Actions Column */}
                                                <td className="px-8 py-5 whitespace-nowrap text-right space-x-2">
                                                    <button
                                                        onClick={() => onEdit && onEdit(item)}
                                                        className="px-3 py-1.5 bg-gray-50 hover:bg-primary text-gray-600 hover:text-white rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 inline-flex items-center gap-1"
                                                        title="일정 수정"
                                                    >
                                                        <Settings size={14} />
                                                        수정
                                                    </button>
                                                    <button
                                                        onClick={() => onDelete && onDelete(item.id)}
                                                        className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-95 inline-flex items-center"
                                                        title="일정 삭제"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminCalendarManager;

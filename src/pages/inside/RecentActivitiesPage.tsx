import React, { useState, useEffect } from 'react';
import { GraduationCap, ArrowRight, Inbox } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { AppHeader } from '../../components/AppHeader';
import { StorageService } from '../../services/storage';
import { ValidationUtils } from '../../utils/validation';

interface ActivityItem {
  id: string;
  routeId: string;
  title: string;
  duration: string;
  type: string;
  score?: string;
  status: 'completed' | 'in_progress';
}

interface ActivitySection {
  date: string;
  data: ActivityItem[];
}

const DEFAULT_ACTIVITIES: ActivitySection[] = [
  {
    date: 'Today',
    data: [
      { id: '1', routeId: '1', title: 'Mathematics Mastery Quiz', duration: '15 mins', type: 'Mathematics', score: '5/5', status: 'completed' },
      { id: '2', routeId: '2', title: 'Physics Mechanics: Chapter 2', duration: '35 mins', type: 'Physics', score: '100%', status: 'completed' },
    ],
  },
  {
    date: 'Yesterday',
    data: [
      { id: '3', routeId: '3', title: 'Chemistry Stoichiometry Drill', duration: '20 mins', type: 'Chemistry', score: '4/5', status: 'completed' },
      { id: '4', routeId: '4', title: 'Cell Biology & Mitosis Test', duration: '25 mins', type: 'Biology', score: '5/5', status: 'completed' },
    ],
  },
  {
    date: '3 Days Ago',
    data: [
      { id: '5', routeId: '1', title: 'Calculus Derivatives & Integrals', duration: '30 mins', type: 'Mathematics', score: '4/5', status: 'completed' },
      { id: '6', routeId: '3', title: 'Organic Chemistry & Bonding', duration: '25 mins', type: 'Chemistry', score: '3/5', status: 'completed' },
    ],
  },
];

const FILTERS = [
  { id: 'all', label: 'All Courses' },
  { id: 'Mathematics', label: 'Math' },
  { id: 'Physics', label: 'Physics' },
  { id: 'Chemistry', label: 'Chemistry' },
  { id: 'Biology', label: 'Biology' },
];

export default function RecentActivitiesPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [sections, setSections] = useState<ActivitySection[]>(DEFAULT_ACTIVITIES);
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    StorageService.getActivities().then((stored) => {
      if (stored && stored.length > 0) {
        const storedItems: ActivityItem[] = stored.map((s) => ({
          id: s.id,
          routeId: s.routeId,
          title: s.title,
          duration: s.duration,
          type: s.subject,
          score: s.score,
          status: 'completed',
        }));
        setSections([
          { date: 'Recently Completed', data: storedItems },
          ...DEFAULT_ACTIVITIES,
        ]);
      }
    });
  }, []);

  const getSubjectColor = (type: string) => {
    switch (type) {
      case 'Mathematics':
        return '#4361ee';
      case 'Physics':
        return '#06d6a0';
      case 'Chemistry':
        return '#f72585';
      case 'Biology':
        return '#ffb703';
      default:
        return colors.primary;
    }
  };

  const filteredSections = sections
    .map((section) => ({
      ...section,
      data: section.data.filter(
        (item) => selectedFilter === 'all' || item.type === selectedFilter
      ),
    }))
    .filter((section) => section.data.length > 0);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title="Study History"
        subtitle="Review completed quizzes and reading sessions"
      />

      <div className="max-w-[760px] w-full mx-auto flex-1">
        {/* Filters */}
        <div className="py-3">
          <div className="flex gap-2 overflow-x-auto px-5 scrollbar-hide">
            {FILTERS.map((filter) => {
              const isSelected = filter.id === selectedFilter;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedFilter(filter.id)}
                  className="px-4 py-2 rounded-[20px] border text-[13px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? colors.primary : colors.cardBackground,
                    borderColor: isSelected ? colors.primary : colors.border,
                    color: isSelected ? '#ffffff' : colors.text,
                  }}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Sections */}
        <div className="px-5 pb-10">
          {filteredSections.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div
                className="w-[68px] h-[68px] rounded-[20px] flex items-center justify-center mb-4"
                style={{ backgroundColor: colors.surface, color: colors.secondaryText }}
              >
                <Inbox size={36} />
              </div>
              <div className="text-[17px] font-bold mb-1" style={{ color: colors.text }}>
                No Activities Found
              </div>
              <div
                className="text-[13px] text-center max-w-[260px]"
                style={{ color: colors.secondaryText }}
              >
                There are no recorded sessions for this filter category yet.
              </div>
            </div>
          ) : (
            filteredSections.map((section) => (
              <div key={section.date}>
                <div className="py-2 mt-3 mb-1">
                  <span
                    className="text-[12px] font-bold uppercase tracking-[0.6px]"
                    style={{ color: colors.secondaryText }}
                  >
                    {ValidationUtils.formatDateHeader(section.date)}
                  </span>
                </div>
                {section.data.map((item) => {
                  const subjectColor = getSubjectColor(item.type);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`/inside/activity/${item.routeId}`)}
                      className="w-full text-left flex items-center p-4 rounded-[16px] border mb-2.5 cursor-pointer transition-opacity hover:opacity-85"
                      style={{
                        backgroundColor: colors.cardBackground,
                        borderColor: colors.border,
                        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.03)',
                      }}
                    >
                      <div
                        className="w-11 h-11 rounded-[12px] flex items-center justify-center mr-3.5 shrink-0"
                        style={{ backgroundColor: subjectColor + '18', color: subjectColor }}
                      >
                        <GraduationCap size={20} />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <div
                          className="text-[15px] font-bold truncate mb-1"
                          style={{ color: colors.text }}
                        >
                          {item.title}
                        </div>
                        <div className="flex items-center text-[12px]">
                          <span className="font-semibold" style={{ color: subjectColor }}>
                            {item.type}
                          </span>
                          <span className="mx-1.5" style={{ color: colors.secondaryText }}>
                            •
                          </span>
                          <span style={{ color: colors.secondaryText }}>{item.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {item.score && (
                          <span
                            className="px-2 py-1 rounded-[8px] text-[12px] font-bold"
                            style={{ backgroundColor: colors.surface, color: colors.text }}
                          >
                            {item.score}
                          </span>
                        )}
                        <ArrowRight size={16} color={colors.secondaryText} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

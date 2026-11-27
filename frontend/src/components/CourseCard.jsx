import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, ArrowRight } from 'lucide-react';
import { LevelBadge } from './Badge';

const CourseCard = ({ course, isEnrolled = false }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-subtle hover:border-slate-300 hover:shadow-card transition-all flex flex-col overflow-hidden">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 border-b border-slate-100">
        <img
          src={course.thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'}
          alt={course.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {course.category && (
            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-slate-900/90 text-white shadow-xs">
              {course.category.name}
            </span>
          )}
          <LevelBadge level={course.level} />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Instructor */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-5 h-5 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center text-[10px] font-semibold text-slate-700">
              {course.teacher?.avatar ? (
                <img src={course.teacher.avatar} alt={course.teacher.name} className="w-full h-full object-cover" />
              ) : (
                course.teacher?.name?.charAt(0) || 'T'
              )}
            </div>
            <span className="text-[11px] font-medium text-slate-500 truncate">
              {course.teacher?.name}
            </span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-slate-900 text-[14px] leading-snug line-clamp-2 mb-1.5 hover:text-blue-600 transition-colors">
            <Link to={`/courses/${course._id}`}>{course.title}</Link>
          </h3>

          {/* Description */}
          <p className="text-[12px] text-slate-500 line-clamp-2 leading-relaxed mb-3">
            {course.shortDescription || course.description}
          </p>
        </div>

        {/* Footer Meta & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-slate-400" />
              {course.materials?.length || 0} bài
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3 text-slate-400" />
              {course.enrolledCount || 0} học viên
            </span>
          </div>

          <Link
            to={isEnrolled ? `/classroom/${course._id}` : `/courses/${course._id}`}
            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md transition-colors ${
              isEnrolled
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'bg-slate-100 text-slate-800 hover:bg-slate-900 hover:text-white'
            }`}
          >
            {isEnrolled ? 'Vào học' : 'Chi tiết'}
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;

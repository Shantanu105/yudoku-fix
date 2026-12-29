"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import CourseCard, { SerializedCourse } from "@/components/CourseCard";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { SavedLibrary, SavedLibraryEmpty, SavedLibraryLoading } from "@/components/SavedLibrary";
import { CoursesIcon } from "@/components/NavigationIcons";

import { dashboardQuery } from "@/lib/course-cache";

export default function MyCoursesPage() {
  const {
    data: courses = [],
    isLoading,
    error,
  } = useQuery({
    ...dashboardQuery,
    select: (dashboard) => dashboard.courses,
  });

  useEffect(() => {
    if (error) toast.error("Failed to load courses");
  }, [error]);

  const sortedCourses = useMemo(() => {
    return [...courses].sort((a, b) => {
      // Primary sort: Completion status (Incomplete first)
      const aCompleted = a.completionPercentage === 100;
      const bCompleted = b.completionPercentage === 100;

      if (aCompleted && !bCompleted) return 1;
      if (!aCompleted && bCompleted) return -1;

      // Secondary sort: Recently updated
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [courses]);

  if (error) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="p-8 md:p-12">
          <div className="w-full">
            <div className="rounded-lg border border-border bg-card p-8 text-center">
              <h2 className="mb-2 text-xl font-medium text-foreground">
                Error loading courses
              </h2>
              <p className="mb-4 text-muted-foreground">
                Please try refreshing the page
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return <SavedLibraryLoading title="My Courses" description="Your courses, all in one place." />;
  }

  return (
    <SavedLibrary
      title="My Courses"
      description="Your courses, all in one place."
      action={sortedCourses.length > 0 ? (
        <Button asChild variant="outline" className="border-border text-foreground hover:bg-accent hover:text-foreground">
          <Link href="/home/courses/create">
            <PlusCircle className="mr-2 h-5 w-5" />
            Add Course
          </Link>
        </Button>
      ) : undefined}
    >
          {sortedCourses.length === 0 ? (
            <SavedLibraryEmpty
              icon={CoursesIcon}
              title="Your courses will appear here"
              description="Turn a YouTube playlist or a chaptered video into your first course."
              href="/home/courses/create"
              action="Add your first course"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sortedCourses.map((course: SerializedCourse) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
    </SavedLibrary>
  );
}

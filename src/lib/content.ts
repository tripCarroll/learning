import { getCollection, render } from "astro:content";
import type { CollectionEntry } from "astro:content";

const REQUIRED_HEADINGS = ["Concept", "Example", "Exercise"] as const;

export type CourseEntry = CollectionEntry<"courses">;
export type LessonEntry = CollectionEntry<"lessons">;
export type ResourceEntry = CollectionEntry<"resources">;

export interface CourseBundle {
  course: CourseEntry;
  lessons: LessonEntry[];
  resource: ResourceEntry | null;
}

function hasH2(body: string, title: string): boolean {
  return new RegExp(`^## ${title}\\s*$`, "m").test(body);
}

function assertLessonBody(lesson: LessonEntry): void {
  const body = lesson.body ?? "";
  for (const title of REQUIRED_HEADINGS) {
    if (!hasH2(body, title)) {
      throw new Error(`Lesson "${lesson.id}" is missing a "## ${title}" section.`);
    }
  }
}

export async function getLibrary(): Promise<CourseBundle[]> {
  const [courses, lessons, resources] = await Promise.all([
    getCollection("courses"),
    getCollection("lessons"),
    getCollection("resources"),
  ]);

  const courseIds = new Set(courses.map((course) => course.id));
  const orders = new Set<number>();
  for (const course of courses) {
    if (orders.has(course.data.order)) {
      throw new Error(`Duplicate course order ${course.data.order}.`);
    }
    orders.add(course.data.order);
  }

  for (const lesson of lessons) {
    if (!courseIds.has(lesson.data.course)) {
      throw new Error(
        `Lesson "${lesson.id}" points at unknown course "${lesson.data.course}".`,
      );
    }
    assertLessonBody(lesson);
  }

  for (const resource of resources) {
    if (!courseIds.has(resource.data.course)) {
      throw new Error(
        `Resources "${resource.id}" point at unknown course "${resource.data.course}".`,
      );
    }
  }

  return courses
    .slice()
    .sort((a, b) => a.data.order - b.data.order)
    .map((course) => {
      const courseLessons = lessons
        .filter((lesson) => lesson.data.course === course.id)
        .sort((a, b) => a.data.order - b.data.order);
      const seen = new Set<number>();
      for (const lesson of courseLessons) {
        if (seen.has(lesson.data.order)) {
          throw new Error(
            `Duplicate lesson order ${lesson.data.order} in course "${course.id}".`,
          );
        }
        seen.add(lesson.data.order);
      }
      const resource = resources.find((entry) => entry.data.course === course.id) ?? null;
      return { course, lessons: courseLessons, resource };
    });
}

export async function renderEntry(entry: CourseEntry | LessonEntry | ResourceEntry) {
  return render(entry);
}

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function lessonKey(courseId: string, lessonId: string): string {
  return `${courseId}/${lessonId}`;
}

export function hostOf(url: string): string {
  return new URL(url).host.replace(/^www\./, "");
}

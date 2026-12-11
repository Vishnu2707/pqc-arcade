import m1 from './m1';
import everyday from './everyday';
import m2 from './m2';
import m3 from './m3';
import m4 from './m4';
import m5 from './m5';
import m6 from './m6';
import m7 from './m7';
import m8 from './m8';
import m9 from './m9';
import m10 from './m10';
import m11 from './m11';
import m12 from './m12';
import m13 from './m13';
import type { Lesson, Module } from './types';

export const MODULES: Module[] = [m1, everyday, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13];

export interface LessonRef {
  lesson: Lesson;
  module: Module;
  moduleIndex: number;
  index: number; // index within module
  globalIndex: number;
}

export const ALL_LESSONS: LessonRef[] = MODULES.flatMap((module, moduleIndex) =>
  module.lessons.map((lesson, index) => ({ lesson, module, moduleIndex, index, globalIndex: 0 })),
).map((ref, i) => ({ ...ref, globalIndex: i }));

export const LESSON_BY_ID = new Map(ALL_LESSONS.map((r) => [r.lesson.id, r]));
export const TOTAL_LESSONS = ALL_LESSONS.length;
export const TOTAL_STEPS = ALL_LESSONS.reduce((n, r) => n + r.lesson.steps.length, 0);

export function lessonPath(id: string, step = 0) {
  return `/learn/${id}/${step + 1}`;
}

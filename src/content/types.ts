export type Level = 'beginner' | 'intermediate' | 'advanced';
export type StepTag = 'setup' | 'concept' | 'try' | 'insight' | 'warning' | 'recap';

export type SceneType =
  | 'messaging'
  | 'caesar'
  | 'frequency'
  | 'keyspace'
  | 'hash'
  | 'paint'
  | 'period'
  | 'qubit'
  | 'lattice'
  | 'lwe'
  | 'structure'
  | 'kem'
  | 'sizes'
  | 'tree'
  | 'tls'
  | 'timeline'
  | 'mosca'
  | 'rejection'
  | 'inventory'
  | 'timing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SceneProps = Record<string, any>;

export interface Stat {
  label: string;
  value: string;
  tone?: 'good' | 'bad' | 'warn';
}

export interface NoteCard {
  title: string;
  lines: { text: string; tone?: 'good' | 'bad' | 'warn' }[];
}

export interface Step {
  /** short label for the step rail */
  label: string;
  tag: StepTag;
  title: string;
  /** paragraphs; **bold** and `code` supported */
  body: string[];
  /** scene props for this step (merged over the lesson's defaults) */
  s?: SceneProps;
  /** override the lesson scene for this step */
  scene?: SceneType;
  stats?: Stat[];
  note?: NoteCard;
}

export interface QuizQ {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Lesson {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  level: Level;
  scene: SceneType;
  learn: string[];
  steps: Step[];
  quiz: QuizQ[];
  /** teaser for the next lesson on the last step */
  next?: string;
}

export interface Module {
  id: string;
  title: string;
  color: 'mint' | 'lilac' | 'peach' | 'sky' | 'lemon' | 'rose';
  blurb: string;
  lessons: Lesson[];
}

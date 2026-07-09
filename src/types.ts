export interface TestResult {
  name: string;
  passed: boolean;
  actual: string;
  expected: string;
}

export interface ExecuteResult {
  success: boolean;
  stdout: string;
  stderr: string;
  testResults: TestResult[];
}

export interface Lesson {
  id: string;
  title: string;
  fileName: string;
  level: string;
  body: string;
  starterCode: string;
  tests: string[];
}

export interface Course {
  id: string;
  title: string;
  language: string;
  level: "beginner" | "intermediate" | "advanced";
  description: string;
  lessons: Lesson[];
}

export interface DocArticle {
  id: string;
  group: string;
  title: string;
  snippet: string;
  body: string;
}

export interface NewsItem {
  id: string;
  tag: string;
  src: string;
  title: string;
  time: string;
  summary: string;
  url: string;
}

export interface TrendingRepo {
  owner: string;
  repo: string;
  lang: string;
  stars: string;
  pushed: string;
  desc: string;
  url: string;
}

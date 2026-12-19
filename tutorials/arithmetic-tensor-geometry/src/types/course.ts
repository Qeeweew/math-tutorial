import type { ReactNode } from 'react';

export type ChapterId =
  | 'home'
  | 'ch0'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch5'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'ch9'
  | 'ch10'
  | 'glossary';

export type ContentChapterId = Exclude<ChapterId, 'home' | 'glossary'>;

export type CoursePart =
  | 'prereq-algebra'     // 第一编 · 代数与几何前置基石 (Ch 1-3)
  | 'core-euclidean'     // 第二编 · 欧氏张量几何与复杂度应用 (Ch 4-5)
  | 'core-arithmetic'    // 第三编 · 数论前置、算术张量几何与阿代尔桥 (Ch 6-7)
  | 'apps-number-theory'; // 第四编 · 数论三大独立分支应用与证据总览 (Ch 8-10)

export interface ChapterMeta {
  id: ContentChapterId;
  number: number;
  title: string;
  subtitle: string;
  part: CoursePart;
  partLabel: string;
  kind: 'prerequisite' | 'core-theory' | 'application';
  readTimeMinutes: number;
  prerequisites: string[];
  coreQuestion: string;
  keyTakeaway: string;
  labIds: string[];
  exerciseIds: string[];
}

export type RigorBadge =
  | 'classical'      // 经典已确立数学
  | 'preprint-lean'  // openai/math 预印本（含 Lean Comparator 顶层形式化）
  | 'preprint-raw';  // openai/math 预印本（原始研究手稿 / 部分未形式化）

export interface ProofNode {
  id: string;
  title: string;
  formula?: string;
  summary: string;
  detail?: ReactNode;
  accent?: 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export interface GuidedProofStep {
  label: string;
  claim: ReactNode;
  formula?: string;
  reason: ReactNode;
}

export interface GlossaryEntry {
  term: string;
  english: string;
  symbol?: string;
  chapterId: ContentChapterId;
  category: 'multilinear' | 'convex-metric' | 'complexity' | 'number-theory' | 'tensor-geometry';
  intuition: string;
  formalDefinition: string;
  formula?: string;
}

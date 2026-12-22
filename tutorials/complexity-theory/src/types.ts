export type DirectiveKind =
  | 'definition'
  | 'theorem'
  | 'lemma'
  | 'corollary'
  | 'proposition'
  | 'example'
  | 'ai-bridge'
  | 'warning'
  | 'insight'
  | 'exercise'
  | 'proof'
  | 'hint'
  | 'solution'
  | 'details';

export interface ModuleMeta {
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  phase: '地基与验证' | '架构与瓶颈' | '随机与监督' | '平均与边界';
  proofPrimitive: string;
  aiFocus: string[];
  vizIds: string[];
  dependsOn: string[];
  dagPos: { x: number; y: number };
}

export interface GuideMeta {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
}

export interface TocItem {
  id: string;
  level: 2 | 3;
  text: string;
}

export type DocNode =
  | { type: 'prose'; content: string }
  | { type: 'viz'; id: string; caption?: string }
  | {
      type: 'directive';
      kind: DirectiveKind;
      title: string;
      collapsible: boolean;
      defaultOpen: boolean;
      children: DocNode[];
    };

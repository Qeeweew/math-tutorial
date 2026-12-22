import React from 'react';
import { VizCard } from './ui';

type VizComponent = React.FC<{ caption?: string }>;

const vizModules = import.meta.glob('./m*.tsx', { eager: true }) as Record<
  string,
  Record<string, unknown>
>;

// Collect exported `VISUALIZERS: Record<string, VizComponent>` from each mXX.tsx
const REGISTRY: Record<string, VizComponent> = {};
for (const mod of Object.values(vizModules)) {
  const map = mod.VISUALIZERS as Record<string, VizComponent> | undefined;
  if (map && typeof map === 'object') {
    for (const [id, Comp] of Object.entries(map)) {
      if (typeof Comp === 'function') {
        REGISTRY[id] = Comp;
      }
    }
  }
}

export function getRegisteredVizIds(): string[] {
  return Object.keys(REGISTRY);
}

export function renderVisualizer(id: string, caption?: string): React.ReactNode {
  const Comp = REGISTRY[id];
  if (!Comp) {
    return (
      <VizCard
        eyebrow="交互实验"
        title={`可视化模块：${id}`}
        description={caption || '正在加载交互组件…'}
      >
        <div
          className="rounded-lg border border-dashed py-8 text-center text-[0.86rem]"
          style={{
            borderColor: 'var(--border-strong)',
            color: 'var(--text-tertiary)',
          }}
        >
          可视化组件 <code>{id}</code> 尚未注册。
        </div>
      </VizCard>
    );
  }
  return <Comp caption={caption} />;
}

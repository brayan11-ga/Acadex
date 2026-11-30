import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { featureModules } from './featureModules';
import type { FeatureId } from './featureModules';

type Props = {
  idPrefix: string;
  activeId: FeatureId;
  onSelect: (id: FeatureId) => void;
};

export const FeatureTabs = ({ idPrefix, activeId, onSelect }: Props) => {
  const tabs = useRef<Partial<Record<FeatureId, HTMLButtonElement>>>({});

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = featureModules.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': next = index === last ? 0 : index + 1; break;
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }

    event.preventDefault();
    const { id } = featureModules[next];
    onSelect(id);
    tabs.current[id]?.focus();
  };

  return (
    <div className="solution-station__tabs" role="tablist" aria-label="Herramientas de Acadex">
      {featureModules.map(({ id, title, icon }, index) => (
        <button
          key={id}
          ref={(element) => {
            if (element) tabs.current[id] = element;
            else delete tabs.current[id];
          }}
          id={`${idPrefix}-tab-${id}`}
          type="button"
          role="tab"
          aria-controls={`${idPrefix}-panel-${id}`}
          aria-selected={id === activeId}
          tabIndex={id === activeId ? 0 : -1}
          onClick={() => onSelect(id)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d={icon} stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>{title}</span>
        </button>
      ))}
    </div>
  );
};

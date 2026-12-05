import { useId } from 'react';
import { FeatureTabs } from './FeatureTabs';
import { GroupsDemo } from './GroupsDemo';
import { ProgressDemo } from './ProgressDemo';
import { TasksDemo } from './TasksDemo';
import { TimeDemo } from './TimeDemo';
import { featureModules } from './featureModules';
import type { FeatureId } from './featureModules';

const views = { tasks: TasksDemo, groups: GroupsDemo, time: TimeDemo, progress: ProgressDemo } satisfies Record<FeatureId, () => React.JSX.Element>;

type Props = {
  activeId: FeatureId;
  onSelect: (id: FeatureId) => void;
};

export const FeatureStation = ({ activeId, onSelect }: Props) => {
  const idPrefix = useId();

  return (
    <div className="landing-solution__station">
      <svg className="solution-station__frame" viewBox="0 0 1200 160" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path className="solution-station__base" d="M12 40L148 5H1052L1188 40V82L1048 145H152L12 82Z" />
        <path className="solution-station__floor" d="M12 40L148 5H1052L1188 40L1048 113H152Z" />
        <path className="solution-station__outline" d="M12 40L152 113H1048L1188 40M12 76L152 138H1048L1188 76" />
        <path className="solution-station__signal" d="M35 55L109 94H456L493 110H712L740 94H1092L1165 55M494 135h213" />
      </svg>
      <div className="solution-station__case" data-solution-station>
        <div className="solution-station__bar">
          <span className="solution-station__brand">ACADEX <span>Estación de control</span></span>
          <span className="solution-station__sample">Datos de ejemplo</span>
        </div>
        <FeatureTabs idPrefix={idPrefix} activeId={activeId} onSelect={onSelect} />
        {featureModules.map(({ id, title, description }) => {
          const Demo = views[id];
          const active = id === activeId;
          return (
            <div
              key={id}
              id={`${idPrefix}-panel-${id}`}
              role="tabpanel"
              aria-labelledby={`${idPrefix}-tab-${id}`}
              tabIndex={0}
              hidden={!active}
            >
              {active && (
                <div className="solution-station__panel" data-solution-view={id}>
                  <div className="solution-station__copy">
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                  <Demo />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

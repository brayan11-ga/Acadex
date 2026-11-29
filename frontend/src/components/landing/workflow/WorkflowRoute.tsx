import { WorkflowCheckpoint } from './WorkflowCheckpoint';
import { workflowSteps } from './workflowSteps';
import { useWorkflowMotion } from './useWorkflowMotion';

const wideRoute = [
  'M500 0V16L465 31H348L290 55V125',
  'M290 125V228L338 249H607L670 273V375',
  'M670 375V475L620 498H416L360 523V625',
  'M360 625V728L415 750H662L720 775V875',
  'M720 875V951L656 978H551L500 998V1000',
];

const compactRoute = ['M50 0V125', 'M50 125V375', 'M50 375V625', 'M50 625V875', 'M50 875V1000'];

export const WorkflowRoute = () => {
  const routeRef = useWorkflowMotion();

  return (
    <div className="workflow-route" ref={routeRef}>
      <svg className="workflow-route__map" viewBox="0 0 1000 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <g className="workflow-route__terrain">
          <path d="M0 185h82v-32h55v-34h50v-26h54v28h48v32h60v29h67v33h-84v38H0zM1000 644h-74v-23h-50v-25h-39v-28h-53v-22h-48v26h-42v27h-47v40h-47v37h400z" />
          <path d="M0 755h70v-30h62v-21h53v-31h50v26h58v31h53v26h42v34h-71v36H0zM1000 320h-74v-27h-58v-19h-57v-23h-46v24h-48v20h-53v32h-45v36h381z" />
        </g>
        <g className="workflow-route__pixels">
          <path d="M96 122h5v5h-5zM180 196h4v4h-4zM857 108h6v6h-6zM904 141h4v4h-4zM165 468h6v6h-6zM151 485h4v4h-4zM863 512h5v5h-5zM819 539h4v4h-4zM206 839h6v6h-6zM811 901h5v5h-5z" />
        </g>
        {[wideRoute, compactRoute].map((segments, layout) => (
          <g className={layout === 0 ? 'workflow-route__wide' : 'workflow-route__compact'} key={segments[0]}>
            {segments.map((path, index) => (
              <g key={path}>
                <path className="workflow-route__track" d={path} vectorEffect="non-scaling-stroke" />
                <path className="workflow-route__signal" data-workflow-segment={index} d={path} pathLength="1" vectorEffect="non-scaling-stroke" />
              </g>
            ))}
          </g>
        ))}
      </svg>

      <ol className="workflow-route__stops" aria-label="Etapas del recorrido">
        {workflowSteps.map((step, index) => <WorkflowCheckpoint key={step.id} step={step} index={index} />)}
      </ol>
    </div>
  );
};

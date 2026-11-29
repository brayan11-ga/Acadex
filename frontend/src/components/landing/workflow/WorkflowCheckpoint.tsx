import type { CSSProperties, ReactNode } from 'react';
import type { WorkflowCheckpointData, WorkflowStage } from './workflowSteps';

const artifacts: Record<WorkflowStage, ReactNode> = {
  create: (
    <>
      <path className="workflow-art__shade" d="M40 7h35l12 12v40H40z" />
      <path className="workflow-art__face" d="M34 3h36l12 12v40H34z" />
      <path className="workflow-art__line" d="M69 3v13h13M44 25h27M44 36h20M44 46h25" />
      <path className="workflow-art__accent" d="M77 35h25v25H77z" />
      <path className="workflow-art__accent-ink" d="M89.5 41v13M83 47.5h13" />
    </>
  ),
  organize: (
    <>
      <path className="workflow-art__shade" d="M29 14h66v47H29z" />
      <path className="workflow-art__face" d="M25 12h62v43H25z" />
      <path className="workflow-art__accent" d="M25 12h62v12H25z" />
      <path className="workflow-art__line" d="M37 7v13M73 7v13M36 32h7M52 32h7M68 32h7M36 43h7M68 43h7" />
      <path className="workflow-art__accent" d="M50 39h11v11H50z" />
      <path className="workflow-art__shade" d="M87 17v29h22V21h-8l-4-4z" />
      <path className="workflow-art__line" d="M94 28h8M94 35h8" />
    </>
  ),
  collaborate: (
    <>
      <path className="workflow-art__line" d="M64 33v8L39 52m25-11 26 11M39 63h51" />
      <path className="workflow-art__shade" d="M65 10l21 11v17L65 50 44 38V21zM35 42l16 9v16l-16 9-16-9V51zM96 42l16 9v16l-16 9-16-9V51z" />
      <path className="workflow-art__face" d="M62 5l20 11v16L62 43 42 32V16zM32 39l16 9v15l-16 9-16-9V48zM93 39l16 9v15l-16 9-16-9V48z" />
      <path className="workflow-art__accent" d="M58 19h8v8h-8zM28 51h8v8h-8zM89 51h8v8h-8z" />
    </>
  ),
  advance: (
    <>
      <path className="workflow-art__shade" d="M24 49l12-5 12 5v15l-12 6-12-6zM51 36l12-5 12 5v20l-12 6-12-6zM78 24l12-5 12 5v23l-12 6-12-6z" />
      <path className="workflow-art__accent" d="M24 49l12-5 12 5-12 6zM51 36l12-5 12 5-12 6zM78 24l12-5 12 5-12 6z" />
      <path className="workflow-art__line" d="M36 55v15M63 42v20M90 30v23M90 23V4h20l-6 6 6 6H90" />
    </>
  ),
};

export const WorkflowCheckpoint = ({ step, index }: { step: WorkflowCheckpointData; index: number }) => (
  <li
    className="workflow-checkpoint"
    data-workflow-checkpoint={step.id}
    style={{ '--checkpoint-wide-x': `${step.x}%` } as CSSProperties}
  >
    <span className="workflow-checkpoint__beacon" aria-hidden="true" />
    <div className="workflow-checkpoint__detail">
      <span className="workflow-checkpoint__index" aria-hidden="true">0{index + 1}</span>
      <h3>{step.title}</h3>
      <p>{step.description}</p>
      <p className="workflow-checkpoint__example">{step.example}</p>
    </div>
    <svg className="workflow-checkpoint__art" viewBox="0 0 128 104" fill="none" aria-hidden="true">
      <path className="workflow-art__shadow" d="M6 82l57-23 59 23-59 23z" />
      <path className="workflow-art__base" d="M6 73l57-23 59 23v9l-59 23L6 82z" />
      <path className="workflow-art__platform" d="M6 73l57-23 59 23-59 23z" />
      <path className="workflow-art__rail" d="M17 74l46 18 48-18M30 83l33 13v7M91 85l17-7" />
      {artifacts[step.id]}
    </svg>
  </li>
);

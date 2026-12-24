export type OpticalFacetId = 'workspace' | 'diffs' | 'terminal' | 'browser';

export interface OpticalFacetSpec {
  id: OpticalFacetId;
  label: string;
  spec: string;
  euler: [number, number, number];
}

export const OPTICAL_FACETS: OpticalFacetSpec[] = [
  {
    id: 'workspace',
    label: 'Workspace',
    spec: 'Tauri 2 shell · Loopback WS v1.0',
    euler: [-0.34, 0.58, 0.14],
  },
  {
    id: 'diffs',
    label: 'Diffs & Edits',
    spec: 'Shadow-Git checkpoints · base_sha guard',
    euler: [0.22, -0.78, -0.1],
  },
  {
    id: 'terminal',
    label: 'ConPTY Shell',
    spec: '@xterm/xterm · Supervised test runner',
    euler: [-0.52, -0.35, 0.24],
  },
  {
    id: 'browser',
    label: 'Edge WebView2',
    spec: 'Isolated virtual pointer · Ask KRYTH',
    euler: [0.38, 0.92, -0.16],
  },
];

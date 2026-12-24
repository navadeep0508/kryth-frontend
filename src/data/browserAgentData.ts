export type BrowserScenarioId =
  | 'web-research'
  | 'form-filling'
  | 'website-navigation'
  | 'developer-docs'
  | 'multi-step';

export interface TimelinePhase {
  id: string;
  label: string;
  detail: string;
}

export interface CursorTarget {
  x: number;
  y: number;
  clicking?: boolean;
}

export interface BrowserScenario {
  id: BrowserScenarioId;
  label: string;
  defaultPrompt: string;
  tabTitle: string;
  startUrl: string;
  resultUrl: string;
  detailUrl: string;
  searchPlaceholder: string;
  typedQuery: string;
  actionButtonLabel: string;
  summaryTitle: string;
  summaryPoints: string[];
  cursorPath: {
    input: CursorTarget;
    button: CursorTarget;
    result: CursorTarget;
  };
}

export const TIMELINE_PHASES: TimelinePhase[] = [
  { id: 'understand', label: 'Understand instruction', detail: 'Parsing task intent and target domain' },
  { id: 'plan', label: 'Plan browser steps', detail: 'Sequencing navigation, input, and extraction' },
  { id: 'inspect', label: 'Read DOM accessibility tree', detail: 'Mapping interactive controls and inputs' },
  { id: 'identify', label: 'Locate target control', detail: 'Targeting input field and submit button' },
  { id: 'click', label: 'Virtual pointer click', detail: 'Focusing input with isolated cursor' },
  { id: 'type', label: 'Enter query text', detail: 'Typing query without hijacking user input' },
  { id: 'navigate', label: 'Follow result link', detail: 'Loading target page inside WebView2 tab' },
  { id: 'verify', label: 'Verify DOM state', detail: 'Confirming HTTP 200 and expected content' },
  { id: 'complete', label: 'Task completed', detail: 'Returned extracted answer to conversation' },
];

export const BROWSER_SCENARIOS: BrowserScenario[] = [
  {
    id: 'web-research',
    label: 'Web research',
    defaultPrompt: 'Open the research portal, search for AI agents, open the primary guide, and summarize it.',
    tabTitle: 'KRYTH Index — Research Portal',
    startUrl: 'https://demo.kryth.local/research',
    resultUrl: 'https://demo.kryth.local/research?q=AI+agents',
    detailUrl: 'https://demo.kryth.local/research/autonomous-agents-2026',
    searchPlaceholder: 'Search research index…',
    typedQuery: 'AI agents',
    actionButtonLabel: 'Search',
    summaryTitle: 'Autonomous AI agents architecture',
    summaryPoints: [
      'Combines explicit planning checklists, tool-use validation, and post-action verification.',
      'Approval gates keep shell commands and out-of-workspace mutations under human review.',
      'Inspects live WebView2 DOM state rather than guessing from stale snippets.',
    ],
    cursorPath: {
      input: { x: 42, y: 24 },
      button: { x: 78, y: 24 },
      result: { x: 40, y: 54 },
    },
  },
  {
    id: 'form-filling',
    label: 'Form filling',
    defaultPrompt: 'Open the onboarding form, enter the project identifier, and check the confirmation view.',
    tabTitle: 'Workspace Setup — Sample Form',
    startUrl: 'https://demo.kryth.local/onboarding',
    resultUrl: 'https://demo.kryth.local/onboarding?step=review',
    detailUrl: 'https://demo.kryth.local/onboarding/confirmed',
    searchPlaceholder: 'Project name…',
    typedQuery: 'kryth-auth-service',
    actionButtonLabel: 'Continue',
    summaryTitle: 'Onboarding form submitted',
    summaryPoints: [
      'Entered project identifier kryth-auth-service with TypeScript selected.',
      'Validated required fields and submitted without client-side errors.',
      'Confirmed provisioning view rendered with the new workspace ID.',
    ],
    cursorPath: {
      input: { x: 44, y: 27 },
      button: { x: 76, y: 27 },
      result: { x: 44, y: 56 },
    },
  },
  {
    id: 'website-navigation',
    label: 'Site navigation',
    defaultPrompt: 'Open the release portal, filter for desktop architecture notes, and extract the subsystems.',
    tabTitle: 'Release Portal — Sample Site',
    startUrl: 'https://demo.kryth.local/releases',
    resultUrl: 'https://demo.kryth.local/releases?filter=desktop',
    detailUrl: 'https://demo.kryth.local/releases/desktop-architecture',
    searchPlaceholder: 'Filter release notes…',
    typedQuery: 'desktop workbench',
    actionButtonLabel: 'Filter',
    summaryTitle: 'Desktop workbench architecture notes',
    summaryPoints: [
      'Filtered the release index to desktop runtime entries.',
      'Navigated directly to the v0.1.0 desktop architecture specification.',
      'Extracted active subsystems: Tauri 2 shell, ConPTY terminal, WebView2, and Shadow-Git.',
    ],
    cursorPath: {
      input: { x: 40, y: 24 },
      button: { x: 78, y: 24 },
      result: { x: 42, y: 55 },
    },
  },
  {
    id: 'developer-docs',
    label: 'Developer docs',
    defaultPrompt: 'Look up verifySessionToken in the local API docs and capture its error contract.',
    tabTitle: 'KRYTH DevDocs — API Reference',
    startUrl: 'https://demo.kryth.local/docs',
    resultUrl: 'https://demo.kryth.local/docs?q=verifySessionToken',
    detailUrl: 'https://demo.kryth.local/docs/api/verify-session-token',
    searchPlaceholder: 'Search API reference…',
    typedQuery: 'verifySessionToken',
    actionButtonLabel: 'Lookup',
    summaryTitle: 'verifySessionToken(token) contract',
    summaryPoints: [
      'Accepts a signed session token from HTTP-only cookies or Bearer headers.',
      'Returns the user payload when valid, or null on expiration or signature mismatch.',
      'Requires HTTP 401 { error: "Invalid or expired session" } when null is returned.',
    ],
    cursorPath: {
      input: { x: 42, y: 24 },
      button: { x: 78, y: 24 },
      result: { x: 42, y: 55 },
    },
  },
  {
    id: 'multi-step',
    label: 'Multi-step checks',
    defaultPrompt: 'Query staging diagnostics for auth-check, inspect the trace, and compile a report.',
    tabTitle: 'Diagnostics Console — Sample',
    startUrl: 'https://demo.kryth.local/diagnostics',
    resultUrl: 'https://demo.kryth.local/diagnostics?q=auth-check',
    detailUrl: 'https://demo.kryth.local/diagnostics/auth-check-report',
    searchPlaceholder: 'Query check suite…',
    typedQuery: 'auth-check',
    actionButtonLabel: 'Inspect',
    summaryTitle: 'Staging auth-check verification',
    summaryPoints: [
      'Queried diagnostic suite for auth-check across local staging endpoints.',
      'Opened trace confirming HTTP 401 guard on unauthenticated requests.',
      'Verified token issuance check passed in 184 ms with zero console errors.',
    ],
    cursorPath: {
      input: { x: 42, y: 24 },
      button: { x: 78, y: 24 },
      result: { x: 40, y: 54 },
    },
  },
];

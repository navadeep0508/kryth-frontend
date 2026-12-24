export interface DiffLine {
  type: 'context' | 'remove' | 'add';
  oldLine?: number;
  newLine?: number;
  content: string;
}

export interface ChangedFile {
  path: string;
  name: string;
  language: string;
  additions: number;
  deletions: number;
  status: 'modified' | 'created';
  summary: string;
  diffLines: DiffLine[];
  finalCode: string[];
}

export interface AgentStep {
  id: string;
  phase: 'Understand' | 'Plan' | 'Execute' | 'Verify';
  tool: string;
  title: string;
  detail: string;
  status: 'completed' | 'awaiting_approval';
  targetFile?: string;
}

export const WORKSPACE_FILES: ChangedFile[] = [
  {
    path: 'src/middleware/auth.ts',
    name: 'auth.ts',
    language: 'TypeScript',
    additions: 14,
    deletions: 3,
    status: 'modified',
    summary: 'Replaced stub header check with signed JWT session verification and typed request context.',
    diffLines: [
      { type: 'context', oldLine: 1, newLine: 1, content: "import type { NextFunction, Request, Response } from 'express';" },
      { type: 'add', newLine: 2, content: "import { verifySessionToken } from '../lib/session';" },
      { type: 'context', oldLine: 2, newLine: 3, content: '' },
      { type: 'context', oldLine: 3, newLine: 4, content: 'export function requireAuth(req: Request, res: Response, next: NextFunction) {' },
      { type: 'remove', oldLine: 4, content: "  const devUser = req.header('x-dev-user');" },
      { type: 'remove', oldLine: 5, content: '  if (!devUser) {' },
      { type: 'remove', oldLine: 6, content: "    return res.status(401).json({ error: 'Missing user header' });" },
      { type: 'add', newLine: 5, content: "  const token = req.cookies?.kryth_session ?? req.header('authorization')?.replace('Bearer ', '');" },
      { type: 'add', newLine: 6, content: '  if (!token) {' },
      { type: 'add', newLine: 7, content: "    return res.status(401).json({ error: 'Authentication required' });" },
      { type: 'context', oldLine: 7, newLine: 8, content: '  }' },
      { type: 'add', newLine: 9, content: '  const session = verifySessionToken(token);' },
      { type: 'add', newLine: 10, content: '  if (!session) {' },
      { type: 'add', newLine: 11, content: "    return res.status(401).json({ error: 'Invalid or expired session' });" },
      { type: 'add', newLine: 12, content: '  }' },
      { type: 'add', newLine: 13, content: '  req.user = session.user;' },
      { type: 'context', oldLine: 8, newLine: 14, content: '  return next();' },
      { type: 'context', oldLine: 9, newLine: 15, content: '}' },
    ],
    finalCode: [
      "import type { NextFunction, Request, Response } from 'express';",
      "import { verifySessionToken } from '../lib/session';",
      '',
      'export function requireAuth(req: Request, res: Response, next: NextFunction) {',
      "  const token = req.cookies?.kryth_session ?? req.header('authorization')?.replace('Bearer ', '');",
      '  if (!token) {',
      "    return res.status(401).json({ error: 'Authentication required' });",
      '  }',
      '  const session = verifySessionToken(token);',
      '  if (!session) {',
      "    return res.status(401).json({ error: 'Invalid or expired session' });",
      '  }',
      '  req.user = session.user;',
      '  return next();',
      '}',
    ],
  },
  {
    path: 'src/routes/session.ts',
    name: 'session.ts',
    language: 'TypeScript',
    additions: 16,
    deletions: 0,
    status: 'created',
    summary: 'Created login, logout, and current-session endpoints with HTTP-only cookie issuance.',
    diffLines: [
      { type: 'add', newLine: 1, content: "import { Router } from 'express';" },
      { type: 'add', newLine: 2, content: "import { authenticateUser, issueSessionCookie } from '../lib/session';" },
      { type: 'add', newLine: 3, content: "import { requireAuth } from '../middleware/auth';" },
      { type: 'add', newLine: 4, content: '' },
      { type: 'add', newLine: 5, content: 'export const sessionRouter = Router();' },
      { type: 'add', newLine: 6, content: '' },
      { type: 'add', newLine: 7, content: "sessionRouter.post('/login', async (req, res) => {" },
      { type: 'add', newLine: 8, content: '  const { email, password } = req.body;' },
      { type: 'add', newLine: 9, content: '  const user = await authenticateUser(email, password);' },
      { type: 'add', newLine: 10, content: "  if (!user) return res.status(401).json({ error: 'Invalid credentials' });" },
      { type: 'add', newLine: 11, content: '  issueSessionCookie(res, user);' },
      { type: 'add', newLine: 12, content: '  return res.json({ user });' },
      { type: 'add', newLine: 13, content: '});' },
      { type: 'add', newLine: 14, content: '' },
      { type: 'add', newLine: 15, content: "sessionRouter.get('/me', requireAuth, (req, res) => {" },
      { type: 'add', newLine: 16, content: '  return res.json({ user: req.user });' },
      { type: 'add', newLine: 17, content: '});' },
    ],
    finalCode: [
      "import { Router } from 'express';",
      "import { authenticateUser, issueSessionCookie } from '../lib/session';",
      "import { requireAuth } from '../middleware/auth';",
      '',
      'export const sessionRouter = Router();',
      '',
      "sessionRouter.post('/login', async (req, res) => {",
      '  const { email, password } = req.body;',
      '  const user = await authenticateUser(email, password);',
      "  if (!user) return res.status(401).json({ error: 'Invalid credentials' });",
      '  issueSessionCookie(res, user);',
      '  return res.json({ user });',
      '});',
      '',
      "sessionRouter.get('/me', requireAuth, (req, res) => {",
      '  return res.json({ user: req.user });',
      '});',
    ],
  },
  {
    path: 'src/App.tsx',
    name: 'App.tsx',
    language: 'TSX',
    additions: 7,
    deletions: 2,
    status: 'modified',
    summary: 'Mounted sessionRouter and protected /api/projects routes with requireAuth.',
    diffLines: [
      { type: 'context', oldLine: 1, newLine: 1, content: "import express from 'express';" },
      { type: 'add', newLine: 2, content: "import cookieParser from 'cookie-parser';" },
      { type: 'add', newLine: 3, content: "import { sessionRouter } from './routes/session';" },
      { type: 'add', newLine: 4, content: "import { requireAuth } from './middleware/auth';" },
      { type: 'context', oldLine: 2, newLine: 5, content: "import { projectsRouter } from './routes/projects';" },
      { type: 'context', oldLine: 3, newLine: 6, content: '' },
      { type: 'context', oldLine: 4, newLine: 7, content: 'export const app = express();' },
      { type: 'context', oldLine: 5, newLine: 8, content: 'app.use(express.json());' },
      { type: 'add', newLine: 9, content: 'app.use(cookieParser());' },
      { type: 'add', newLine: 10, content: "app.use('/api/auth', sessionRouter);" },
      { type: 'remove', oldLine: 6, content: "app.use('/api/projects', projectsRouter);" },
      { type: 'add', newLine: 11, content: "app.use('/api/projects', requireAuth, projectsRouter);" },
    ],
    finalCode: [
      "import express from 'express';",
      "import cookieParser from 'cookie-parser';",
      "import { sessionRouter } from './routes/session';",
      "import { requireAuth } from './middleware/auth';",
      "import { projectsRouter } from './routes/projects';",
      '',
      'export const app = express();',
      'app.use(express.json());',
      'app.use(cookieParser());',
      "app.use('/api/auth', sessionRouter);",
      "app.use('/api/projects', requireAuth, projectsRouter);",
    ],
  },
  {
    path: 'tests/auth.test.ts',
    name: 'auth.test.ts',
    language: 'TypeScript',
    additions: 12,
    deletions: 0,
    status: 'created',
    summary: 'Added integration tests covering unauthenticated rejection, login cookie issuance, and protected route access.',
    diffLines: [
      { type: 'add', newLine: 1, content: "import { describe, expect, it } from 'vitest';" },
      { type: 'add', newLine: 2, content: "import request from 'supertest';" },
      { type: 'add', newLine: 3, content: "import { app } from '../src/App';" },
      { type: 'add', newLine: 4, content: '' },
      { type: 'add', newLine: 5, content: "describe('Authentication flow', () => {" },
      { type: 'add', newLine: 6, content: "  it('rejects unauthenticated requests to /api/projects', async () => {" },
      { type: 'add', newLine: 7, content: "    const res = await request(app).get('/api/projects');" },
      { type: 'add', newLine: 8, content: '    expect(res.status).toBe(401);' },
      { type: 'add', newLine: 9, content: '  });' },
      { type: 'add', newLine: 10, content: "  it('issues session cookie on valid login', async () => {" },
      { type: 'add', newLine: 11, content: "    const res = await request(app).post('/api/auth/login').send({ email: 'dev@kryth.local', password: 'demo' });" },
      { type: 'add', newLine: 12, content: '    expect(res.status).toBe(200);' },
      { type: 'add', newLine: 13, content: '  });' },
      { type: 'add', newLine: 14, content: '});' },
    ],
    finalCode: [
      "import { describe, expect, it } from 'vitest';",
      "import request from 'supertest';",
      "import { app } from '../src/App';",
      '',
      "describe('Authentication flow', () => {",
      "  it('rejects unauthenticated requests to /api/projects', async () => {",
      "    const res = await request(app).get('/api/projects');",
      '    expect(res.status).toBe(401);',
      '  });',
      "  it('issues session cookie on valid login', async () => {",
      "    const res = await request(app).post('/api/auth/login').send({ email: 'dev@kryth.local', password: 'demo' });",
      '    expect(res.status).toBe(200);',
      '  });',
      '});',
    ],
  },
];

export const AGENT_STEPS: AgentStep[] = [
  {
    id: 'step-1',
    phase: 'Understand',
    tool: 'read',
    title: 'Inspected Express routes and middleware',
    detail: 'Found stub x-dev-user header check in src/middleware/auth.ts and unprotected /api/projects.',
    status: 'completed',
    targetFile: 'src/middleware/auth.ts',
  },
  {
    id: 'step-2',
    phase: 'Plan',
    tool: 'plan',
    title: 'Drafted 4-file authentication plan',
    detail: 'Verify signed session cookies, add /api/auth/login and /me, protect /api/projects, and add Vitest tests.',
    status: 'completed',
  },
  {
    id: 'step-3',
    phase: 'Execute',
    tool: 'apply_patch',
    title: 'Patched auth.ts, session.ts, and App.tsx',
    detail: 'Checked canonical workspace bounds and base file state before writing. +37 -5 lines across 4 files.',
    status: 'completed',
    targetFile: 'src/routes/session.ts',
  },
  {
    id: 'step-4',
    phase: 'Verify',
    tool: 'test_runner',
    title: 'Run authentication test suite',
    detail: 'npx vitest run tests/auth.test.ts — paused for approval in Code & Diff mode.',
    status: 'awaiting_approval',
    targetFile: 'tests/auth.test.ts',
  },
];

export const TERMINAL_LOGS = [
  { time: '16:24:02', text: '$ git status --short', tone: 'muted' as const },
  { time: '16:24:02', text: ' M src/middleware/auth.ts', tone: 'default' as const },
  { time: '16:24:03', text: ' M src/App.tsx', tone: 'default' as const },
  { time: '16:24:03', text: '?? src/routes/session.ts', tone: 'default' as const },
  { time: '16:24:03', text: '?? tests/auth.test.ts', tone: 'default' as const },
  { time: '16:24:05', text: '$ npx vitest run tests/auth.test.ts', tone: 'muted' as const },
  { time: '16:24:06', text: '✓ tests/auth.test.ts (2 tests) 184ms', tone: 'success' as const },
  { time: '16:24:06', text: '  ✓ rejects unauthenticated requests to /api/projects', tone: 'success' as const },
  { time: '16:24:06', text: '  ✓ issues session cookie on valid login', tone: 'success' as const },
  { time: '16:24:07', text: 'Test Files  1 passed (1) · Exit Code 0', tone: 'default' as const },
];

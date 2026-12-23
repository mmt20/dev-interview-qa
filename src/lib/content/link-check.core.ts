export type LinkClassification = 'ok' | 'warn' | 'broken';

export interface LinkTarget {
  url: string;
  questionIds: string[];
}

export interface QuestionReferenceSource {
  id: string;
  meta: {
    references: ReadonlyArray<{ url: string }>;
  };
}

export interface LinkCheckResult {
  url: string;
  questionIds: string[];
  status: number | null;
  method: 'HEAD' | 'GET';
  classification: LinkClassification;
  attempts: number;
  error?: string;
}

export interface LinkAuditSummary {
  total: number;
  ok: number;
  warned: number;
  broken: number;
  results: LinkCheckResult[];
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface LinkAuditOptions {
  fetchImpl?: FetchLike;
  concurrency?: number;
  timeoutMs?: number;
}

const USER_AGENT = 'dev-interview-qa-link-checker/1.0 (+https://github.com/mmt20/dev-interview-qa)';
const FALLBACK_TO_GET_STATUSES = new Set([403, 405, 501]);
const WARN_STATUSES = new Set([401, 403, 405, 429]);

export function extractUniqueReferenceUrls(
  questions: ReadonlyArray<QuestionReferenceSource>,
): LinkTarget[] {
  const byUrl = new Map<string, Set<string>>();

  for (const question of questions) {
    for (const ref of question.meta.references) {
      const normalized = ref.url.trim();
      if (!normalized) continue;
      let ids = byUrl.get(normalized);
      if (!ids) {
        ids = new Set<string>();
        byUrl.set(normalized, ids);
      }
      ids.add(question.id);
    }
  }

  return [...byUrl.entries()]
    .map(([url, ids]) => ({
      url,
      questionIds: [...ids].sort((a, b) => a.localeCompare(b)),
    }))
    .sort((a, b) => a.url.localeCompare(b.url));
}

export function classifyHttpStatus(status: number): LinkClassification {
  if (status >= 200 && status <= 399) {
    return 'ok';
  }
  if (WARN_STATUSES.has(status)) {
    return 'warn';
  }
  return 'broken';
}

async function fetchWithTimeout(
  url: string,
  method: 'HEAD' | 'GET',
  fetchImpl: FetchLike,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function discardBody(response: Response): void {
  if (response.body && typeof response.body.cancel === 'function') {
    response.body.cancel().catch(() => {});
  }
}

export async function checkSingleUrl(
  url: string,
  fetchImpl: FetchLike = fetch,
  timeoutMs = 10_000,
): Promise<Omit<LinkCheckResult, 'questionIds'>> {
  let method: 'HEAD' | 'GET' = 'HEAD';
  let attempts = 0;
  let retriedTransient = false;

  while (true) {
    attempts += 1;
    try {
      const response = await fetchWithTimeout(url, method, fetchImpl, timeoutMs);
      const { status } = response;
      discardBody(response);

      if (method === 'HEAD' && FALLBACK_TO_GET_STATUSES.has(status)) {
        method = 'GET';
        continue;
      }

      if (status >= 500 && !retriedTransient) {
        retriedTransient = true;
        continue;
      }

      return {
        url,
        status,
        method,
        classification: classifyHttpStatus(status),
        attempts,
      };
    } catch (err) {
      if (!retriedTransient) {
        retriedTransient = true;
        continue;
      }

      return {
        url,
        status: null,
        method,
        classification: 'broken',
        attempts,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  }
}

export async function runLinkAudit(
  targets: ReadonlyArray<LinkTarget>,
  options: LinkAuditOptions = {},
): Promise<LinkAuditSummary> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const concurrency = Math.max(1, Math.floor(options.concurrency ?? 6));
  const timeoutMs = options.timeoutMs ?? 10_000;

  const results = new Array<LinkCheckResult>(targets.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < targets.length) {
      const current = nextIndex;
      nextIndex += 1;
      const target = targets[current];
      if (!target) continue;
      const check = await checkSingleUrl(target.url, fetchImpl, timeoutMs);
      results[current] = {
        ...check,
        questionIds: target.questionIds,
      };
    }
  }

  const workerCount = Math.min(concurrency, targets.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  let ok = 0;
  let warned = 0;
  let broken = 0;

  for (const result of results) {
    if (result.classification === 'ok') ok += 1;
    else if (result.classification === 'warn') warned += 1;
    else broken += 1;
  }

  return {
    total: results.length,
    ok,
    warned,
    broken,
    results,
  };
}

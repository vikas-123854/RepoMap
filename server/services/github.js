
const ALLOWED_GITHUB_HOSTS = new Set([
  'api.github.com',
  'raw.githubusercontent.com',
]);

const BASE = 'https://api.github.com';
const RAW_BASE = 'https://raw.githubusercontent.com';

function getTimeoutMs() {
  return Number(process.env.GITHUB_TIMEOUT_MS || 8000);
}

/**
 * Allow only fixed GitHub HTTPS hosts.
 */
export function assertAllowedGithubUrl(rawUrl) {
  let parsed;

  try {
    parsed = new URL(rawUrl);
  } catch {
    const err = new Error('Invalid GitHub URL');
    err.status = 400;
    throw err;
  }

  if (
    parsed.protocol !== 'https:' ||
    !ALLOWED_GITHUB_HOSTS.has(parsed.hostname.toLowerCase())
  ) {
    const err = new Error(`Disallowed host: ${parsed.hostname}`);
    err.status = 400;
    throw err;
  }

  return parsed.toString();
}

/**
 * Safe GitHub fetch with timeout and redirects disabled.
 */
async function safeGithubFetch(url, options = {}) {
  const safeUrl = assertAllowedGithubUrl(url);
  const timeoutMs = getTimeoutMs();

  try {
    return await fetch(safeUrl, {
      ...options,
      redirect: 'error',
      signal: options.signal || AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (
      err?.name === 'TimeoutError' ||
      err?.name === 'AbortError' ||
      err?.code === 'UND_ERR_CONNECT_TIMEOUT'
    ) {
      const timeoutErr = new Error(
        `GitHub API request timed out after ${timeoutMs}ms`
      );
      timeoutErr.status = 504;
      timeoutErr.code = 'GITHUB_TIMEOUT';
      throw timeoutErr;
    }

    throw err;
  }
}

/**
 * Build GitHub authorization headers.
 * User OAuth token has priority over server token.
 */
function authHeaders(userToken = null) {
  const rawToken = userToken || process.env.GITHUB_TOKEN || '';
  const token = String(rawToken).trim();

  const isPlaceholder =
    !token ||
    /your_new_token|github_pat_or_ghp|your_token_here/i.test(token);

  return {
    'User-Agent': 'RepoMap',
    Accept: 'application/vnd.github+json',
    ...(!isPlaceholder
      ? { Authorization: `Bearer ${token}` }
      : {}),
  };
}

/**
 * Convert GitHub API errors into useful messages.
 */
async function handleGithubError(res, defaultMessage) {
  const body = await res.clone().json().catch(() => ({}));

  if (res.status === 401) {
    const err = new Error(
      'GitHub authentication failed. Your token may be invalid or expired. Please sign in again.'
    );
    err.status = 401;
    throw err;
  }

  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    const reset = res.headers.get('x-ratelimit-reset');
    const retryAfter = res.headers.get('retry-after');

    console.error('[RepoMap GitHub API Error]', {
      status: res.status,
      message: body.message,
      remaining,
      reset,
      retryAfter,
    });

    let message = body.message || defaultMessage;

    if (remaining === '0') {
      const resetDate = reset
        ? new Date(Number(reset) * 1000).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
          })
        : 'unknown';

      message = `GitHub API rate limit exceeded. Please try again after ${resetDate}.`;
    }

    const err = new Error(message);
    err.status = res.status;
    err.reset = reset;
    throw err;
  }

  const err = new Error(
    `${defaultMessage}: ${res.status} ${res.statusText}`
  );
  err.status = res.status;
  throw err;
}

// ── Noise filters ──────────────────────────────────────────────

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  'coverage',
  '.next',
  '.nuxt',
  '.cache',
  '__pycache__',
  'vendor',
  '.venv',
  'venv',
]);

const IGNORED_EXTENSIONS = new Set([
  'png',
  'jpg',
  'jpeg',
  'gif',
  'svg',
  'ico',
  'webp',
  'avif',
  'mp4',
  'mp3',
  'wav',
  'pdf',
  'zip',
  'tar',
  'gz',
  'woff',
  'woff2',
  'ttf',
  'eot',
  'min.js',
  'min.css',
  'map',
  'lock',
]);

const IGNORED_FILES = new Set([
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'composer.lock',
  'Gemfile.lock',
  '.DS_Store',
  'Thumbs.db',
]);

export function isIgnoredPath(filePath) {
  if (typeof filePath !== 'string' || !filePath) {
    return true;
  }

  const parts = filePath.split('/');

  if (parts.some((part) => IGNORED_DIRS.has(part))) {
    return true;
  }

  const filename = parts[parts.length - 1];

  if (IGNORED_FILES.has(filename)) {
    return true;
  }

  const lower = filename.toLowerCase();

  for (const ext of IGNORED_EXTENSIONS) {
    if (lower.endsWith(`.${ext}`)) {
      return true;
    }
  }

  return false;
}

// ── Fetch helpers ──────────────────────────────────────────────

/**
 * Fetch repository metadata.
 */
export async function fetchRepoMeta(owner, repo, userToken = null) {
  const res = await safeGithubFetch(
    `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      headers: authHeaders(userToken),
    }
  );

  if (res.status === 404) {
    const err = new Error(
      `Repository "${owner}/${repo}" not found or you do not have access.`
    );
    err.status = 404;
    throw err;
  }

  if (res.status === 401 || res.status === 403 || res.status === 429) {
    await handleGithubError(res, 'GitHub repository access failed.');
  }

  if (!res.ok) {
    await handleGithubError(res, 'GitHub API error');
  }

  const data = await res.json();
  const isPrivate = Boolean(data.private);

  // A global server token must never grant private repository access.
  if (isPrivate && !userToken) {
    const err = new Error(
      `Repository "${owner}/${repo}" is private. Sign in with GitHub access to view it.`
    );
    err.status = 403;
    throw err;
  }

  return {
    branch: data.default_branch,
    description: data.description || '',
    isPrivate,
  };
}

/**
 * Fetch recursive repository file tree.
 */
export async function fetchFileTree(
  owner,
  repo,
  branch,
  userToken = null
) {
  const res = await safeGithubFetch(
    `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    {
      headers: authHeaders(userToken),
    }
  );

  if (res.status === 409) {
    return {
      files: [],
      truncated: false,
      isEmpty: true,
    };
  }

  if (res.status === 401 || res.status === 403 || res.status === 429) {
    await handleGithubError(res, 'GitHub file tree access failed.');
  }

  if (!res.ok) {
    await handleGithubError(res, 'Failed to fetch file tree');
  }

  const data = await res.json();
  const truncated = data.truncated === true;

  const filtered = (data.tree || []).filter((item) =>
    isIgnoredPath(item.path)
      ? false
      : true
  );

  return {
    files: filtered,
    truncated,
    isEmpty: filtered.length === 0,
  };
}

/**
 * Fetch README content.
 */
export async function fetchReadme(owner, repo, userToken = null) {
  try {
    const res = await safeGithubFetch(
      `${BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
      {
        headers: {
          ...authHeaders(userToken),
          Accept: 'application/vnd.github.raw',
        },
      }
    );

    if (!res.ok) {
      return '';
    }

    const text = await res.text();
    return text.slice(0, 8000);
  } catch (err) {
    if (err?.code === 'GITHUB_TIMEOUT') {
      throw err;
    }

    return '';
  }
}

/**
 * Fetch raw file content.
 */
export async function fetchFileContent(
  owner,
  repo,
  branch,
  filePath,
  userToken = null
) {
  try {
    const safeSegments = String(filePath)
      .split('/')
      .filter((seg) => seg && seg !== '.' && seg !== '..')
      .map(encodeURIComponent)
      .join('/');

    if (!safeSegments) {
      return null;
    }

    const url =
      `${RAW_BASE}/${encodeURIComponent(owner)}/` +
      `${encodeURIComponent(repo)}/` +
      `${encodeURIComponent(branch)}/${safeSegments}`;

    const res = await safeGithubFetch(url, {
      headers: authHeaders(userToken),
    });

    if (!res.ok) {
      return null;
    }

    const text = await res.text();
    return text.slice(0, 12000);
  } catch (err) {
    if (err?.code === 'GITHUB_TIMEOUT') {
      throw err;
    }

    return null;
  }
}

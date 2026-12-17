
import React from 'react';

export default function RepoInfoPanel({ owner, repo, branch, graph }) {
  const nodes = graph?.nodes || [];
  const edges = graph?.edges || [];

  // Count file extensions
  const extensions = {};

  nodes.forEach((node) => {
    const name = node.label || node.name || '';
    const ext = name.includes('.')
      ? name.split('.').pop().toLowerCase()
      : '';

    if (ext) {
      extensions[ext] = (extensions[ext] || 0) + 1;
    }
  });

  // Sort language extensions by file count
  const allLanguages = Object.entries(extensions)
    .sort((a, b) => b[1] - a[1]);

  const totalFiles = allLanguages.reduce(
    (sum, [, count]) => sum + count,
    0
  );

  const languages = allLanguages.slice(0, 6);

  const chartColors = [
    '#2563eb',
    '#14b8a6',
    '#f59e0b',
    '#a855f7',
    '#ef4444',
    '#64748b',
  ];

  let currentAngle = 0;

  const chartGradient = languages.map(([, count], index) => {
    const percentage = (count / totalFiles) * 100;
    const start = currentAngle;
    currentAngle += percentage;

    return `${chartColors[index]} ${start}% ${currentAngle}%`;
  }).join(', ');

  return (
    <aside className="h-full w-full bg-white border-r border-slate-200 overflow-y-auto p-4">

      {/* Header */}
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-800">
          Repository Info
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Repository overview
        </p>
      </div>

      {/* Repository Details */}
      <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 mb-4">
        <div className="text-xs text-blue-600 font-semibold mb-1">
          REPOSITORY
        </div>

        <div className="font-bold text-slate-800 break-all">
          {owner}/{repo}
        </div>

        <a
          href={`https://github.com/${owner}/${repo}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-600 hover:underline mt-2 inline-block"
        >
          Open on GitHub ↗
        </a>
      </div>

      {/* Overview */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-700 mb-2">
          Overview
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <div className="text-xl font-bold text-blue-600">
              {nodes.length}
            </div>
            <div className="text-xs text-slate-500">
              Files / Nodes
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3">
            <div className="text-xl font-bold text-teal-600">
              {edges.length}
            </div>
            <div className="text-xs text-slate-500">
              Connections
            </div>
          </div>
        </div>
      </div>

      {/* Current Branch */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-2">
          Current Branch
        </h3>

        <div className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">
          🌿 {branch || 'main'}
        </div>
      </div>

      {/* Language Distribution */}
      <div className="mb-5">
        <h3 className="text-sm font-bold text-slate-800 mb-3">
          Language Distribution
        </h3>

        {languages.length > 0 ? (
          <>
            {/* Donut Chart */}
            <div className="flex justify-center mb-4">
              <div
                className="relative w-36 h-36 rounded-full flex items-center justify-center shadow-sm"
                style={{
                  background: `conic-gradient(${chartGradient})`,
                }}
              >
                <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-800">
                    {totalFiles}
                  </span>

                  <span className="text-xs text-slate-500">
                    Total Files
                  </span>
                </div>
              </div>
            </div>

            {/* Language List */}
            <div className="space-y-2">
              {languages.map(([extension, count], index) => {
                const percentage = (
                  (count / totalFiles) * 100
                ).toFixed(1);

                return (
                  <div
                    key={extension}
                    className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-100 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="w-3 h-3 rounded-sm flex-shrink-0"
                        style={{
                          background: chartColors[index],
                        }}
                      />

                      <span className="text-sm text-slate-700">
                        .{extension}
                      </span>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-xs font-bold text-slate-700">
                        {percentage}%
                      </span>

                      <span className="text-xs text-slate-400 ml-2">
                        ({count})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {allLanguages.length > 6 && (
              <p className="text-xs text-slate-400 mt-2">
                Showing top 6 of {allLanguages.length} file types.
              </p>
            )}
          </>
        ) : (
          <p className="text-xs text-slate-400">
            Language information will appear after diagram loads.
          </p>
        )}
      </div>

    </aside>
  );
}

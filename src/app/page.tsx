'use client';

import { useState } from 'react';

export default function Home() {
  const [content, setContent] = useState('');
  const [ttl, setTtl] = useState<string>('');
  const [maxViews, setMaxViews] = useState<string>('');
  const [createdUrl, setCreatedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedUrl(null);
    setLoading(true);

    try {
      const body = {
        content,
        ttl_seconds: ttl ? parseInt(ttl) : undefined,
        max_views: maxViews ? parseInt(maxViews) : undefined,
      };

      const res = await fetch('/api/pastes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create paste');
      }

      setCreatedUrl(data.url);
      setContent('');
      setTtl('');
      setMaxViews('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-md">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">Pastebin-Lite</h1>
          <p className="mt-2 text-sm text-gray-600">Share text securely with expiration logic.</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700">
              Content <span className="text-red-500">*</span>
            </label>
            <div className="mt-1">
              <textarea
                id="content"
                name="content"
                rows={4}
                required
                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                placeholder="Paste your content here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="ttl" className="block text-sm font-medium text-gray-700">
                TTL (Seconds)
              </label>
              <div className="mt-1">
                <input
                  id="ttl"
                  name="ttl"
                  type="number"
                  min="1"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                  placeholder="e.g. 60"
                  value={ttl}
                  onChange={(e) => setTtl(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label htmlFor="max_views" className="block text-sm font-medium text-gray-700">
                Max Views
              </label>
              <div className="mt-1">
                <input
                  id="max_views"
                  name="max_views"
                  type="number"
                  min="1"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-black"
                  placeholder="e.g. 5"
                  value={maxViews}
                  onChange={(e) => setMaxViews(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Paste'}
            </button>
          </div>
        </form>

        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {createdUrl && (
          <div className="rounded-md bg-green-50 p-4">
            <div className="flex flex-col">
              <h3 className="text-sm font-medium text-green-800">Paste Created!</h3>
              <div className="mt-2 text-sm text-green-700 break-all">
                <a href={createdUrl} className="underline" target="_blank" rel="noopener noreferrer">
                  {createdUrl}
                </a>
              </div>
              <button
                className="mt-2 text-xs text-green-900 underline self-start"
                onClick={() => navigator.clipboard.writeText(createdUrl)}
              >
                Copy Link
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

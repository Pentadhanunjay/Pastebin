import { notFound } from 'next/navigation';
import { consumePaste } from '@/lib/paste';

interface PageProps {
    params: Promise<{ id: string }>;
}

export default async function ViewPastePage(props: PageProps) {
    const params = await props.params;
    const { id } = params;

    const result = await consumePaste(id);

    if (result.status !== 'OK') {
        notFound();
    }

    const { content } = result.data;

    return (
        <div className="min-h-screen p-8 max-w-4xl mx-auto font-mono">
            <header className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <h1 className="text-xl font-bold text-gray-800">Paste {id}</h1>
                <a href="/" className="text-blue-600 hover:text-blue-800 text-sm">Create New</a>
            </header>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-800">{content}</pre>
            </div>

            <footer className="mt-6 text-sm text-gray-500 flex gap-4">
                {result.data.remaining_views !== null && (
                    <span className="bg-gray-100 px-2 py-1 rounded">Remaining views: {result.data.remaining_views}</span>
                )}
                {result.data.expires_at && (
                    <span className="bg-gray-100 px-2 py-1 rounded">Expires: {new Date(result.data.expires_at).toLocaleString()}</span>
                )}
            </footer>
        </div>
    );
}

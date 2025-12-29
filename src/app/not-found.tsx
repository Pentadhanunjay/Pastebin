import Link from 'next/link';

export default function NotFound() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
            <h2 className="text-2xl font-bold mb-4">Paste Not Found</h2>
            <p className="mb-4 text-gray-600">The paste you are looking for does not exist, has expired, or the view limit has been reached.</p>
            <Link href="/" className="text-blue-600 hover:underline">
                Create a new paste
            </Link>
        </div>
    );
}

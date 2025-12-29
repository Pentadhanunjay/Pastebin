import { NextRequest, NextResponse } from 'next/server';
import { consumePaste } from '@/lib/paste';

export async function GET(
    req: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        const result = await consumePaste(id);

        if (result.status === 'NOT_FOUND') {
            return NextResponse.json({ error: 'Paste not found' }, { status: 404 });
        }

        if (result.status === 'EXPIRED') {
            return NextResponse.json({ error: 'Paste expired' }, { status: 404 });
        }

        if (result.status === 'LIMIT_EXCEEDED') {
            return NextResponse.json({ error: 'View limit exceeded' }, { status: 404 });
        }

        return NextResponse.json(result.data);

    } catch (error) {
        console.error('Get paste error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

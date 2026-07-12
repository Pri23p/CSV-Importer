import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  return handleProxy(req, params);
}

export async function POST(req, { params }) {
  return handleProxy(req, params);
}

export async function PUT(req, { params }) {
  return handleProxy(req, params);
}

export async function DELETE(req, { params }) {
  return handleProxy(req, params);
}

async function handleProxy(req, params) {
  try {
    // Resolve params which can be a Promise in Next.js 15+
    const resolvedParams = await params;
    const pathSegments = resolvedParams.path || [];
    const path = pathSegments.join('/');

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const searchParams = new URL(req.url).searchParams.toString();
    const url = `${apiBase}/api/${path}${searchParams ? `?${searchParams}` : ''}`;

    const headers = new Headers(req.headers);
    // Forward headers cleanly
    headers.delete('host');
    headers.delete('connection');

    let body = null;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      body = await req.arrayBuffer();
    }

    const response = await fetch(url, {
      method: req.method,
      headers,
      body,
    });

    const resHeaders = new Headers(response.headers);
    resHeaders.delete('content-encoding'); // Prevent double compression bugs
    resHeaders.delete('content-length'); // Let Next.js recalculate length for decompressed body
    
    return new NextResponse(response.body, {
      status: response.status,
      headers: resHeaders,
    });
  } catch (error) {
    console.error('Next.js API Proxy error:', error);
    return NextResponse.json({ error: `Proxy failed: ${error.message}` }, { status: 502 });
  }
}

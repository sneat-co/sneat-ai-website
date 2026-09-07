import type { APIRoute } from 'astro';
import { buildLlmsFull } from '../lib/llms.ts';
export const GET: APIRoute = () => new Response(buildLlmsFull(), { headers: { 'content-type': 'text/plain; charset=utf-8' } });

import type { APIRoute } from 'astro';
import { searchIndex } from '../site.mjs';
import { content } from '../html.mjs';

export const GET: APIRoute = () => Response.json(searchIndex(content));

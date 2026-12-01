import type { APIRoute } from 'astro';
import { searchIndex } from '../site.mjs';

export const GET: APIRoute = () => Response.json(searchIndex());

import type { APIRoute } from 'astro';
import { lineQuestions } from '../line-questions.mjs';

export const GET: APIRoute = () => Response.json(lineQuestions);

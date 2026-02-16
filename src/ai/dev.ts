import { config } from 'dotenv';
config();

import '@/ai/flows/simplify-text.ts';
import '@/ai/flows/transcribe-audio.ts';
import '@/ai/flows/transcribe-and-simplify.ts';
import '@/ai/flows/provide-simplification-feedback.ts';
import '@/ai/flows/ocr-and-simplify.ts';

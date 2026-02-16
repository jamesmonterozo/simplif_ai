'use server';
/**
 * @fileOverview This file implements a Genkit flow to transcribe an audio input
 * and then simplify the transcribed text based on user-defined parameters.
 *
 * - transcribeAndSimplify - A function that orchestrates the transcription and simplification process.
 * - TranscribeAndSimplifyInput - The input type for the transcribeAndSimplify function.
 * - TranscribeAndSimplifyOutput - The return type for the transcribeAndSimplify function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranscribeAndSimplifyInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  simplificationLevel: z
    .number()
    .min(0)
    .max(100)
    .default(50)
    .describe('The desired level of text simplification, from 0 (no simplification) to 100 (maximum simplification).'),
  literalness: z
    .enum(['high', 'medium', 'low'])
    .default('medium')
    .describe(
      "How closely the simplified text should adhere to the exact wording and structure of the original. 'High' means very close, 'Low' allows for more rephrasing."
    ),
});
export type TranscribeAndSimplifyInput = z.infer<typeof TranscribeAndSimplifyInputSchema>;

const TranscribeAndSimplifyOutputSchema = z.object({
  originalText: z.string().describe('The accurately transcribed text from the audio input.').optional(),
  simplifiedText: z.string().describe('The simplified version of the transcribed text.').optional(),
  readabilityScores: z
    .object({
      fleschKincaidGradeLevel: z.string().optional().describe('Estimated Flesch-Kincaid grade level of the simplified text. Can be a range or descriptive text.'),
      otherScore: z.string().optional().describe('Another estimated readability score or descriptive text.'),
    })
    .optional()
    .describe('Optional: Estimated readability scores for the simplified text.'),
  alignedMapping: z
    .array(z.object({ original: z.string(), simplified: z.string() }))
    .optional()
    .describe('Optional: An array of objects showing alignment between original and simplified phrases.'),
});
export type TranscribeAndSimplifyOutput = z.infer<typeof TranscribeAndSimplifyOutputSchema>;

export async function transcribeAndSimplify(
  input: TranscribeAndSimplifyInput
): Promise<TranscribeAndSimplifyOutput> {
  return transcribeAndSimplifyFlow(input);
}

const transcribePrompt = ai.definePrompt({
  name: 'transcribePrompt',
  input: { schema: TranscribeAndSimplifyInputSchema.pick({ audioDataUri: true }) },
  output: { schema: z.string() },
  prompt: [
    {
      text: 'Transcribe the following audio accurately and completely. Provide only the plain text transcription, without any additional commentary or formatting.',
    },
    { media: { url: '{{{audioDataUri}}}' } },
  ],
});

const simplifyPrompt = ai.definePrompt({
  name: 'simplifyPrompt',
  input: { schema: TranscribeAndSimplifyInputSchema.extend({ originalText: z.string() }) },
  output: { schema: TranscribeAndSimplifyOutputSchema },
  prompt: `You are an expert in simplifying complex text for neurodivergent users. Your goal is to simplify the provided original text while maintaining its core meaning.
The simplification level ranges from 0 (no simplification) to 100 (maximum simplification).
Literalness refers to how closely the simplified text should adhere to the exact wording and structure of the original. 'High' literalness means staying very close, 'Low' means more rephrasing is allowed.

Original Text:
{{{originalText}}}

Simplification Level (0-100): {{{simplificationLevel}}}
Literalness: {{{literalness}}}

Provide the simplified text. If possible, also provide a simple alignment mapping of original phrases to simplified phrases, and an estimated readability score (e.g., Flesch-Kincaid grade level). If you cannot provide a precise readability score or alignment, you can omit those fields or provide a descriptive string.

IMPORTANT: Respond ONLY with a JSON object that matches the following schema:
`,
});

const transcribeAndSimplifyFlow = ai.defineFlow(
  {
    name: 'transcribeAndSimplifyFlow',
    inputSchema: TranscribeAndSimplifyInputSchema,
    outputSchema: TranscribeAndSimplifyOutputSchema,
  },
  async (input) => {
    // Step 1: Transcribe the audio
    const transcribeResponse = await transcribePrompt(
      { audioDataUri: input.audioDataUri },
      {
        model: 'googleai/gemini-1.5-flash',
      }
    );
    const originalText = transcribeResponse.output!;

    // Step 2: Simplify the transcribed text
    const simplifyResponse = await simplifyPrompt(
      { ...input, originalText },
      {
        model: 'googleai/gemini-1.5-flash',
        output: { schema: TranscribeAndSimplifyOutputSchema },
      }
    );

    return simplifyResponse.output!;
  }
);

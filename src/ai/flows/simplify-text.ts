'use server';
/**
 * @fileOverview A text simplification AI agent.
 *
 * - simplifyText - A function that simplifies complex text based on specified simplification level and literalness.
 * - SimplifyTextInput - The input type for the simplifyText function.
 * - SimplifyTextOutput - The return type for the simplifyText function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SimplifyTextInputSchema = z.object({
  text: z.string().describe('The complex text to be simplified.'),
  simplificationLevel: z
    .number()
    .min(0)
    .max(100)
    .describe(
      'An integer from 0 (least simplification) to 100 (most simplification) indicating the desired level of simplification.'
    ),
  literalness: z
    .number()
    .min(0)
    .max(1)
    .optional()
    .default(0.5)
    .describe(
      'A float from 0.0 (least literal, more rephrasing) to 1.0 (most literal, minimal rephrasing). Defaults to 0.5.'
    ),
});
export type SimplifyTextInput = z.infer<typeof SimplifyTextInputSchema>;

const SimplifyTextOutputSchema = z.object({
  simplifiedText: z.string().describe('The simplified version of the input text.'),
  readabilityScore: z
    .number()
    .optional()
    .describe('An estimated readability score for the simplified text (e.g., Flesch-Kincaid).'),
  reasonsForSimplification: z
    .array(z.string())
    .optional()
    .describe('An array of explanations for specific simplifications made.'),
});
export type SimplifyTextOutput = z.infer<typeof SimplifyTextOutputSchema>;

export async function simplifyText(input: SimplifyTextInput): Promise<SimplifyTextOutput> {
  return simplifyTextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'simplifyTextPrompt',
  input: {schema: SimplifyTextInputSchema},
  output: {schema: SimplifyTextOutputSchema},
  prompt: `You are an AI assistant specialized in simplifying text for autistic and neurodivergent users. Your goal is to make the provided text as easy to understand as possible, while retaining its original meaning and important details. Focus on clear, concise language, shorter sentences, and avoiding jargon where possible.

Adjust your simplification based on the following parameters:
- **Simplification Level**: {{{simplificationLevel}}} (0 = least simplification, 100 = most simplification). A higher number means more drastic changes to improve readability.
- **Literalness**: {{{literalness}}} (0.0 = more rephrasing for clarity, 1.0 = more literal to the original structure).

Original Text: """{{{text}}}"""

Based on the above, provide the simplified text. Also, provide an estimated readability score for the simplified text and a brief explanation for significant simplifications made.
`,
});

const simplifyTextFlow = ai.defineFlow(
  {
    name: 'simplifyTextFlow',
    inputSchema: SimplifyTextInputSchema,
    outputSchema: SimplifyTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

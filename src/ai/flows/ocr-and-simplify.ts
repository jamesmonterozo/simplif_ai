'use server';
/**
 * @fileOverview This file implements a Genkit flow to perform OCR on an image
 * and then simplify the extracted text based on user-defined parameters.
 *
 * - ocrAndSimplify - A function that orchestrates the OCR and simplification process.
 * - OcrAndSimplifyInput - The input type for the ocrAndSimplify function.
 * - OcrAndSimplifyOutput - The return type for the ocrAndSimplify function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const OcrAndSimplifyInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "An image file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  simplificationLevel: z
    .number()
    .min(0)
    .max(100)
    .default(50)
    .describe('The desired level of text simplification, from 0 (no simplification) to 100 (maximum simplification).'),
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
export type OcrAndSimplifyInput = z.infer<typeof OcrAndSimplifyInputSchema>;

const OcrAndSimplifyOutputSchema = z.object({
    originalText: z.string().describe('The accurately extracted text from the image input.').optional(),
    simplifiedText: z.string().describe('The simplified version of the input text.').optional(),
    readabilityScore: z
        .number()
        .optional()
        .describe('An estimated readability score for the simplified text (e.g., Flesch-Kincaid).'),
    reasonsForSimplification: z
        .array(z.string())
        .optional()
        .describe('An array of explanations for specific simplifications made.'),
});
export type OcrAndSimplifyOutput = z.infer<typeof OcrAndSimplifyOutputSchema>;

export async function ocrAndSimplify(
  input: OcrAndSimplifyInput
): Promise<OcrAndSimplifyOutput> {
  return ocrAndSimplifyFlow(input);
}

const ocrPrompt = ai.definePrompt({
  name: 'ocrPrompt',
  input: { schema: OcrAndSimplifyInputSchema.pick({ imageDataUri: true }) },
  output: { schema: z.string() },
  prompt: [
    {
      text: 'Extract all text from the following image accurately and completely. Provide only the plain text, without any additional commentary or formatting.',
    },
    { media: { url: '{{{imageDataUri}}}' } },
  ],
});


const SimplifyTextOutputSchemaForPrompt = z.object({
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

const simplifyPrompt = ai.definePrompt({
  name: 'simplifyTextFromOcrPrompt',
  input: {
    schema: z.object({
        text: z.string(),
        simplificationLevel: z.number(),
        literalness: z.number().optional()
    })
  },
  output: { schema: SimplifyTextOutputSchemaForPrompt },
  prompt: `You are an AI assistant specialized in simplifying text for autistic and neurodivergent users. Your goal is to make the provided text as easy to understand as possible, while retaining its original meaning and important details. Focus on clear, concise language, shorter sentences, and avoiding jargon where possible.

Adjust your simplification based on the following parameters:
- **Simplification Level**: {{{simplificationLevel}}} (0 = least simplification, 100 = most simplification). A higher number means more drastic changes to improve readability.
- **Literalness**: {{{literalness}}} (0.0 = more rephrasing for clarity, 1.0 = more literal to the original structure).

Original Text: """{{{text}}}"""

Based on the above, provide the simplified text. Also, provide an estimated readability score for the simplified text and a brief explanation for significant simplifications made.
`,
});


const ocrAndSimplifyFlow = ai.defineFlow(
  {
    name: 'ocrAndSimplifyFlow',
    inputSchema: OcrAndSimplifyInputSchema,
    outputSchema: OcrAndSimplifyOutputSchema,
  },
  async (input) => {
    // Step 1: Extract text from the image
    const ocrResponse = await ocrPrompt(
      { imageDataUri: input.imageDataUri },
      {
        model: 'googleai/gemini-1.5-flash',
      }
    );
    const originalText = ocrResponse.output!;
    if (!originalText || originalText.trim() === '') {
        return {
            originalText: '(No text found in image)',
            simplifiedText: '(No text found in image to simplify)',
            reasonsForSimplification: [],
        };
    }

    // Step 2: Simplify the extracted text
    const simplifyResponse = await simplifyPrompt({
        text: originalText,
        simplificationLevel: input.simplificationLevel,
        literalness: input.literalness,
    });

    const simplifiedResult = simplifyResponse.output!;
    return {
        ...simplifiedResult,
        originalText,
    }
  }
);

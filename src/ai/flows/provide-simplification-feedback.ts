'use server';
/**
 * @fileOverview A Genkit flow for collecting user feedback on text simplification.
 *
 * - provideSimplificationFeedback - A function that handles the collection and optional processing of simplification feedback.
 * - ProvideSimplificationFeedbackInput - The input type for the provideSimplificationFeedback function.
 * - ProvideSimplificationFeedbackOutput - The return type for the provideSimplificationFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideSimplificationFeedbackInputSchema = z.object({
  originalText: z.string().describe('The original, unsimplified text.'),
  simplifiedText: z.string().describe('The text after simplification.'),
  rating: z
    .number()
    .int()
    .min(1)
    .max(5)
    .describe('User rating for the simplification quality, from 1 (poor) to 5 (excellent).'),
  comments: z
    .string()
    .optional()
    .describe('Optional detailed comments from the user regarding the simplification.'),
});
export type ProvideSimplificationFeedbackInput = z.infer<
  typeof ProvideSimplificationFeedbackInputSchema
>;

const FeedbackSentimentAnalysisSchema = z.object({
  sentiment: z
    .enum(['positive', 'neutral', 'negative'])
    .describe('Overall sentiment of the user feedback comments.'),
  summary: z.string().describe('A brief summary of the user comments.'),
});

const ProvideSimplificationFeedbackOutputSchema = z.object({
  feedbackId: z.string().describe('Unique identifier for the submitted feedback.'),
  message: z.string().describe('Confirmation message indicating feedback was received.'),
  sentimentAnalysis: FeedbackSentimentAnalysisSchema.optional().describe(
    'Optional sentiment analysis and summary of user comments, if provided.'
  ),
});
export type ProvideSimplificationFeedbackOutput = z.infer<
  typeof ProvideSimplificationFeedbackOutputSchema
>;

const feedbackProcessingPrompt = ai.definePrompt({
  name: 'feedbackProcessingPrompt',
  input: {schema: z.object({comments: z.string()})},
  output: {schema: FeedbackSentimentAnalysisSchema},
  prompt: `Analyze the following user comments about a text simplification. 
  Determine the overall sentiment (positive, neutral, or negative) and provide a concise summary of the key points.

Comments: {{{comments}}}`,
});

const provideSimplificationFeedbackFlow = ai.defineFlow(
  {
    name: 'provideSimplificationFeedbackFlow',
    inputSchema: ProvideSimplificationFeedbackInputSchema,
    outputSchema: ProvideSimplificationFeedbackOutputSchema,
  },
  async input => {
    let sentimentAnalysisResult: z.infer<typeof FeedbackSentimentAnalysisSchema> | undefined;

    if (input.comments) {
      const {output} = await feedbackProcessingPrompt({comments: input.comments});
      sentimentAnalysisResult = output!;
    }

    // For MVP, generate a simple unique ID (e.g., timestamp)
    const feedbackId = `feedback-${Date.now()}`;

    return {
      feedbackId,
      message: 'Feedback received successfully.',
      ...(sentimentAnalysisResult && {sentimentAnalysis: sentimentAnalysisResult}),
    };
  }
);

export async function provideSimplificationFeedback(
  input: ProvideSimplificationFeedbackInput
): Promise<ProvideSimplificationFeedbackOutput> {
  return provideSimplificationFeedbackFlow(input);
}

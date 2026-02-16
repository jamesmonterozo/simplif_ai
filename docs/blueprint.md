# **App Name**: SimplifAI

## Core Features:

- Audio Transcription: Upload or record audio and transcribe it into text using Whisper.
- Text Simplification: Simplify text using a T5-small style seq2seq model, with controls for simplification level (0-100) and literalness.
- Combined Transcription and Simplification: Transcribe audio and then automatically simplify the resulting text.
- Side-by-Side Comparison: Display the original and simplified text side-by-side, with alignment highlighting.
- Text-to-Speech Playback: Enable text-to-speech playback for both original and simplified text.
- User Feedback Collection: Collect user feedback on simplification results to update per-user preferences; the backend model will use this feedback as a tool to better personalize results.
- Accessibility Features: Implement accessibility features such as large fonts, adjustable line spacing, ARIA attributes, keyboard navigation, and optional dyslexia-friendly font.

## Style Guidelines:

- Primary color: Soft blue (#A0D2EB) to promote calm and focus.
- Background color: Very light grey (#F0F0F0) for high contrast without harshness.
- Accent color: Pale yellow (#FAFAD2) to highlight interactive elements without overwhelming the user.
- Body and headline font: 'PT Sans' for a modern, readable, and accessible experience.
- Use clear, simple icons that are easily recognizable. Ensure they have sufficient contrast.
- Employ a clean and spacious layout to avoid overwhelming users. Utilize generous margins and padding.
- Use subtle animations to provide feedback and guide users through the simplification process. Keep animations short and unobtrusive.
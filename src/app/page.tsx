'use client';

import { useState } from 'react';
import { AccessibilityProvider } from '@/contexts/accessibility-context';
import AppLayout from '@/components/app-layout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import SimplificationControls from '@/components/simplification-controls';
import AudioInput from '@/components/audio-input';
import ImageInput from '@/components/image-input';
import TextCard from '@/components/text-card';
import FeedbackForm from '@/components/feedback-form';
import { Loader2, Zap, Image as ImageIcon, Mic, Pilcrow } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { simplifyText } from '@/ai/flows/simplify-text';
import type { SimplifyTextOutput } from '@/ai/flows/simplify-text';
import { transcribeAndSimplify } from '@/ai/flows/transcribe-and-simplify';
import type { TranscribeAndSimplifyOutput } from '@/ai/flows/transcribe-and-simplify';
import { ocrAndSimplify } from '@/ai/flows/ocr-and-simplify';
import type { OcrAndSimplifyOutput } from '@/ai/flows/ocr-and-simplify';

type SimplificationResult = (SimplifyTextOutput & { originalText: string }) | (TranscribeAndSimplifyOutput & { originalText?: string }) | (OcrAndSimplifyOutput & { originalText?: string }) | null;

export default function Home() {
  const [simplificationLevel, setSimplificationLevel] = useState(50);
  const [literalness, setLiteralness] = useState(0.5);
  const [textToSimplify, setTextToSimplify] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SimplificationResult>(null);
  const { toast } = useToast();

  const handleTextSimplify = async () => {
    if (!textToSimplify.trim()) {
      toast({
        variant: "destructive",
        title: "Input required",
        description: "Please enter some text to simplify.",
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const simplifiedResult = await simplifyText({
        text: textToSimplify,
        simplificationLevel,
        literalness,
      });
      setResult({ ...simplifiedResult, originalText: textToSimplify });
    } catch (error) {
      console.error('Simplification failed:', error);
      toast({
        variant: "destructive",
        title: "Simplification Failed",
        description: "Could not simplify the text. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAudioSimplify = async (audioDataUri: string) => {
    setIsLoading(true);
    setResult(null);
    try {
      const simplifiedResult = await transcribeAndSimplify({
        audioDataUri,
        simplificationLevel,
        literalness: literalness > 0.66 ? 'high' : literalness > 0.33 ? 'medium' : 'low',
      });
      setResult({ ...simplifiedResult, originalText: simplifiedResult.originalText || "Transcription failed." });
    } catch (error) {
      console.error('Transcription and simplification failed:', error);
       toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "Could not process the audio. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleImageSimplify = async (imageDataUri: string) => {
    setIsLoading(true);
    setResult(null);
    try {
      const simplifiedResult = await ocrAndSimplify({
        imageDataUri,
        simplificationLevel,
        literalness,
      });
      setResult({ ...simplifiedResult, originalText: simplifiedResult.originalText || "Text extraction failed." });
    } catch (error) {
      console.error('OCR and simplification failed:', error);
       toast({
        variant: "destructive",
        title: "Processing Failed",
        description: "Could not process the image. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const hasResult = result && (result.simplifiedText || result.originalText);
  
  return (
    <AccessibilityProvider>
      <AppLayout>
        <main className="flex-1 p-4 md:p-8 space-y-8">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold text-center mb-2 font-headline">
              Your Personal Communication Assistant
            </h1>
            <p className="text-center text-muted-foreground mb-8">
              Simplify complex text and transcribe audio with ease. Built for clarity and focus.
            </p>

            <Tabs defaultValue="text" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="text"><Pilcrow className="mr-2" />Text</TabsTrigger>
                <TabsTrigger value="audio"><Mic className="mr-2" />Audio</TabsTrigger>
                <TabsTrigger value="image"><ImageIcon className="mr-2" />Image</TabsTrigger>
              </TabsList>
              <TabsContent value="text" className="space-y-4">
                <Textarea
                  placeholder="Paste your complex text here..."
                  className="min-h-[150px] text-base"
                  value={textToSimplify}
                  onChange={(e) => setTextToSimplify(e.target.value)}
                  aria-label="Text to simplify"
                />
                <SimplificationControls
                  simplificationLevel={simplificationLevel}
                  onSimplificationLevelChange={setSimplificationLevel}
                  literalness={literalness}
                  onLiteralnessChange={setLiteralness}
                />
                <Button onClick={handleTextSimplify} disabled={isLoading} className="w-full" size="lg">
                  <Zap className="mr-2" />
                  Simplify Text
                </Button>
              </TabsContent>
              <TabsContent value="audio" className="space-y-4">
                 <AudioInput onProcessAudio={handleAudioSimplify} disabled={isLoading} />
                 <SimplificationControls
                  simplificationLevel={simplificationLevel}
                  onSimplificationLevelChange={setSimplificationLevel}
                  literalness={literalness}
                  onLiteralnessChange={setLiteralness}
                />
              </TabsContent>
              <TabsContent value="image" className="space-y-4">
                 <ImageInput onProcessImage={handleImageSimplify} disabled={isLoading} />
                 <SimplificationControls
                  simplificationLevel={simplificationLevel}
                  onSimplificationLevelChange={setSimplificationLevel}
                  literalness={literalness}
                  onLiteralnessChange={setLiteralness}
                />
              </TabsContent>
            </Tabs>

            {isLoading && (
              <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
                <Loader2 className="animate-spin h-12 w-12 text-primary" />
                <p className="font-semibold text-lg">Simplifying...</p>
                <p className="text-muted-foreground">AI is working its magic. Please wait a moment.</p>
              </div>
            )}
            
            {hasResult && !isLoading && (
              <div className="mt-8 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <TextCard title="Original Text" text={result.originalText || ''} />
                  <TextCard title="Simplified Text" text={result.simplifiedText || ''} isSimplified />
                </div>
                {result.reasonsForSimplification && result.reasonsForSimplification.length > 0 && (
                   <Alert>
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>Simplification Insights</AlertTitle>
                    <AlertDescription>
                      <ul className="list-disc pl-5 space-y-1 mt-2">
                        {result.reasonsForSimplification.map((reason, i) => (
                          <li key={i}>{reason}</li>
                        ))}
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
                <FeedbackForm originalText={result.originalText || ''} simplifiedText={result.simplifiedText || ''} />
              </div>
            )}
          </div>
        </main>
      </AppLayout>
    </AccessibilityProvider>
  );
}

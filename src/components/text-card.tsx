'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Copy, Speaker, Volume2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from './ui/scroll-area';

interface TextCardProps {
  title: string;
  text: string;
  isSimplified?: boolean;
}

export default function TextCard({ title, text, isSimplified = false }: TextCardProps) {
  const { toast } = useToast();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const u = new SpeechSynthesisUtterance(text);
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    setUtterance(u);

    return () => {
      speechSynthesis.cancel();
    };
  }, [text]);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to clipboard!',
    });
  };

  const handleSpeak = () => {
    if (!utterance) return;
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
    }
  };
  
  // This effect ensures the isSpeaking state is correct if speech is cancelled globally
  useEffect(() => {
    const onVoicesChanged = () => {
        if (!speechSynthesis.speaking) {
            setIsSpeaking(false);
        }
    }
    speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    
    // Check periodically
    const interval = setInterval(() => {
      if (!speechSynthesis.speaking) {
        setIsSpeaking(false);
      }
    }, 500);

    return () => {
        speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
        clearInterval(interval);
    };
  }, []);

  return (
    <Card className={`flex flex-col ${isSimplified ? 'bg-primary/10' : ''}`}>
      <CardHeader>
        <CardTitle className="font-headline">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <ScrollArea className="h-64 pr-4">
          <p className="whitespace-pre-wrap">{text}</p>
        </ScrollArea>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button variant="ghost" size="icon" onClick={handleSpeak} aria-label="Read text aloud">
          {isSpeaking ? <Volume2 className="animate-pulse" /> : <Speaker />}
        </Button>
        <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy text">
          <Copy />
        </Button>
      </CardFooter>
    </Card>
  );
}

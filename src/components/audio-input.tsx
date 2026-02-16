'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Mic, StopCircle, Upload, Play, Square, FileAudio } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from './ui/card';

interface AudioInputProps {
  onProcessAudio: (audioDataUri: string) => void;
  disabled: boolean;
}

type RecordingStatus = 'idle' | 'recording' | 'stopped';

const MAX_FILE_SIZE_MB = 10;
const SUPPORTED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp4'];

export default function AudioInput({ onProcessAudio, disabled }: AudioInputProps) {
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('idle');
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  const handleStartRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setRecordingStatus('recording');
      setAudioURL(null);
      setAudioDataUri(null);
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setAudioDataUri(reader.result as string);
        };
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        variant: 'destructive',
        title: 'Recording Error',
        description: 'Could not start recording. Please ensure you have a microphone and have granted permission.',
      });
      setRecordingStatus('idle');
    }
  }, [toast]);

  const handleStopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
      setRecordingStatus('stopped');
    }
  }, []);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast({ variant: 'destructive', title: 'File too large', description: `Please upload a file smaller than ${MAX_FILE_SIZE_MB}MB.` });
        return;
      }
      if (!SUPPORTED_AUDIO_TYPES.includes(file.type)) {
        toast({ variant: 'destructive', title: 'Unsupported file type', description: 'Please upload a supported audio file (e.g., MP3, WAV, WEBM).' });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setAudioURL(URL.createObjectURL(file));
        setAudioDataUri(dataUri);
        setRecordingStatus('stopped');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProcess = () => {
    if (audioDataUri) {
      onProcessAudio(audioDataUri);
    } else {
      toast({ variant: 'destructive', title: 'No audio', description: 'Please record or upload audio first.' });
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {recordingStatus !== 'recording' ? (
            <Button onClick={handleStartRecording} disabled={disabled} className="flex-1" variant="outline">
              <Mic className="mr-2" />
              Record Audio
            </Button>
          ) : (
            <Button onClick={handleStopRecording} disabled={disabled} className="flex-1" variant="destructive">
              <StopCircle className="mr-2 animate-pulse" />
              Stop Recording
            </Button>
          )}

          <Button asChild variant="outline" className="flex-1">
            <label htmlFor="audio-upload">
              <Upload className="mr-2" />
              Upload File
              <input id="audio-upload" type="file" className="sr-only" accept={SUPPORTED_AUDIO_TYPES.join(',')} onChange={handleFileChange} disabled={disabled} />
            </label>
          </Button>
        </div>
        
        {audioURL && (
          <div className="p-4 bg-muted rounded-lg flex items-center justify-between gap-4">
             <div className="flex items-center gap-2 overflow-hidden">
                <FileAudio className="h-5 w-5 shrink-0 text-muted-foreground" />
                <p className="text-sm text-muted-foreground truncate">Audio ready for processing</p>
            </div>
            <audio ref={audioRef} src={audioURL} className="hidden" controls />
            <Button onClick={() => audioRef.current?.play()} size="icon" variant="ghost">
              <Play />
              <span className="sr-only">Play audio</span>
            </Button>
          </div>
        )}

        <Button onClick={handleProcess} disabled={disabled || !audioDataUri} className="w-full" size="lg">
          <Square className="mr-2" />
          Transcribe & Simplify
        </Button>
      </CardContent>
    </Card>
  );
}

'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Button } from './ui/button';
import { Upload, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from './ui/card';

interface ImageInputProps {
  onProcessImage: (imageDataUri: string) => void;
  disabled: boolean;
}

const MAX_FILE_SIZE_MB = 10;
const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageInput({ onProcessImage, disabled }: ImageInputProps) {
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        toast({ variant: 'destructive', title: 'File too large', description: `Please upload a file smaller than ${MAX_FILE_SIZE_MB}MB.` });
        return;
      }
      if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
        toast({ variant: 'destructive', title: 'Unsupported file type', description: 'Please upload a supported image file (e.g., JPG, PNG, WEBP).' });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUri = e.target?.result as string;
        setImageDataUri(dataUri);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  const handleProcess = () => {
    if (imageDataUri) {
      onProcessImage(imageDataUri);
    } else {
      toast({ variant: 'destructive', title: 'No image', description: 'Please upload an image first.' });
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <Button onClick={handleUploadClick} disabled={disabled} variant="outline" className="w-full">
          <Upload className="mr-2" />
          Upload Image
          <input ref={fileInputRef} id="image-upload" type="file" className="sr-only" accept={SUPPORTED_IMAGE_TYPES.join(',')} onChange={handleFileChange} disabled={disabled} />
        </Button>
        
        {imageDataUri && (
          <div className="p-4 bg-muted rounded-lg flex flex-col items-center justify-center gap-4">
             <div className="relative w-full h-48">
                <Image src={imageDataUri} alt="Uploaded preview" fill className="object-contain rounded-md" />
             </div>
             <p className="text-sm text-muted-foreground">Image ready for processing</p>
          </div>
        )}

        <Button onClick={handleProcess} disabled={disabled || !imageDataUri} className="w-full" size="lg">
          <Zap className="mr-2" />
          Extract & Simplify Text
        </Button>
      </CardContent>
    </Card>
  );
}

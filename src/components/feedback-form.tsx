'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, ThumbsUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { provideSimplificationFeedback } from '@/ai/flows/provide-simplification-feedback';
import { useToast } from '@/hooks/use-toast';

interface FeedbackFormProps {
  originalText: string;
  simplifiedText: string;
}

export default function FeedbackForm({ originalText, simplifiedText }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comments, setComments] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast({
        variant: 'destructive',
        title: 'Rating Required',
        description: 'Please select a star rating before submitting.',
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await provideSimplificationFeedback({
        originalText,
        simplifiedText,
        rating,
        comments,
      });
      toast({
        title: 'Feedback Submitted',
        description: 'Thank you for helping us improve!',
      });
      setRating(0);
      setComments('');
    } catch (error) {
      console.error('Feedback submission failed:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: 'Could not submit your feedback. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Was this simplification helpful?</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 focus:outline-none focus:ring-2 focus:ring-ring rounded-md"
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={cn(
                      'w-8 h-8 transition-colors',
                      (hoverRating || rating) >= star
                        ? 'text-yellow-400 fill-yellow-400'
                        : 'text-muted-foreground/50'
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
          <Textarea
            placeholder="Any other comments? (Optional)"
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            aria-label="Feedback comments"
          />
          <Button type="submit" disabled={isSubmitting || rating === 0} className="w-full sm:w-auto">
            <ThumbsUp className="mr-2" />
            Submit Feedback
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

'use client';

import { useState } from 'react';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { cn } from '@/lib/utils';

interface SimplificationControlsProps {
  simplificationLevel: number;
  onSimplificationLevelChange: (value: number) => void;
  literalness: number;
  onLiteralnessChange: (value: number) => void;
}

type Preset = 'easy' | 'summary' | 'literal' | 'custom';

const presets = {
  easy: {
    level: 50,
    literal: 0.5,
    label: 'Easy Read',
    description: 'A balance of simple language and original meaning.',
  },
  summary: {
    level: 85,
    literal: 0.2,
    label: 'Quick Summary',
    description: 'Greatly shortens and simplifies for the main points.',
  },
  literal: {
    level: 15,
    literal: 0.9,
    label: 'Literal Translation',
    description: 'Stays very close to the original text, with minimal rephrasing.',
  },
};

export default function SimplificationControls({
  simplificationLevel,
  onSimplificationLevelChange,
  literalness,
  onLiteralnessChange,
}: SimplificationControlsProps) {
  const [selectedPreset, setSelectedPreset] = useState<Preset>('easy');

  const handlePresetChange = (preset: Preset) => {
    if (preset && preset !== 'custom') {
      setSelectedPreset(preset);
      onSimplificationLevelChange(presets[preset].level);
      onLiteralnessChange(presets[preset].literal);
    }
  };

  const handleSliderChange = (type: 'level' | 'literal', value: number) => {
    setSelectedPreset('custom');
    if (type === 'level') {
      onSimplificationLevelChange(value);
    } else {
      onLiteralnessChange(value);
    }
  };
  
  return (
    <div className="border rounded-lg bg-card">
      <div className="p-4">
        <Label className="font-medium text-base">Choose a Simplification Style</Label>
        <RadioGroup
          value={selectedPreset}
          onValueChange={(value) => handlePresetChange(value as Preset)}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3"
        >
          {(Object.keys(presets) as Array<keyof typeof presets>).map((key) => (
            <div key={key}>
              <RadioGroupItem value={key} id={`preset-${key}`} className="sr-only" />
              <Label
                htmlFor={`preset-${key}`}
                className={cn(
                  'flex flex-col p-3 border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors h-full',
                  selectedPreset === key ? 'bg-accent border-primary ring-2 ring-primary' : 'bg-transparent'
                )}
              >
                <span className="font-semibold text-sm">{presets[key].label}</span>
                <p className="text-xs text-muted-foreground mt-1 font-normal">
                  {presets[key].description}
                </p>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1" className="border-t">
          <AccordionTrigger className="px-4 py-3 text-sm font-medium hover:no-underline data-[state=closed]:text-muted-foreground">
            Customize Style
          </AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 p-4 pt-0">
              <div className="space-y-2">
                <Label htmlFor="simplification-level">Simplification Level</Label>
                <Slider
                  id="simplification-level"
                  min={0}
                  max={100}
                  step={1}
                  value={[simplificationLevel]}
                  onValueChange={(value) => handleSliderChange('level', value[0])}
                  aria-label="Simplification level"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Less Simple</span>
                  <span>More Simple</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="literalness">Literalness</Label>
                <Slider
                  id="literalness"
                  min={0}
                  max={1}
                  step={0.01}
                  value={[literalness]}
                  onValueChange={(value) => handleSliderChange('literal', value[0])}
                  aria-label="Literalness"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Rephrased</span>
                  <span>Literal</span>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useAccessibility } from '@/contexts/accessibility-context';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { SidebarGroup, SidebarGroupLabel } from './ui/sidebar';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { cn } from '@/lib/utils';

type Preset = 'default' | 'focus' | 'compact' | 'custom';

const presets = {
  default: {
    fontSize: 1,
    lineHeight: 1.6,
    label: 'Default',
    description: 'Standard text size and spacing.',
  },
  focus: {
    fontSize: 1.1,
    lineHeight: 1.8,
    label: 'Increased Focus',
    description: 'Larger text and more space for easier reading.',
  },
  compact: {
    fontSize: 0.9,
    lineHeight: 1.4,
    label: 'Compact View',
    description: 'Smaller text to see more content at once.',
  },
};

export default function SettingsPanel() {
  const {
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    isDyslexicFont,
    toggleDyslexicFont,
  } = useAccessibility();
  const [selectedPreset, setSelectedPreset] = useState<Preset>('custom');

  useEffect(() => {
    const foundPreset = (Object.keys(presets) as Array<keyof typeof presets>).find(key => {
        const preset = presets[key];
        // Use approximate comparison for float values
        return Math.abs(preset.fontSize - fontSize) < 0.01 && Math.abs(preset.lineHeight - lineHeight) < 0.01;
    });
    setSelectedPreset(foundPreset || 'custom');
  }, [fontSize, lineHeight]);


  const handlePresetChange = (preset: Preset) => {
    if (preset && preset !== 'custom') {
      setSelectedPreset(preset);
      setFontSize(presets[preset].fontSize);
      setLineHeight(presets[preset].lineHeight);
    }
  };
  
  const handleSliderChange = (type: 'fontSize' | 'lineHeight', value: number) => {
    if (type === 'fontSize') {
      setFontSize(value);
    } else {
      setLineHeight(value);
    }
  };

  return (
    <SidebarGroup>
        <SidebarGroupLabel>Accessibility</SidebarGroupLabel>
        <div className="space-y-4 p-2">
             <div className="border rounded-lg bg-card text-card-foreground">
                <div className="p-4">
                    <Label className="font-medium text-base">Reading Comfort</Label>
                    <RadioGroup
                        value={selectedPreset}
                        onValueChange={(value) => handlePresetChange(value as Preset)}
                        className="grid grid-cols-1 gap-2 mt-3"
                    >
                    {(Object.keys(presets) as Array<keyof typeof presets>).map((key) => (
                        <div key={key}>
                        <RadioGroupItem value={key} id={`preset-accessibility-${key}`} className="sr-only" />
                        <Label
                            htmlFor={`preset-accessibility-${key}`}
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
                        Customize Display
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-6 p-4 pt-0">
                            <div className="space-y-3">
                                <Label htmlFor="font-size-slider">Font Size</Label>
                                <div className="flex items-center gap-4">
                                <span className="text-sm text-muted-foreground">A</span>
                                <Slider
                                    id="font-size-slider"
                                    min={0.8}
                                    max={1.5}
                                    step={0.1}
                                    value={[fontSize]}
                                    onValueChange={(value) => handleSliderChange('fontSize', value[0])}
                                    aria-label="Font size"
                                />
                                <span className="text-xl text-muted-foreground">A</span>
                                </div>
                            </div>
                            <div className="space-y-3">
                                <Label htmlFor="line-height-slider">Line Height</Label>
                                <Slider
                                    id="line-height-slider"
                                    min={1.2}
                                    max={2.2}
                                    step={0.1}
                                    value={[lineHeight]}
                                    onValueChange={(value) => handleSliderChange('lineHeight', value[0])}
                                    aria-label="Line height"
                                />
                            </div>
                        </div>
                    </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
            
            <Separator />

            <div className="flex items-center justify-between p-2">
                <Label htmlFor="dyslexic-font-toggle" className="flex flex-col gap-1">
                    <span>Dyslexia Font</span>
                    <span className="font-normal text-xs text-muted-foreground">
                    Uses a monospace font.
                    </span>
                </Label>
                <Switch
                    id="dyslexic-font-toggle"
                    checked={isDyslexicFont}
                    onCheckedChange={toggleDyslexicFont}
                    aria-label="Toggle dyslexia friendly font"
                />
            </div>
        </div>
    </SidebarGroup>
  );
}

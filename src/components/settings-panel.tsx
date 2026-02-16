'use client';

import { useAccessibility } from '@/contexts/accessibility-context';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { SidebarGroup, SidebarGroupLabel } from './ui/sidebar';

export default function SettingsPanel() {
  const {
    fontSize,
    setFontSize,
    lineHeight,
    setLineHeight,
    isDyslexicFont,
    toggleDyslexicFont,
  } = useAccessibility();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Accessibility</SidebarGroupLabel>
      <div className="space-y-6 p-2">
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
              onValueChange={(value) => setFontSize(value[0])}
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
            onValueChange={(value) => setLineHeight(value[0])}
            aria-label="Line height"
          />
        </div>
        <Separator />
        <div className="flex items-center justify-between">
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

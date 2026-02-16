'use client';

import { Label } from './ui/label';
import { Slider } from './ui/slider';

interface SimplificationControlsProps {
  simplificationLevel: number;
  onSimplificationLevelChange: (value: number) => void;
  literalness: number;
  onLiteralnessChange: (value: number) => void;
}

export default function SimplificationControls({
  simplificationLevel,
  onSimplificationLevelChange,
  literalness,
  onLiteralnessChange,
}: SimplificationControlsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-card">
      <div className="space-y-2">
        <Label htmlFor="simplification-level">Simplification Level</Label>
        <Slider
          id="simplification-level"
          min={0}
          max={100}
          step={1}
          value={[simplificationLevel]}
          onValueChange={(value) => onSimplificationLevelChange(value[0])}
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
          onValueChange={(value) => onLiteralnessChange(value[0])}
          aria-label="Literalness"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Rephrased</span>
          <span>Literal</span>
        </div>
      </div>
    </div>
  );
}


export interface FlashPattern {
  id: string;
  name: string;
  description: string;
  sequence: number[]; // Alternating durations in ms: [on, off, on, off...]
  icon: string;
  color: string;
}

export interface AIPatternResponse {
  name: string;
  description: string;
  sequence: number[];
}

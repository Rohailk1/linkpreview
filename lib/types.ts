export type Condition = 'good' | 'fair' | 'poor' | 'damaged';

export type Inspection = {
  id: string;
  title: string;
  address: string;
  created_at: string;
  updated_at: string;
};

export type InspectionItem = {
  id: string;
  inspection_id: string;
  room: string;
  name: string;
  condition: Condition;
  notes: string;
  photos: string[];
  position: number;
  created_at: string;
  updated_at: string;
};

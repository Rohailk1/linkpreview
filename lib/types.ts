export type Condition = 'good' | 'fair' | 'poor' | 'damaged';

export type InspectionItem = {
  id: string;
  room: string;
  name: string;
  condition: Condition;
  notes: string;
  photos: string[];
  position: number;
  created_at: string;
  updated_at: string;
};

export type Inspection = {
  id: string;
  title: string;
  address: string;
  items: InspectionItem[];
  created_at: string;
  updated_at: string;
};

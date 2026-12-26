export type Hundredths = number; // ex: 500 = 5.00p
export type GradingType = 'points' | 'binary';
export type FinalRounding = 'half_up_if_passed' | 'none';
export type ItemKind = 'required' | 'optional' | 'bonus';
export type EntryStatus = 'pending' | 'submitted' | 'graded';

export interface PoolSpec {
  totalHundredths: Hundredths;
  units: number;
}

export interface GradeItem {
  id: string;
  name: string;
  kind: ItemKind;
  maxHundredths?: Hundredths;
  capHundredths?: Hundredths | null;
  pool?: PoolSpec;
}

export interface GradeGroup {
  id: string;
  name: string;
  capHundredths?: Hundredths | null;
  items: GradeItem[];
}

export interface GateRule {
  id: string;
  label: string;
  scope: 'coursework' | 'group';
  groupId?: string;
  minHundredths: Hundredths;
  blocks: string[]; // itemIds sau groupIds blocate
}

export interface CourseTemplate {
  schemaVersion: '0.1.0';
  code: string;
  title: string;
  credits: number;
  gradingType: GradingType;
  includeInAverage: boolean;
  passThresholdHundredths: Hundredths;
  totalCapHundredths?: Hundredths | null;
  finalRounding: FinalRounding;
  gates: GateRule[];
  groups: GradeGroup[];
}

export interface GradeEntry {
  itemId: string;
  status: EntryStatus;
  scoreHundredths?: Hundredths;
  unitsCompleted?: number; // pentru pool items
  binaryPassed?: boolean; // pentru binary courses
  dueDate?: string; // ISO date
}

export interface GateEvaluation {
  gateId: string;
  passed: boolean;
  currentHundredths: Hundredths;
  requiredHundredths: Hundredths;
}

export interface ItemEvaluation {
  itemId: string;
  /** Valoarea după clamp la maxim (sau calculul pool-ului), înainte de cap. */
  rawHundredths: Hundredths;
  /** Valoarea după cap-ul itemului; 0 dacă itemul e blocat de un gate picat. */
  effectiveHundredths: Hundredths;
  blocked: boolean;
}

export interface GroupEvaluation {
  groupId: string;
  /** Suma valorilor efective ale itemilor, înainte de cap-ul grupului. */
  rawHundredths: Hundredths;
  cappedHundredths: Hundredths;
  items: ItemEvaluation[];
}

// Serializabil (fără funcții), ca să poată intra în UserSnapshot.
export interface CourseEvaluation {
  courseCode: string;
  gradingType: GradingType;
  /** Suma grupurilor (după cap-urile de item/grup și gate-uri), înainte de cap-ul total. */
  rawHundredths: Hundredths;
  cappedHundredths: Hundredths;
  /** Nota finală după `finalRounding` (ex. 550 -> 600 dacă a promovat). */
  finalHundredths: Hundredths;
  passed: boolean;
  displayedGradeText: string;
  gates: GateEvaluation[];
  groups: GroupEvaluation[];
  blockedIds: string[];
}

export interface RemainingToTarget {
  feasible: boolean;
  neededHundredths: Hundredths;
  maxReachableHundredths: Hundredths;
  /** Coduri: `gate_unreachable:<gateId>`, `max_reachable:<h>`, `binary_failed:<itemId>`. */
  blockingReasons: string[];
}

/** Suprascriere What-If: doar itemId e obligatoriu, restul câmpurilor se suprapun peste intrarea reală. */
export type WhatIfOverride = Pick<GradeEntry, 'itemId'> & Partial<GradeEntry>;
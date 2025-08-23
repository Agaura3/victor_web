import { VisitPurpose } from '../pages/dashboard/visitor.interface';

export interface PurposeOption {
  label: string;
  value: VisitPurpose;
}

export const VISIT_PURPOSES: PurposeOption[] = [
  { label: 'Meeting', value: VisitPurpose.Meeting },
  { label: 'Interview', value: VisitPurpose.Interview },
  { label: 'Repair & Maintenance', value: VisitPurpose.Maintenance },
  { label: 'Other', value: VisitPurpose.Other }
];

export const getPurposeLabel = (purpose: VisitPurpose): string => {
  const purposeOption = VISIT_PURPOSES.find(p => p.value === purpose);
  return purposeOption ? purposeOption.label : 'Meeting';
};

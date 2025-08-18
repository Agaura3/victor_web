export enum RegistrationType {
  DirectCheckIn = 1,
  PreRegistration = 2
}

export enum VisitStatus {
  Scheduled = 1,
  CheckedIn = 2,
  Completed = 3,
  Cancelled = 4,
  NoShow = 5
}

export enum VisitPurpose {
  Meeting = 1,
  Interview = 2,
  Maintenance = 3,
  Delivery = 4,
  Other = 5
}

export interface VisitorDetails {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  emailConsent: boolean;
  photoUrl: string | null;
  idProofUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Visitor {
  id: string;
  visitorId: string;
  company: string;
  personToMeet: string;
  purpose: VisitPurpose;
  registrationType: RegistrationType;
  status: VisitStatus;
  scheduledTime: string;
  bookedCheckInTime: string | null;
  bookedCheckOutTime: string | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  location: string | null;
  notes: string | null;
  meetingRoom: string | null;
  durationMinutes: number;
  signature: string | null;
  qrCode: string;
  qrCodeImageBase64: string;
  passNo: string | null;
  createdAt: string;
  updatedAt: string;
  visitor: VisitorDetails;
}

import { Injectable } from '@angular/core';
import { VisitPurpose } from '../pages/dashboard/visitor.interface';

export interface RegistrationData {
  phoneNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  personToMeet: string;
  purposeOfVisit: VisitPurpose;
  photo: string | null;
  photoUrl: string | null;
  registrationType: number;
  otherPurposeOfVisit: string;
  role: string;
  notes: string;
}

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private registrationData: RegistrationData | null = null;

  setRegistrationData(data: RegistrationData) {
    this.registrationData = data;
  }

  getRegistrationData(): RegistrationData | null {
    return this.registrationData;
  }

  clearRegistrationData() {
    this.registrationData = null;
  }
} 
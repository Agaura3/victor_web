import { Injectable } from '@angular/core';

export interface RegistrationData {
  phoneNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  personToMeet: string;
  purposeOfVisit: string;
  photo: string | null;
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
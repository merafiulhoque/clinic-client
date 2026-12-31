export type METHODS = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  method?: METHODS;
  body?: unknown;
  credentials?: RequestCredentials;
  headers?: HeadersInit;
  skipAuth?: boolean;
  clinicId?: number
}



export type DoctorClinic = {
  clinicId: number;
  clinicName: string;
  clinicLocation: string;
};

export type DoctorListItem = {
  doctorId: number;
  fullName: string;
  clinics: DoctorClinic[];
};


export enum Role  {
  OWNER="OWNER",
  MANAGER="MANAGER"
}

export type Weekday = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";

export type PublicSchedule = {
  scheduleId: number;
  doctorClinicId: number;
  dayOfWeek: Weekday;
  startTime: number; // Integer (minutes from midnight)
  endTime: number;   // Integer (minutes from midnight)
};


export type ClinicStats = {
  totalDoctors: number;
  totalMember: number;
  totalPatient: number;
};


export enum AppointmentStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED"
};

export interface AppointmentItem {
  appointmentId: number;
  patientName: string;
  appointmentDate: string; // ISO string from JSON
  appointmentTime: number; // minutes from midnight
  appointmentStatus: AppointmentStatus;
  doctorName: string;
}

export type ViewAppointmentParams =
  | { type: "today"; page: number; limit: number }
  | { type: "all"; page: number; limit: number }
  | { type: "range"; from: string; to: string; page: number; limit: number };

export interface TodayScheduleItem {
  id: number;
  firstName: string;
  middleName: string;
  lastName: string;
  qualification: string;
  startTime: number;
  endTime: number;
  lastAppointmentEnd: number | null;
}


export interface WalkinBookingResult {
  patientName: string;
  doctorName: string;
  clinicName: string;
  clinicLocation: string;
  appointmentDate: string;
  appointmentTime: string;
  AppointmentStatus: AppointmentStatus;
}

export interface PatientLookupItem {
  patientName: string;
  patientPhone: string;
}

export interface PatientLookupParams {
  patientName?: string;
  patientPhone?: string;
}

export type AppointmentInfo = {
  appointmentId: number;
  patientName: string;
  doctorName: string;
  clinicName: string;
  clinicLocation: string;
  appointmentDate: string;
  appointmentTime: string;
  AppointmentStatus: AppointmentStatus;
  doctorFees: number;
  registrationFees: number;
};


export type DoctorLookupResult = {
  doctorId: number;
  doctorName: string;
  doctorQualification: string;
};


export type PublicSlot = {
  scheduleId: number;
  availableTime: number; // minutes from midnight
};


export type PublicDoctorClinic = {
  doctorClinicId: number;
  clinicId: number;
  clinicName: string;
  clinicLocation: string;
  fees: number;
};

export type PublicDoctor = {
  doctorId: number;
  doctorName: string;
  doctorQualification: string | null;
  doctorAdditionalQualification: string | null;
  doctorSpecialization: string | null;
  doctorClinics: PublicDoctorClinic[];
};

export enum PaymentType {
  REGISTRATION_FEE="REGISTRATION_FEE",
  DOCTOR_CUM_REGISTRATION_FEE="DOCTOR_CUM_REGISTRATION_FEE"
}

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string | null;
  status: string;
  attempts: number;
  created_at: number;
}


export interface ConfirmedAppointmentCardProps {
  appointment: AppointmentInfo;
  paymentChoice?: PaymentType; // <-- Changed this
  amountPaid?: number;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  backHref?: string;
  backLabel?: string;
}

export interface ViewAppointments  {
  appointmentDate: Date;
  bookedOn: Date;
  appointmentId: number;
  doctorName: string;
}


export type ViewAppointmentStatusType = {
  patientName: string;
  patientPhone: string;
  appointmentDate: Date;
  appointmentTime: string;
  isInQueue: boolean;
  doctorName: string;
  doctorQualification: string;
  doctorAdditionalQualification: string | null;
  doctorRegistrationNo: string;
  doctorExperience: string | null;
  doctorSpecialization: string | null;
  paymentId: string | null;
  paymentDate: Date | null;
  paymentStatus: PaymentStatus;
  paymentMode: PaymentMode;
  paymentType: PaymentType;
  paymentAmount: number;
}

export enum PaymentStatus {
  CREATED= 'CREATED',
  PENDING="PENDING",
  SUCCESS= 'SUCCESS',
}

export enum PaymentMode {
  CASH="CASH",
  UPI="UPI"
}

export type AppointmentOtpResponse = {
  otp: string;
  validFor: number;
  uuid: string;
};

export enum BookingPaymentStatus {
  UNPAID = "UNPAID", // totally not paid
  PARTIAL = "PARTIAL", // only reg fees paid
  PAID = "PAID" ,// reg fee plus doctor fees both paid
}

export interface DoctorInfo {
  name: string;
  qualification: string;
  additionalQualification: string | null;
  experience: string | null;
  specialization: string | null;
}


export interface DoctorScheduleItem {
  doctorScheduleId: number;
  startTime: number;
  endTime: number;
  doctorClinicId: number;
  doctorInfo: DoctorInfo
}

export interface PatientQueueItem {
  patientName: string;
  patientPhone: string;
  startTime: number;
  status: AppointmentStatus;
  bookingPaymentStatus: BookingPaymentStatus;
  id: number;
  isInQueue: boolean;
}

export type ScheduleFormValues = {
    dayOfWeek: Weekday;
    startTimeStr: string;
    endTimeStr: string;
};

export type GetCollectableAmountResponse = {
  registrationFees: number,
  doctorFees: number,
  bookingPaymentStatus: BookingPaymentStatus
}


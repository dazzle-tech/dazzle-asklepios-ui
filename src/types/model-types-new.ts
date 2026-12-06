/* =========================
 *  Core User & Auth Models
 * ========================= */

export interface ApUser {
  id?: number;
  login: string;
  passwordHash: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  imageUrl?: string | null;
  activated: boolean;
  langKey?: string | null;
  resetKey?: string | null;
  createdBy: string;
  createdDate?: Date | null;
  resetDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  phoneNumber?: string | null;
  birthDate?: Date | null;
  gender?: string | null;
  jobDescription?: string | null;
  jobRole?: string | null;
  admin?: boolean;
  hasResetKey?: boolean;
  allowOngoingVisit: boolean;
  canUnDischargeUrgentCare: boolean;
  canUnCompleteEncounter: boolean;
  canReturnClaimForResubmit: boolean;
  canCancelServiceBeforeInvoice: boolean;
  canEditSubmittedPrescription: boolean;
  canCollectZeroPayment: boolean;
  canSettleClaimAccount: boolean;
}


export interface Candidate {
  id?: number;
  rule?: string;
  fields?: Record<string, boolean>;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
  isActive?: boolean;
}

/* =========================
 *  Organization / Setup
 * ========================= */

export interface Department {
  id: number;
  facilityId: string;
  name: string;
  createdBy: string;
  createdDate: number;
  lastModifiedBy: string;
  lastModifiedDate: number;
  departmentType: string;
  appointable: boolean;
  departmentCode: string;
  phoneNumber: string;
  email: string;
  encounterType: string;
  isActive: boolean;
  hasMedicalSheets: boolean;
  hasNurseMedicalSheets: boolean;
  teleconsultationEnabled: boolean;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
  parallelCapacityEnabled: boolean,
  requirePractitioner: boolean,
  requireBilling: boolean,
  requirePreAssessment: boolean,
  assignPractitionerOnVisitStart: boolean,
  ageSpecific: boolean;
  fromAge?: number | null;
  fromAgeUnit?: string | null;
  toAge?: number | null;
  toAgeUnit?: string | null;
  workingDays?: OrganizationWorkingDay[];
}

export interface DepartmentResponseVM {
  id: number;
  facilityId: number | null;
  name: string;
  departmentType?: string | null;
  appointable?: boolean | null;
  departmentCode?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  encounterType?: string | null;
  isActive?: boolean | null;
  hasMedicalSheets?: boolean | null;
  hasNurseMedicalSheets?: boolean | null;
  teleconsultationEnabled?: boolean | null;
  parallelCapacityEnabled?: boolean | null;
  parallelCapacityValue?: number | null;
  defaultDurationMinutes?: number | null;
  defaultBufferBeforeMinutes?: number | null;
  defaultBufferAfterMinutes?: number | null;
  requirePractitioner?: boolean | null;
  requireBilling?: boolean | null;
  requirePreAssessment?: boolean | null;
  assignPractitionerOnVisitStart?: boolean | null;
  ageSpecific?: boolean | null;
  fromAge?: number | null;
  fromAgeUnit?: string | null;
  toAge?: number | null;
  toAgeUnit?: string | null;
  workingDays?: OrganizationWorkingDay[] | null;
}

export interface Facility {
  id?: string;
  name?: string;
  code?: string;
  emailAddress?: string;
  phone1?: string;
  phone2?: string;
  fax?: string;
  addressId?: string;
  type: string;
  defaultCurrency: string;
  isActive?: boolean;
  ruleId?: number;
  workingDays?: OrganizationWorkingDay[];
  timeZone?: string;
  defaultLabDepartmentId?: number | null;
  defaultRadDepartmentId?: number | null;
  defaultTeleConsultationDepartmentId?: number | null;
  defaultLabDepartmentName?: string | null;
  defaultRadDepartmentName?: string | null;
  defaultTeleConsultationDepartmentName?: string | null;
  approvingDiagnosticTestSettlePayment?: boolean;
  /** The facility invoices its settled insurance claims to ZATCA. */
  zatcaLicensed?: boolean;
  countryId?: number | null;
  countryName?: string | null;
  districtId?: number | null;
  districtName?: string | null;
  streetAddress?: string | null;
  postalCode?: string | null;
  defaultPhoneCountry?: string | null;
  facilityAddress?: string | null;
}

export interface CreateFacility {
  name?: string;
  code?: string;
  emailAddress?: string;
  phone1?: string;
  phone2?: string;
  fax?: string;
  addressId?: string;
  type: string;
  defaultCurrency: string;
  isActive?: boolean;
  workingDays?: OrganizationWorkingDay[];
  timeZone?: string;
  defaultLabDepartmentId?: number | null;
  defaultRadDepartmentId?: number | null;
  defaultTeleConsultationDepartmentId?: number | null;
  approvingDiagnosticTestSettlePayment?: boolean;
  /** The facility invoices its settled insurance claims to ZATCA. */
  zatcaLicensed?: boolean;
  countryId?: number | null;
  districtId?: number | null;
  streetAddress?: string | null;
  postalCode?: string | null;
  defaultPhoneCountry?: string | null;
}

export interface Role {
  id?: string;
  name?: string;
  type?: string;
  facilityId?: string;
}

export interface UserRole {
  roleId?: string;
  userId?: string;
}

export interface UserDepartment {
  id?: number;
  userId: number;
  facilityId?: string | null;
  departmentId: number;
  isActive?: boolean;
  isDefault?: boolean;
  departmentName?: string | null;
  departmentType?: string | null;
  facilityName?: string | null;
}

export interface UserDepartmentResponseVM {
  id: number | null;
  userId: number | null;
  facilityId: number | null;
  facilityName: string | null;
  departmentId: number | null;
  departmentName: string | null;
  isActive?: boolean | null;
  isDefault?: boolean | null;
}

export interface UserBookableDepartment {
  id?: number;
  userId: number;
  departmentId: number;
  facilityId?: number;
  isActive?: boolean;
}

export interface UserBookableDepartmentCreateVM {
  userId: number;
  departmentId: number;
}

export interface UserBookableDepartmentResponseVM {
  id: number | null;
  userId: number | null;
  facilityId: number | null;
  facilityName: string | null;
  departmentId: number | null;
  departmentName: string | null;
}

/* =========================
 *  Master Data: Services & Catalog
 * ========================= */

export interface Service {
  id?: number;
  name: string;
  abbreviation?: string | null;
  code: string;
  category?: string | null;
  price?: number | null;
  currency: string | null;
  appointable?: boolean;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  facilityId?: number;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
  billingRuleId?: number | null,
}

export interface ServiceItem {
  id?: number;
  type: string; // @Enumerated(EnumType.STRING)
  sourceId: number; // FK to the source entity (e.g., Department id)
  specialty?: string | null; // sub-specialty LOV key (required for DEPARTMENTS)
  serviceId?: number | null; // ManyToOne -> Service (nullable on the wire)
  createdBy: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  isActive: boolean;
}

/** Create payload (POST /api/setup/service-items) */
export interface ServiceItemCreate {
  type: string;
  sourceId: number;
  specialty?: string | null;
  serviceId: number; // required by backend create
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  isActive?: boolean | null;
}

/** Update payload (PUT /api/setup/service-items/{id}) */
export interface ServiceItemUpdate {
  id: number;
  type?: string | null;
  sourceId?: number | null;
  specialty?: string | null;
  serviceId: number; // required by backend update
  isActive?: boolean | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface ProcedureItem {
  id?: number;
  type: string; // @Enumerated(EnumType.STRING) -> ProcedureItemsType
  sourceId: number; // FK to the source entity (e.g., Department id)
  specialty?: string | null; // sub-specialty LOV key (required for DEPARTMENTS)
  procedureId?: number | null;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  isActive: boolean;
}

/** Create payload (POST /api/setup/procedure-items) */
export interface ProcedureItemCreate {
  type: string;
  sourceId: number;
  specialty?: string | null;
  procedureId: number;
  isActive?: boolean | null;
}

/** Update payload (PUT /api/setup/procedure-items/{id}) */
export interface ProcedureItemUpdate {
  id: number;
  type: string;
  sourceId: number;
  specialty?: string | null;
  procedureId: number;
  isActive: boolean;
}

export type CatalogResponseVM = {
  id: number;
  name: string;
  description?: string | null;
  type: string;
  appointable?: boolean;
  departmentId: number;
  departmentName?: string | null;
  facilityId: number;
  facilityName: string | null;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
};

/* =========================
 *  Localization
 * ========================= */

export interface Language {
  id: number;
  langKey: string;
  langName: string;
  direction: string;
  details?: string | null;
}

export interface LanguageTranslation {
  id: number;
  langKey: string;
  translationKey: string;
  translationText?: string;
  verified: boolean;
  translated: boolean;
}

/* =========================
 *  Age Group / Visit Duration
 * ========================= */

export interface AgeGroup {
  id?: number;
  ageGroup: string | null;
  fromAge: number | null;
  toAge: number | null;
  fromAgeUnit: string | null;
  toAgeUnit: string | null;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  facilityId?: number; // FK
}

export interface VisitDuration {
  id?: number;
  visitType: string | null;
  durationInMinutes: number | null;
  resourceSpecific?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

/* =========================
 *  Availability Templates
 * ========================= */

export interface AvailabilityTemplateWorkingDay {
  dayOfWeek: number | string;
  isWorking: boolean;
}

export interface AvailabilityTemplateAllowedServiceDTO {
  id?: number | null;
  service: string | null;
}

export interface AvailabilityTemplateAllowedServiceResponseVM {
  id?: number | null;
  service?: string | null;
}

export interface AvailabilityTemplateIntervalResponseVM {
  id?: number | null;
  templateId?: number | null;
  dayOfWeek?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  slotStrategy?: string | null;
  slotDurationMinutes?: number | null;
  allowedServices?: AvailabilityTemplateAllowedServiceResponseVM[] | null;
}

export interface AvailabilityTemplateIntervalCreateDTO {
  templateId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotStrategy: string;
  slotDurationMinutes: number;
  allowedServices?: AvailabilityTemplateAllowedServiceDTO[] | null;
}

export interface AvailabilityTemplateIntervalUpdateDTO {
  id: number;
  dayOfWeek?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  slotStrategy?: string | null;
  slotDurationMinutes?: number | null;
  allowedServices?: AvailabilityTemplateAllowedServiceDTO[] | null;
}

export interface AvailabilityTemplateIntervalBreakCreateDTO {
  intervalId: number;
  startTime: string;
  endTime: string;
}

export interface AvailabilityTemplateIntervalBreakResponseVM {
  id?: number | null;
  intervalId?: number | null;
  templateId?: number | null;
  startTime?: string | null;
  endTime?: string | null;
}

export interface AvailabilityTemplateResponseVM {
  id: number;
  facilityId: number;
  departmentId: number;
  resourceId: number;
  templateName: string;
  templateType: string;
  templateColor?: string | null;
  status?: string;
  versionNo?: number | null;
  copyFromTemplateId?: number | null;
  parentTemplateId?: number | null;
  durationMinutes?: number | null;
  defaultBufferBeforeMinutes?: number | null;
  defaultBufferAfterMinutes?: number | null;
  parallelCapacityValue?: number | null;
  defaultServiceId?: number | null;
  numberOfResourcesExpected?: number | null;
  requirePractitioner?: boolean | null;
  defaultPractitionerId?: number | null;
  requireBilling?: boolean | null;
  requirePreAssessment?: boolean | null;
  allowPatientPortalBooking?: boolean | null;
  allowWalkInBooking?: boolean | null;
  requireConfirmation?: boolean | null;
  financialDetails?: string | null;
  workingDays?: AvailabilityTemplateWorkingDay[] | null;
  intervals?: any[] | null;
  allowedServices?: AvailabilityTemplateAllowedServiceDTO[] | null;
  isActive: boolean;
}

export interface AvailabilityTemplateCreateDTO {
  facilityId: number;
  departmentId: number;
  templateName: string;
  templateType: string;
  resourceId: number;
  templateColor?: string | null;
  status?: string;
  versionNo?: number | null;
  copyFromTemplateId?: number | null;
  parentTemplateId?: number | null;
  durationMinutes?: number | null;
  defaultBufferBeforeMinutes: number;
  defaultBufferAfterMinutes: number;
  parallelCapacityValue: number;
  defaultServiceId?: number | null;
  numberOfResourcesExpected?: number | null;
  requirePractitioner: boolean;
  defaultPractitionerId?: number | null;
  requireBilling: boolean;
  requirePreAssessment: boolean;
  allowPatientPortalBooking: boolean;
  allowWalkInBooking: boolean;
  requireConfirmation: boolean;
  financialDetails?: string;
  isActive: boolean;
  workingDays?: AvailabilityTemplateWorkingDay[] | null;
  allowedServices?: AvailabilityTemplateAllowedServiceDTO[] | null;

}

export interface AvailabilityTemplateUpdateDTO extends AvailabilityTemplateCreateDTO {
  id: number;
}

export interface AvailabilityGenerationBatchApplyDTO {
  templateId: number;
  startDate: Date;
  endDate: Date;
  deferred: boolean;
  deferredAt?: string | null;
  scope: string;
  holidayHandlingMode?: string | null;
  policyAssignmentIds?: number[];

}

export interface ApplyAvailabilityTemplateResponseVM {
  batchId?: number | null;
  templateId?: number | null;
  scope?: string | null;
  applyStartDateTime?: string | null;
  applyEndDateTime?: string | null;
  totalSlots?: number | null;
  dailyAvg?: number | null;
  executionStatus?: string | null;
  message?: string | null;
  holidayHandlingMode?: string | null;
}

export interface AvailabilityGenerationBatch {
  id: number;
  templateId?: number | null;
  holidayHandlingMode?: string | null;
  scope?: string | null;
  applyStartDateTime?: string | null;
  applyEndDateTime?: string | null;
  totalSlots?: number | null;
  dailyAvg?: number | null;
  executionStatus?: string | null;
  createdDate?: string | null;
  lastModifiedDate?: string | null;
}

/** PUT `/availability-generation-batches/{batchId}/cancel-upcoming-available-slots` */
export interface CancelUpcomingAvailableSlotsDTO {
  cancelReason: string;
}

export interface CancelUpcomingAvailableSlotsResponseVM {
  batchId?: number | null;
  cancelledCount?: number | null;
  message?: string | null;
}

/* =========================
 *  Appointments From Template
 * ========================= */

export type AppointmentStatus = string;
export type BookingMode = string;
export type TemplateType = string;
export type EncounterReason = string;
export type EncounterPriority = string;

export interface AppointmentFromTemplate {
  id?: number | null;
  patientId?: number | null;
  availabilityTemplateId?: number | null;
  requireConfirmation?: boolean | null;
  requirePractitioner?: boolean | null;
  encounterReason?: EncounterReason | null;
  status?: AppointmentStatus | null;
  appointmentDateTime?: string | null;
  durationMinutes?: number | null;
}

export interface AppointmentFromTemplateBookPatientDTO {
  id: number;
  patientId: number;
  defaultService?: number | null;
  defaultPractitioner?: number | null;
  reason?: string | null;
  status?: AppointmentStatus | null;
  note?: string | null;
  originType?: string | null;
  originName?: string | null;
  service?: string | null;
  priority?: string | null;
  followUpEncounterId?: number | null;
}

export interface AppointmentFromTemplateQuickAppointmentDTO {
  facilityId: number;
  departmentId: number;
  resourceType: TemplateType;
  resourceId: number;
  patientId: number;
  service: EncounterReason;
  priority: string;
  defaultServiceId?: number | null;
  defaultPractitionerId?: number | null;
  reason?: string | null;
  note?: string | null;
  followUpEncounterId?: number | null;
  originType?: string | null;
  originName?: string | null;
  promotionName?: string | null;
  promotionCode?: string | null;
}

export interface AppointmentFromTemplateQuickAppointmentResponseVM {
  appointmentFromTemplate: AppointmentFromTemplate;
  encounter: PatientEncounter;
}

export interface AppointmentFromTemplateCancelDTO {
  id: number;
  cancelReason: string;
}

export interface AppointmentFromTemplateNoShowDTO {
  id: number;
  noShowReason: string;
}

export interface AppointmentFromTemplateRescheduleDTO {
  oldAppointmentId: number;
  newAppointmentId: number;
  rescheduleReason: string;
}

export interface DiagnosticTestAppointmentRescheduleDTO {
  orderTestId: number;
  newAppointmentId: number;
  rescheduleReason: string;
}

export interface AppointmentSearchFilterMultiDepartmentDTO {
  facility?: number | null;
  departmentIds?: number[] | null;
  resourceType?: TemplateType | null;
  resourceId?: number | null;
  status?: AppointmentStatus[] | null;
  bookingMode?: BookingMode[] | null;
  patientId?: number | null;
  startDate?: Date | null;
  endDate?: Date | null; 
}

/** @deprecated Use AppointmentSearchFilterMultiDepartmentDTO */
export type AppointmentFromTemplateSearchFilterDTO = AppointmentSearchFilterMultiDepartmentDTO;

/** GET `/appointments/bulk-reschedule/preview/{batchId}` — BulkReschedulePreviewVM */
export interface BulkReschedulePreviewVM {
  affectedAppointmentCount?: number | null;
}

/** POST `/appointments/bulk-reschedule` — BulkAppointmentRescheduleDTO */
export interface BulkAppointmentRescheduleDTO {
  originalAvailabilityGenerationBatchId: number;
  replacementAvailabilityGenerationBatchId: number;
}

/** POST `/appointments/bulk-reschedule` — BulkAppointmentRescheduleResponseVM */
export interface BulkAppointmentRescheduleResponseVM {
  success: boolean;
  /** When mapping fails, backend may return ids that could not be matched to replacement slots */
  unmatchedAppointmentIds?: number[] | null;
  unmatchedOldAppointmentIds?: number[] | null;
  message?: string | null;
}

/** GET `/appointments/transfer/sources|targets` — AppointmentTransferVM */
export interface AppointmentTransferVM {
  id: number;
  patientId: number;
  patientName: string;
  medicalRecordNumber: string;
  departmentId: number;
  departmentName: string;
  practitionerId: number;
  practitionerName: string;
  resourceType: TemplateType;
  resourceId: number;
  startDatetime: string;
  endDatetime: string;
  status: AppointmentStatus;
  bookingMode: BookingMode;
}

/** POST `/appointments/bulk-transfer` — AppointmentTransferMappingDTO */
export interface AppointmentTransferMappingDTO {
  oldAppointmentId: number;
  newAppointmentId: number;
}

/** POST `/appointments/bulk-transfer` — BulkAppointmentTransferDTO */
export interface BulkAppointmentTransferDTO {
  transfers: AppointmentTransferMappingDTO[];
}

/** POST `/appointments/bulk-transfer` — BulkAppointmentTransferResponseVM */
export interface BulkAppointmentTransferResponseVM {
  success: boolean;
  message: string;
  transferredCount: number;
  oldAppointmentIds: number[];
  newAppointmentIds: number[];
}

export type AppointmentRequestStatus = string;

export interface AppointmentRequestResponseVM {
  id?: number | null;

  patientId?: number | null;
  patientName?: string | null;
  patientMrn?: string | null;

  facilityId?: number | null;
  facilityName?: string | null;

  departmentId?: number | null;
  departmentName?: string | null;

  sourceEncounterId?: number | null;
  appointmentId?: number | null;

  requestedResourceType?: TemplateType | null;
  requestedResourceId?: number | null;

  priority?: EncounterPriority | null;
  reason?: string | null;
  note?: string | null;

  status?: AppointmentRequestStatus | null;


  cancelledAt?: string | null;
  cancelReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  preferredDate?: string | null;
  preferredStartTime?: string | null;
  preferredEndTime?: string | null;
  recurring?: boolean | null;
  recurrenceDays?: string | null;
  recurrenceStartDate?: string | null;
  recurrencePeriod?: number | null;
  recurrenceUnit?: string | null;
}

export interface AppointmentRequestCreateDTO {
  patientId: number;
  facilityId: number;
  departmentId: number;
  sourceEncounterId: number;

  requestedResourceType?: TemplateType | null;
  requestedResourceId?: number | null;

  priority: EncounterPriority;
  reason?: string | null;
  note?: string | null;
  preferredDate?: string | null;
}

export interface AppointmentRequestUpdateDTO {
  id: number;
  patientId: number;
  facilityId: number;
  departmentId: number;
  sourceEncounterId: number;

  appointmentId?: number | null;
  requestedResourceType?: TemplateType | null;
  requestedResourceId?: number | null;

  priority: EncounterPriority;
  reason?: string | null;
  note?: string | null;
  status: AppointmentRequestStatus;
  cancelReason?: string | null;
}

export interface AppointmentRequestCancelDTO {
  cancelReason: string;
}

/* =========================
 *  Appointment Waiting List
 * ========================= */

export type WaitingListPriority = string;
export type WaitingListStatus = string;

export interface AppointmentWaitingListVM {
  id?: number | null;
  patientId?: number | null;
  patientName?: string | null;
  patientMrn?: string | null;
  departmentId?: number | null;
  serviceId?: number | null;
  practitionerId?: number | null;
  priority?: WaitingListPriority | null;
  status?: WaitingListStatus | null;
  preferredDate?: string | null;
  expectedDurationMinutes?: number | null;
  reason?: string | null;
  notes?: string | null;
  bookingGroupId?: number | null;
  bookedAt?: string | null;
  createdDate?: string | null;
}

export interface AppointmentWaitingListCreateDTO {
  patientId: number;
  facilityId: number;
  departmentId: number;
  serviceId?: number | null;
  practitionerId?: number | null;
  priority?: WaitingListPriority | null;
  preferredDate?: string | null;
  expectedDurationMinutes: number;
  reason?: string | null;
  notes?: string | null;
}

export interface AppointmentWaitingListBookDTO {
  appointmentIds: number[];
  notes?: string | null;
}

export interface AppointmentWaitingListRemoveDTO {
  reason: string;
}

export type WaitingListBookingMode = string;

export interface WaitingListAvailableSlotVM {
  appointmentId?: number | null;
  startDatetime?: string | null;
  endDatetime?: string | null;
  status?: string | null;
  bookingMode?: WaitingListBookingMode | null;
  practitionerId?: number | null;
  serviceId?: number | null;
}

export interface WaitingListAvailableSlotsByBookingModeVM {
  SLOT?: WaitingListAvailableSlotVM[] | null;
  BUFFER?: WaitingListAvailableSlotVM[] | null;
}

/* =========================
 *  Clinical Staff / Practitioner
 * ========================= */

export interface Practitioner {
  id?: number;
  facilityId: number;
  firstName: string;
  lastName: string;
  email?: string | null;
  phoneNumber?: string | null;
  specialty: string;
  subSpecialty?: string | null;
  defaultMedicalLicense?: string | null;
  secondaryMedicalLicense?: string | null;
  educationalLevel?: string | null;
  appointable?: boolean;
  userId: number;
  defaultLicenseValidUntil?: string | null;
  secondaryLicenseValidUntil?: string | null;
  dateOfBirth?: string | null;
  jobRole?: string | null;
  gender?: string | null;
  isActive?: boolean;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
  workingDays?: OrganizationWorkingDay[];
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  nationalNumber?: string | null;
}

/* =========================
 *  Attachments (Patient / Encounter / Inventory)
 * ========================= */

export interface PatientAttachment {
  id: number;
  patientId: number;
  spaceKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  type?: string;
  details?: string;
  source?: string;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface EncounterAttachment {
  id: number;
  encounterId: number;
  spaceKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  type?: string;
  details?: string;
  source?: string;
  sourceId?: number; // Link to specific order/medication within encounter
  documentDefinitionId?: number | null;
  documentVersionId?: number | null;
  documentDefinition?: {
    id?: number;
    code?: string;
    name?: string;
  } | null;
  documentVersion?: {
    id?: number;
    version?: number;
    fileName?: string;
  } | null;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface InventoryTransferAttachment {
  id: number;
  transactionId: number;
  spaceKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface InventoryTransactionAttachment {
  id: number;
  transactionId: number;
  spaceKey: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface UploadResponse {
  id: number;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  downloadUrl: string;
}

export interface DownloadTicket {
  url: string;
  expiresInSeconds: number;
}

export interface UploadPatientAttachmentParams {
  patientId: number;
  file: File;
  type?: string;
  details?: string;
  source?: string;
}

export interface UploadEncounterAttachmentParams {
  encounterId: number;
  patientId?: number;
  file: File;
  type?: string;
  details?: string;
  source?: string;
  sourceId?: number;
  documentDefinitionId?: number | null;
  documentVersionId?: number | null;
}

export interface UploadInventoryTransferAttachmentParams {
  transactionId: number;
  file: File;
}

export interface UploadInventoryTransactionAttachmentParams {
  transactionId: number;
  file: File;
}

/* =========================
 *  Allergies
 * ========================= */

export interface Allergen {
  id?: number;
  name: string;
  type: string;
  description?: string | null;
  isActive?: boolean;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

/* =========================
 *  Analyzer
 * ========================= */

export interface Analyzer {
  id?: number;
  code: string;
  type: string;
  isActive?: boolean;
  createdBy?: string;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

/* =========================
 *  Procedures / Diagnostics / Lab / Radiology
 * ========================= */

export interface Procedure {
  id?: number;
  name: string;
  code: string;
  categoryType?: string | null;
  isAppointable?: boolean;
  indications?: string | null;
  contraindications?: string | null;
  preparationInstructions?: string | null;
  recoveryNotes?: string | null;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  facilityId?: number;
  currency?: string | null;
  price?: number | null;
  billingRuleId?: number | null;
  relatedSurfaces?: string[];
  /** Dental procedures only: the procedure is for the whole mouth, so no tooth or surface is chosen. */
  appliesToAllTeeth?: boolean;
}
// DiagnosticTest matches the domain entity fields (incl. raw DB strings + transient lists)

export interface DiagnosticTest {
  id?: number;
  type: string;
  name: string;
  shortName:string;
  internalCode: string;
  hl7IntegrationCode:string;
  ageSpecific?: boolean;
  ageGroupList?: string[];
  genderSpecific?: boolean;
  gender?: string;
  specialPopulation?: boolean;
  specialPopulationValues?: string[];
  price?: number;
  currency?: string;
  specialNotes?: string;

  isActive?: boolean;
  appointable?: boolean;

  defaultProfileResultType?: string;
  defaultProfileResultUnit?: string;
  listOfValueId?: string | null;

  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
  modality:string
  billingRuleId?: number | null;
  loincCodeId?: number | null;
  loincCode?: string | null;
  loincDescription?: string | null;
}
export interface DiagnosticOrderTestCollectedSampleDTO {
  orderId: number;
  orderTestId: number;
  unit: string;
  quantity: number | string;
  collectedAt: Date | string;
  expiryDate: Date | string | null;
  sourceOfSample: string | null;

}

export interface DiagnosticOrderTestCollectedSampleBulkSameDTO {
  orderId: number;
  orderTestIds: number[];
  unit: string;
  quantity: number | string;
  collectedAt: Date | string;
  expiryDate: Date | string;
  sourceOfSample: string;
}

export interface DiagnosticOrderTestCollectedSampleResponseVM {
  id: number;
  orderId: number;
  orderTestId: number;
  unit: string;
  quantity: number | string;
  collectedAt: string;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface Laboratory {
  id?: number;
  testId?: number;
  property?: string;
  system?: string;
  scale?: string;
  reagents?: string;
  method?: string;
  testDurationTime?: number;
  timeUnit?: string;
  resultUnit?: string;
  sampleContainer?: string;
  sampleVolume?: number;
  sampleVolumeUnit?: string;
  tubeColor?: string;
  testDescription?: string;
  sampleHandling?: string;
  turnaroundTime?: number;
  turnaroundTimeUnit?: string;
  preparationRequirements?: string;
  medicalIndications?: string;
  associatedRisks?: string;
  testInstructions?: string;
  category?: string;
  tubeType?: string;
  timing?: string;
  analyzerId?: number;
}

export interface DiagnosticTestProfile {
  id?: number;
  testId?: number;
  name?: string;
  resultUnit?: string;
  resultType?: string;
  listOfValueId?: number | null;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface Pathology {
  id?: number;
  testId?: number;
  category?: string;
  specimenType?: string;
  analysisProcedure?: string;
  turnaroundTime?: number;
  timeUnit?: string;
  testDescription?: string;
  sampleHandling?: string;
  medicalIndications?: string;
  criticalValues?: string;
  preparationRequirements?: string;
  associatedRisks?: string;
}

export interface Radiology {
  id?: number;
  testId: number;
  category: string;
  imageDuration?: number | null;
  testInstructions?: string | null;
  medicalIndications?: string | null;
  turnaroundTimeUnit?: string | null;
  turnaroundTime?: number | null;
  associatedRisks?: string | null;
}

export interface MedicationCategory {
  id: number;
  name: string;
}
export interface MedicationCategoryClass {
  id: number;
  name: string;
  medicationCategoriesId: number;
}

/** Active Ingredient */
export interface ActiveIngredient {
  id?: number;
  name: string;
  medicalCategoryId?: number | null;
  drugClassId?: number | null;
  atcCode?: string | null;
  otc?: boolean | null;
  hasSynonyms?: boolean | null;
  antimicrobial?: boolean | null;
  isLookAlikeSoundAlike?: boolean;
  highAlert?: boolean | null;
  abortiveMedication?: boolean | null;
  laborInducingMed?: boolean | null;
  isControlled?: boolean | null;
  controlled?: string | null;
  hasBlackBoxWarning?: boolean | null;
  blackBoxWarning?: string | null;
  isActive?: boolean | null;
  toxicityMaximumDose?: string | null;
  toxicityMaximumDosePerUnit?: string | null;
  toxicityDetails?: string | null;
  mechanismOfAction?: string | null;
  pharmaAbsorption?: string | null;
  pharmaRouteOfElimination?: string | null;
  pharmaVolumeOfDistribution?: string | null;
  pharmaHalfLife?: string | null;
  pharmaProteinBinding?: string | null;
  pharmaClearance?: string | null;
  pharmaMetabolism?: string | null;
  pregnancyCategory?: string | null;
  pregnancyNotes?: string | null;
  lactationRisk?: string | null;
  lactationRiskNotes?: string | null;
  doseAdjustmentRenal?: boolean | null;
  doseAdjustmentRenalOne?: string | null;
  doseAdjustmentRenalTwo?: string | null;
  doseAdjustmentRenalThree?: string | null;
  doseAdjustmentRenalFour?: string | null;
  doseAdjustmentHepatic?: boolean | null;
  doseAdjustmentPugA?: string | null;
  doseAdjustmentPugB?: string | null;
  doseAdjustmentPugC?: string | null;
  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface ActiveIngredientContraindication {
  id?: number;
  activeIngredientId: number;
  icdCodeId: number;
  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface DentalAction {
  id?: number; // Primary key (auto-generated)
  description: string; // Mandatory field
  type: string; // Enum (mandatory)
  imageName?: string | null; // Optional image file name
  isActive?: boolean; // Defaults true
}

/** Dental Chart Setup age-range configuration (setup-service). */
export interface DentalChartAgeRule {
  id?: number | null;
  name: string;
  /** Inclusive lower bound in completed years. */
  ageFrom: number | null;
  /** Exclusive upper bound in completed years; null/empty = open-ended. */
  ageTo?: number | null;
  /** Persisted as ADULT, CHILD, or MIXED. */
  chartType: 'ADULT' | 'CHILD' | 'MIXED' | string | null;
  /** Display numbering only; selection uses stable Tooth1–32 / ToothA–T ids. */
  numberingSystem?: 'UNIVERSAL' | 'FDI' | 'PALMER' | string | null;
  /** Optional custom Tooth Numbering method; null/absent keeps the legacy numberingSystem. */
  numberingMethodId?: number | null;
  /** Stable internal tooth identifiers for this rule's inventory. */
  toothNumbers?: string[] | null;
  isActive?: boolean;
}

/** Dental Tooth Numbering Setup method (setup-service): display labels keyed by stable tooth id. */
export interface DentalToothNumberingMethod {
  id?: number | null;
  name: string;
  description?: string | null;
  /** Tooth1–Tooth32 / ToothA–ToothT -> display label. Display metadata only. */
  toothLabels?: Record<string, string> | null;
  isActive?: boolean;
}

export interface DiagnosticTestNormalRange {
  id?: number;
  testId: number;
  isActive?: boolean;

  gender?: string;
  ageFrom?: number;
  ageFromUnit?: string;
  ageTo?: number;
  ageToUnit?: string;
  condition?: string;

  resultType: string;
  resultText?: string;
  resultLov?: string;
  normalRangeType?: string;

  rangeFrom?: number;
  rangeTo?: number;

  criticalValue?: boolean;
  criticalValueLessThan?: number;
  criticalValueMoreThan?: number;

  profileTestId?: number | null;
  isProfile?: boolean;

  lovKeys?: string[];
}

export interface ProcedureCoding {
  id?: number;
  procedureId?: number | null;
  codeType: string | null;
  codeId: string;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface CodeOption {
  id: number | string;
  code: string;
  description: string;
}

export interface ProcedurePriceList {
  id?: number;
  procedureId?: number | null;
  price: number;
  currency: string;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface DiagnosticTestCoding {
  id?: number;
  procedureId?: number | null;
  codeType: string | null;
  codeId: string;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

/* =========================
 *  Vaccines
 * ========================= */

export interface Vaccine {
  id?: number;
  name: string;
  atcCode?: string | null;
  code?: string | null;
  type: string;
  roa: string;
  siteOfAdministration?: string | null;
  postOpeningDuration?: number | null;
  durationUnit?: string | null;
  numberOfDoses?: string | null;
  indications?: string | null;
  possibleReactions?: string | null;
  contraindicationsAndPrecautions?: string | null;
  storageAndHandling?: string | null;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface VaccineBrand {
  id?: number;
  vaccineId: number;
  name: string;
  /** Item code used in price lists and Waseel SBS mapping */
  code: string;
  manufacture: string;
  volume: number;
  unit: string;
  marketingAuthorizationHolder?: string | null;
  facilityId: number | null;
  price: number | null;
  /** Read-only: always taken from the facility's default currency */
  currency?: string | null;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface VaccineDose {
  id?: number;
  vaccineId: number;
  doseNumber: string;
  fromAge?: number | null;
  toAge?: number | null;
  fromAgeUnit?: string | null;
  toAgeUnit?: string | null;
  isBooster?: boolean;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface BrandMedication {
  id?: number;
  name: string;
  code?: string;
  manufacturer?: string;
  dosageForm: string;
  usageInstructions?: string;
  storageRequirements?: string;
  expiresAfterOpening?: boolean;
  expiresAfterOpeningValue?: number;
  expiresAfterOpeningUnit?: string;
  useSinglePatient?: boolean;
  highCostMedication?: boolean;
  costCategory?: string;
  roa?: string;
  isActive?: boolean;
  uomGroupId?: number;
  uomGroupUnitId?: number;
  hasActiveIngredient?: boolean;
  price: number;
  /** Read-only: always taken from the facility's default currency */
  currency: string;
  billingRuleId?: number | null;
  facilityId?: number | null;
  /** Unit from the selected UOM group that the price is based on */
  priceBaseUomId?: number | null;
  registrationNumber?: string | null;
  integrationCode?: string | null;
  gtinCode?: string | null;
  descriptionCode?: string | null;
  /** Multi-select of MedDistributeArea values (PHARMACY, HOSPITAL) */
  medDistributeArea?: string[];
  localMarket?: boolean;
}

export interface MedicationCategoryClass {
  id: number;
  name: string;
  medicationCategoriesId: number;
}

export interface ActiveIngredientSynonym {
  id?: number;
  dentalActionId: number;
  cdtId: number;
  activeIngredientId: number;
  synonym: string;
}

export interface Pharmaceutical {
  id?: number;
  activeIngredientId: number;
  activeIngredientName?: string;
  pharmaceuticalName: string;
  code?: string;
  billingCode?: string;
  itemDescription?: string;
  secondDescription?: string;
  isActive: boolean;
}

export interface ActiveIngredientIndication {
  id?: number;
  activeIngredientId: number;
  icdCodeId: number;
  dosage?: number | string | null;
  unit?: string | null;
  isOffLabel?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface ActiveIngredientAdverseEffect {
  id?: number;
  activeIngredientId: number;
  strength: number;
  unit: string;
  adverseEffect: string;
}

export interface ActiveIngredientDrugInteraction {
  id?: number;
  activeIngredientId: number;
  interactedIngredientId: number;
  severity: string;
  description?: string | null;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

export interface UOMGroupUnit {
  id?: number;
  uom: string;
  uomOrder: number;
  // uom_group_id: number;
}

export interface UOMGroupRelation {
  id?: number;
  relation: number;
  // uom_group_id: number;
  fromUnitId: number;
  toUnitId: number;
}

export interface ActiveIngredientFoodInteraction {
  id?: number;
  activeIngredientId: number;
  food: string;
  severity: string;
  description?: string | null;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

export interface ActiveIngredientSpecialPopulation {
  id?: number;
  activeIngredientId: number;
  specialPopulation: string;
  considerations?: string | null;
}

export interface CodeOption {
  id: number | string;
  code: string;
  description: string;
}

export interface VaccineDosesInterval {
  id?: number;
  visitType: string | null;
  durationInMinutes: number | null;
  resourceSpecific?: boolean;
  vaccineId: number;
  fromDoseId: number;
  toDoseId: number;
  intervalBetweenDoses: number;
  unit: string | null;
  isActive?: boolean;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

/* =========================
 *  Brand Medications / UOM / Inventory
 * ========================= */

export interface Substitute {
  brandId: number;
  alternativeBrandId: number;
}

export interface prescriptionInstructions {
  id?: number;
  category: string;
  dose: number;
  unit: string;
  rout: string;
  frequency: string;
}

// Shape sent when CREATING a CDT<->DentalAction link (plain id).
export interface CdtDentalAction {
  id?: number;
  dentalActionId: number;
  cdtId: number;
}

// Shape actually RETURNED by GET endpoints (CdtDentalActionResponseVM) -- the setup-service
// controller nests the full CdtCode object under `cdtId`, it is not a plain number here.
export interface CdtDentalActionResponseVM {
  id: number;
  dentalActionId: number;
  cdtId: {
    id: number;
    code?: string;
    description?: string;
    cdtClass?: string;
    isActive?: boolean;
  } | null;
}

export interface BrandMedicationActiveIngredient {
  id: number;
  brandId: number;
  activeIngredientId: number;
  strength: number;
  unit: string;
}

export type CatalogCreateVM = {
  name: string;
  description?: string | null;
  type: string;
  appointable?: boolean;
  facilityId: number;
  departmentId: number;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
};

export type CatalogUpdateVM = {
  name?: string;
  description?: string | null;
  type?: string;
  appointable?: boolean;
  departmentId?: number;
  facilityId: number;
  parallelCapacityValue: number,
  defaultDurationMinutes?: number,
  defaultBufferBeforeMinutes: number,
  defaultBufferAfterMinutes: number,
};

export type CatalogDiagnosticTest = {
  id: number;
  catalogId: number;
  diagnosticTestId: number;
};
export type CatalogAddTestsVM = {
  testIds: number[];
};

export interface uomGroup {
  id?: number;
  description: string;
  name: string;
}

export interface UOMGroupUnit {
  id?: number;
  uom: string;
  uomOrder: number;
}

export interface UOMGroupRelation {
  id?: number;
  relation: number;
  // uom_group_id: number;
  fromUnitId: number;
  toUnitId: number;
}

export interface ActiveIngredientPreRequestedTest {
  id?: number;
  description: string;
  name: string;
  activeIngredientId: number;
  testId: number;
  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface InventoryProduct {
  id?: number;
  name: string;
  type: string;
  code?: string | null;
  barcode?: string | null;
  brandId?: string | null;
  uomGroupId?: string | null;
  baseUom?: number | null;
  dispenseUom?: string | null;
  controlledSubstance?: boolean | null;
  hazardousBiohazardousTag?: string | null;
  allergyRisk?: boolean | null;
  itemAverageCost?: number | null;
  pricePerBaseUom?: string | null;
  warrantyStartDate?: Date | null;
  warrantyEndDate?: Date | null;
  maintenanceSchedule?: number | null;
  maintenanceScheduleType?: string | null;
  criticalEquipment?: boolean | null;
  calibrationRequired?: boolean | null;
  trainingRequired?: boolean | null;
  batchManaged?: boolean | null;
  expiryDateMandatory?: boolean | null;
  reusable?: boolean | null;
  inventoryType?: string | null;
  shelfLife?: number | null;
  shelfLifeUnit?: string | null;
  leadTime?: number | null;
  leadTimeUnit?: string | null;
  erpIntegrationId?: string | null;
  isActive?: boolean | null;
}

/* =========================
 *  Inventory - warehouses (inventory-service /api/inventory)
 * ========================= */

/** Working hours are minutes since midnight (e.g. 08:30 -> 510). */
export interface Warehouse {
  id?: number;
  facilityId: number;
  departmentId?: number | null;
  name: string;
  code: string;
  isDefault?: boolean | null;
  closeWarehouse?: boolean | null;
  locationKey?: string | null;
  capacity?: string | null;
  workingHoursFromTime?: number | null;
  workingHoursToTime?: number | null;
  isActive?: boolean | null;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

export interface WarehouseSearchCriteria {
  facilityId?: number | null;
  departmentId?: number | null;
  name?: string | null;
  code?: string | null;
  isDefault?: boolean | null;
  closeWarehouse?: boolean | null;
  isActive?: boolean | null;
}

export interface WarehouseUser {
  id: number;
  warehouseId: number;
  userId: number;
  createdBy?: string;
  createdDate?: string;
}

/** A product stocked in a warehouse. Quantities are in the product's base UOM. */
export interface WarehouseProduct {
  id: number;
  warehouseId: number;
  productId: number;
  productName?: string | null;
  productCode?: string | null;
  productType?: string | null;
  baseUom?: number | null;
  uomGroupId?: number | null;
  /** LOT / SERIAL; with batchManaged it makes the lot/serial number mandatory on stock moves */
  inventoryType?: 'LOT' | 'SERIAL' | null;
  batchManaged?: boolean | null;
  expiryDateMandatory?: boolean | null;
  quantity: number;
  reOrderQuantity?: number | null;
  miniOrder?: number | null;
  maxOrder?: number | null;
  workingHoursFromTime?: number | null;
  workingHoursToTime?: number | null;
  avgCost?: number | null;
  isActive: boolean;
  belowReorder: boolean;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

/** Create (with productId) / update (with id) payload; quantity and avgCost are owned by stock transactions. */
export interface WarehouseProductPayload {
  id?: number;
  productId?: number | null;
  reOrderQuantity?: number | null;
  miniOrder?: number | null;
  maxOrder?: number | null;
  workingHoursFromTime?: number | null;
  workingHoursToTime?: number | null;
  isActive?: boolean | null;
}

export interface WarehouseProductSearchCriteria {
  warehouseId?: number | null;
  productId?: number | null;
  productName?: string | null;
  productType?: string | null;
  isActive?: boolean | null;
  belowReorder?: boolean | null;
  inStock?: boolean | null;
}

export interface WarehouseProductLot {
  id: number;
  warehouseProductId: number;
  lotSerialNum?: string | null;
  quantity: number;
  expiryDate?: string | null;
  expired: boolean;
  isActive: boolean;
}

/* =========================
 *  Inventory - Stock In / Stock Out
 * ========================= */

export type StockTransactionType = 'STOCK_IN' | 'STOCK_OUT';
export type StockTransactionStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface InventoryTransaction {
  id?: number;
  transNo?: string;
  transType: StockTransactionType | null;
  /** StockInReasons / StockOutReasons name, depending on transType */
  reason: string | null;
  warehouseId: number | null;
  docNum?: string | null;
  vendor?: string | null;
  invoiceNum?: string | null;
  remarks?: string | null;
  status?: StockTransactionStatus;
  approvedBy?: string | null;
  approvedDate?: string | null;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

export interface InventoryTransactionSearchCriteria {
  warehouseId?: number | null;
  transType?: StockTransactionType | null;
  reason?: string | null;
  status?: StockTransactionStatus | null;
  transNo?: string | null;
  vendor?: string | null;
  invoiceNum?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

/** Add / replace a draft line. quantity is in transUomId; unitCost (stock in) is per transUomId. */
export interface TransactionProductPayload {
  productId: number;
  transUomId: number;
  quantity: number;
  lotSerialNumber?: string | null;
  expiryDate?: string | null;
  unitCost?: number | null;
  notes?: string | null;
}

export interface TransactionProduct {
  id: number;
  transactionId: number;
  productId: number;
  productName?: string | null;
  productCode?: string | null;
  baseUom?: number | null;
  uomGroupId?: number | null;
  transUomId: number;
  quantity: number;
  quantityBaseUom?: number | null;
  lotSerialNumber?: string | null;
  expiryDate?: string | null;
  unitCost?: number | null;
  totalCost?: number | null;
  oldAvgCost?: number | null;
  newAvgCost?: number | null;
  isEffectedWarehouse: boolean;
  status?: 'PENDING' | 'APPLIED' | null;
  notes?: string | null;
}

/* =========================
 *  Inventory - transfers between warehouses
 * ========================= */

export type TransferStatus = 'DRAFT' | 'SUBMITTED' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED' | 'CANCELLED';
export type TransferLineStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface InventoryTransfer {
  id?: number;
  transNo?: string;
  reason?: string | null;
  fromWarehouseId: number | null;
  toWarehouseId: number | null;
  note?: string | null;
  status?: TransferStatus;
  approvedBy?: string | null;
  approvedDate?: string | null;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

export interface InventoryTransferSearchCriteria {
  fromWarehouseId?: number | null;
  toWarehouseId?: number | null;
  /** either side */
  warehouseId?: number | null;
  statuses?: TransferStatus[] | null;
  transNo?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}

/** quantityRequested is in transUomId; lotSerialNumber is the source lot */
export interface TransferProductPayload {
  productId: number;
  transUomId: number;
  quantityRequested: number;
  lotSerialNumber?: string | null;
  notes?: string | null;
}

export interface TransferProduct {
  id: number;
  transferId: number;
  productId: number;
  productName?: string | null;
  productCode?: string | null;
  baseUom?: number | null;
  uomGroupId?: number | null;
  transUomId: number;
  quantityRequested: number;
  quantityRequestedBaseUom?: number | null;
  quantityApproved?: number | null;
  quantityApprovedBaseUom?: number | null;
  lotSerialNumber?: string | null;
  isEffectedWarehouse?: boolean | null;
  status: TransferLineStatus;
  rejectedReason?: string | null;
  notes?: string | null;
}

/** One approval batch; quantityApproved (transaction UOM) defaults to the requested quantity. */
export interface TransferDecision {
  approve?: { lineId: number; quantityApproved?: number | null }[];
  reject?: { lineId: number; reason: string }[];
}

/* =========================
 *  Inventory - read-only stock views (/api/inventory/stock). Quantities in base UOM.
 * ========================= */

export type StockStatus = 'AVAILABLE' | 'LOW_STOCK' | 'OUT_OF_STOCK';

export interface StockItem {
  warehouseProductId: number;
  warehouseId: number;
  productId: number;
  name?: string | null;
  code?: string | null;
  type?: string | null;
  inventoryType?: 'LOT' | 'SERIAL' | null;
  baseUom?: number | null;
  uomGroupId?: number | null;
  availableQuantity: number;
  /** requested by pending outgoing transfers */
  reservedQuantity: number;
  reorderPoint?: number | null;
  consumedToday: number;
  avgCost?: number | null;
  lastReplenished?: string | null;
  status: StockStatus;
}

export interface StockSummary {
  warehouseId: number;
  itemCount: number;
  outOfStockCount: number;
  lowStockCount: number;
  stockValue: number;
  expiredLots: number;
  nearExpiryLots: number;
  nearExpiryDays: number;
}

export interface LotStock {
  warehouseProductDetailsId: number;
  warehouseProductId: number;
  productId: number;
  productName?: string | null;
  productCode?: string | null;
  lotSerialNumber?: string | null;
  quantity: number;
  expiryDate?: string | null;
}

export interface ProductUsage {
  productId: number;
  productName?: string | null;
  productCode?: string | null;
  baseUom?: number | null;
  totalQuantity: number;
  quantityPerDay: number;
  days: number;
}

export interface IncomingTransfer {
  transferId: number;
  transNo: string;
  transferStatus: TransferStatus;
  fromWarehouseId: number;
  fromWarehouseName?: string | null;
  lineId: number;
  productId: number;
  productName?: string | null;
  transUomId?: number | null;
  quantityRequested: number;
  quantityRequestedBaseUom?: number | null;
  lotSerialNumber?: string | null;
  requestedDate?: string | null;
}

export interface WarehouseDistribution {
  warehouseProductId: number;
  warehouseId: number;
  warehouseName?: string | null;
  warehouseCode?: string | null;
  departmentId?: number | null;
  quantity: number;
  avgCost?: number | null;
  reorderPoint?: number | null;
  isActive?: boolean | null;
  lastModifiedDate?: string | null;
  status: StockStatus;
}

export interface ProductStockOverview {
  productId: number;
  totalQuantity: number;
  totalValue: number;
  warehouseCount: number;
  warehouses: WarehouseDistribution[];
}

export interface TransactionLogEntry {
  transactionId: number;
  transNo: string;
  transType: StockTransactionType;
  reason?: string | null;
  warehouseId: number;
  warehouseName?: string | null;
  lineId: number;
  transUomId?: number | null;
  quantity: number;
  quantityBaseUom?: number | null;
  lotSerialNumber?: string | null;
  expiryDate?: string | null;
  unitCost?: number | null;
  totalCost?: number | null;
  oldAvgCost?: number | null;
  newAvgCost?: number | null;
  performedBy?: string | null;
  performedDate?: string | null;
}

export interface TransferLogEntry {
  transferId: number;
  transNo: string;
  reason?: string | null;
  transferStatus: TransferStatus;
  fromWarehouseId: number;
  fromWarehouseName?: string | null;
  toWarehouseId: number;
  toWarehouseName?: string | null;
  note?: string | null;
  lineId: number;
  transUomId?: number | null;
  quantityRequested: number;
  quantityApproved?: number | null;
  quantityApprovedBaseUom?: number | null;
  lotSerialNumber?: string | null;
  lineStatus: TransferLineStatus;
  rejectedReason?: string | null;
  initiatedBy?: string | null;
  initiatedDate?: string | null;
  approvedBy?: string | null;
  approvedDate?: string | null;
}

/* =========================
 *  Geography
 * ========================= */

export interface Country {
  id?: number;
  name: string;
  code: string;
  isActive?: boolean;
}

export interface CountryDistrict {
  id?: number;
  countryId: number;
  name: string;
  code: string;
  isActive?: boolean;
}

/* =========================
 *  Patient / Demographics
 * ========================= */

export interface Patient {
  id?: number;
  visitType: null;
  durationInMinutes: null;
  resourceSpecific: false;

  medicalRecordNumber?: string | null;

  firstName: string;
  secondName?: string | null;
  thirdName?: string | null;
  lastName: string;

  sexAtBirth?: string | null;
  dateOfBirth?: Date | null;

  patientClasses?: string | null;
  isPrivatePatient?: boolean | null;

  firstNameSecondaryLang?: string | null;
  secondNameSecondaryLang?: string | null;
  thirdNameSecondaryLang?: string | null;
  lastNameSecondaryLang?: string | null;

  primaryMobileNumber?: string | null;
  receiveSms?: boolean | null;
  secondMobileNumber?: string | null;
  homePhone?: string | null;
  workPhone?: string | null;
  email?: string | null;
  receiveEmail?: boolean | null;
  preferredWayOfContact?: string | null;

  preferredLanguage?: string | null;
  emergencyContactName?: string | null;
  emergencyContactRelation?: string | null;
  emergencyContactPhone?: string | null;

  role?: string | null;
  maritalStatus?: string | null;
  nationality?: string | null;
  religion?: string | null;
  ethnicity?: string | null;
  occupation?: string | null;
  responsibleParty?: string | null;
  educationalLevel?: string | null;

  previousId?: string | null;
  archivingNumber?: string | null;

  details?: string | null;
  isUnknown?: boolean | null;

  isCchiPatient?: boolean | null;
  documentId?: string | null;
  isCitizen?: boolean | null;

  isVerified?: boolean | null;
  isCompletedPatient?: boolean | null;
  securityAccessLevel?: string | null;
  bloodGroup?: string | null;
  patientConditions?: string | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
  patientStatus?: string | null;
  mergedIntoPatientId?: number | null;
  mergedAt?: Date | null;
  mergedBy?: string | null;
}

export interface SimpleCountry {
  id: number;
  name: string;
  code: string;
}

export interface SimpleDistrict {
  id: number;
  name: string;
  code: string;
}

export interface SimpleCommunity {
  id: number;
  name: string;
}

export interface SimpleArea {
  id: number;
  name: string;
}

export interface AddressLocation {
  country: SimpleCountry | null;
  district: SimpleDistrict | null;
  community: SimpleCommunity | null;
  area: SimpleArea | null;
}

export interface Address {
  id?: number;
  patientId: number;

  locationJson: AddressLocation;

  streetName?: string | null;
  houseApartmentNumber?: string | null;
  postalZipCode?: string | null;
  additionalAddressLine?: string | null;

  isCurrent?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientDocument {
  id?: number;
  patientId: number;
  countryId?: number | null;
  type: string;
  number: string;
  isPrimary?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientHIPAA {
  patientId?: number;
  noticeOfPrivacyPractice: boolean;
  privacyAuthorization: boolean;
  noticeOfPrivacyPracticeDate: string | null;
  privacyAuthorizationDate: string | null;
}

export interface PatientPreferredHealthProfessional {
  id?: number;
  patientId: number; // FK -> Patient
  practitionerId: number; // FK -> Practitioner
  facilityId: number; // FK -> Facility
  networkAffiliation?: string | null;
  relatedWith?: string | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

/* =========================
 *  Price Lists & Billing
 * ========================= */

export interface PriceList {
  id?: number;
  facilityId?: number | null;
  facilityIds?: number[] | null; // for create/update
  name: string;
  type: string; // PriceListTypes enum value
  currency?: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
  description?: string | null;
  isActive?: boolean;
  createdDate?: Date | null;
  lastModifiedDate?: Date | null;
}

export interface ReportTemplate {
  id?: number;
  name: string;
  templateValue: string;
  isActive?: boolean;
}

export interface DiagnosticTestReportTemplate {
  id: number;
  diagnosticTest: string;
  name: string;
  templateValue: string;
  isActive: boolean;
}

export interface UserStickyNotesResponseVM {
  id: number;
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
  patientId: number | null;
}

export interface UserStickyNotesCreateVM {
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
  patientId: number | null;
}

export interface PriceListItem {
  id?: number;
  priceListId: number;
  itemType: string | null;

  serviceId?: number | null;
  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  procedureId?: number | null;

  price: number | string;
  discountAllowed: boolean;
  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PriceListItem {
  id?: number;
  priceListId: number;
  itemType: string | null;

  serviceId?: number | null;
  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  procedureId?: number | null;

  price: number | string;
  discountAllowed: boolean;
  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}


/* Billing Invoices */

export interface BillingInvoiceCreateVM {
  facilityId: number;
  patientKey?: string | null;
  encounterKey?: string | null;
  totalAmount: number | string;
  paidAmount?: number | string | null;
  balanceAmount?: number | string | null;
  currency?: string | null;
}

// New DTOs aligned with /api/patient/billing/invoice backend
export interface BillingInvoiceCreateDTO {
  patientId?: number | null;
  facilityId: number;
  status?: string | null;
  totalAmount: number | string;
  paidAmount?: number | string | null;
  balanceAmount?: number | string | null;
  currency?: string | null;
}

export interface BillingInvoiceUpdateDTO {
  id: number;
  patientId?: number | null;
  facilityId?: number | null;
  status?: string | null;
  totalAmount?: number | string | null;
  paidAmount?: number | string | null;
  balanceAmount?: number | string | null;
  currency?: string | null;
}

export interface BillingInvoiceItemCreateDTO {
  invoiceId: number;
  nurseServiceProductId?: number | null;
  code?: string | null;
  quantity: number | string;
  unitPrice: number | string;
  totalPrice: number | string;
  currency?: string | null;
}

export interface BillingInvoiceItemUpdateDTO {
  id: number;
  invoiceId?: number | null;
  nurseServiceProductId?: number | null;
  code?: string | null;
  quantity?: number | string | null;
  unitPrice?: number | string | null;
  totalPrice?: number | string | null;
  currency?: string | null;
}

export interface BillingInvoiceUpdateVM {
  id: number;
  facilityId?: number;
  patientKey?: string | null;
  encounterKey?: string | null;
  totalAmount?: number | string;
  paidAmount?: number | string | null;
  balanceAmount?: number | string | null;
  currency?: string | null;
}

export interface BillingInvoiceResponseVM {
  id: number;
  invoiceNumber: string;
  facilityId: number;
  patientKey?: string | null;
  encounterKey?: string | null;
  status?: string;
  totalAmount: number | string;
  paidAmount: number | string;
  balanceAmount: number | string;
  currency?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface Payor {
  id?: number;

  code: string;
  name: string;
  category: string | null;

  address?: string;
  phone?: string;
  email?: string;
  contractManagerContact?: string;



  // Waseel / NPHIES
  nphiesId?: string;
  waseelPayerId?: string;
  tpaNphiesId?: string;
  isWaseelEnabled: boolean;

  isActive: boolean;

  createdDate?: Date | null;
  lastModifiedDate?: Date | null;
}

export interface PayorPlan {
  id?: number;

  payorId?: number;
  name: string;
  planType: string | null;

  // Waseel / CCHI
  networkId?: string;
  coverageType?: string;
  payerNphiesId?: string;
  waseelPlanId?: string;

  isActive: boolean;

  createdDate?: Date | null;
  lastModifiedDate?: Date | null;
}

export interface NphiesPayer {
  id?: number;

  nphiesId: string;
  nameEn: string;
  nameAr?: string | null;
  shortName?: string | null;

  facilityId?: number | null;
  facilityName?: string | null;

  insuranceAuthorityLicenseNo?: string | null;
  commercialRegistrationNo?: string | null;
  vatRegistrationNo?: string | null;
  unifiedNationalNo?: string | null;

  headOfficeAddress?: string | null;
  countryId?: number | null;
  countryName?: string | null;
  cityId?: number | null;
  cityName?: string | null;
  postalCode?: string | null;
  contactPerson?: string | null;
  phone?: string | null;
  mobile?: string | null;
  email?: string | null;
  website?: string | null;

  isActive: boolean;

  approvalCoverageCompany?: string | null;

  inactiveReason?: string | null;

  validFrom?: string | null;
  validTo?: string | null;

  tpaIds?: number[];
  tpas?: LinkedTpa[];

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface LinkedTpa {
  id: number;
  tpaCode: string;
  nphiesId?: string | null;
  name: string;
  isActive: boolean;
}

export interface InsuranceCompanyPolicy {
  id: number;
  insuranceCompanyId: number;
  policyName: string;
  policyNumber?: string | null;
  policyCode: string;
  validFrom: string;
  validTo?: string | null;
  isActive?: boolean;
  inactiveReason?: string | null;
}

export type TpaResolutionStatus =
  | 'NO_TPA'
  | 'RESOLVED'
  | 'SELECTION_REQUIRED'
  | 'NPHIES_ID_MISSING';

export interface TpaResolution {
  status: TpaResolutionStatus;
  tpaNphiesId?: string | null;
  tpaName?: string | null;
  candidates: { id: number; name: string; nphiesId?: string | null }[];
}

export interface TpaDefinition {
  id?: number;
  tpaCode: string;
  nphiesId?: string | null;
  name: string;
  guarantorType: string;
  activationDate: string | null;
  isActive: boolean;
  approvalCoverageCompany?: string | null;
  taxRegistrationNo?: string | null;
  countryId?: number | null;
  countryName?: string | null;
  cityId?: number | null;
  cityName?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  insuranceCompanyIds?: number[];
  insuranceCompanies?: TpaLinkedInsuranceCompany[];
  linkedInsuranceCount?: number;
  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface TpaLinkedInsuranceCompany {
  id: number;
  nphiesId: string;
  nameEn: string;
  nameAr?: string | null;
  isActive: boolean;
}

export interface PayerDashboardSummary {
  insuranceCount: number;
  tpaCount: number;
  insurancesWithContracts: number;
  insurancesWithPriceLists: number;
  tpasWithContracts: number;
}

export interface PayerDashboardLinkedParty {
  id: number;
  code?: string | null;
  name?: string | null;
  isActive?: boolean | null;
}

export interface PayerDashboardPriceList {
  id: number;
  name: string;
  status?: string | null;
  type?: string | null;
  isActive?: boolean | null;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
}

export interface PayerDashboardContract {
  id: number;
  policyNumber?: string | null;
  guarantorType?: string | null;
  className?: string | null;
  isActive?: boolean | null;
  insurancePayerId?: number | null;
  insurancePayerName?: string | null;
  parentPayerName?: string | null;
  priceListSetupId?: number | null;
  priceListName?: string | null;
}

export interface PayerDashboardInsuranceListItem {
  id: number;
  nphiesId: string;
  nameEn: string;
  nameAr?: string | null;
  isActive: boolean;
}

export interface PayerDashboardTpaListItem {
  id: number;
  tpaCode: string;
  name: string;
  isActive: boolean;
}

export interface PayerDashboardInsuranceCard {
  id: number;
  nphiesId: string;
  nameEn: string;
  nameAr?: string | null;
  isActive: boolean;
  approvalCoverageCompany?: string | null;
  facilityName?: string | null;
  tpas: PayerDashboardLinkedParty[];
  priceLists: PayerDashboardPriceList[];
  contracts: PayerDashboardContract[];
}

export interface PayerDashboardTpaCard {
  id: number;
  tpaCode: string;
  name: string;
  isActive: boolean;
  approvalCoverageCompany?: string | null;
  insuranceCompanies: PayerDashboardLinkedParty[];
  contracts: PayerDashboardContract[];
}

export interface PayerRelationshipDashboard {
  summary: PayerDashboardSummary | null;
  insurances: PayerDashboardInsuranceListItem[];
  tpas: PayerDashboardTpaListItem[];
}

export interface PayorPlanItem {
  id?: number;
  planId: number;
  itemType: string;
  amount?: number | null;
  coverageType: string;
  isActive: boolean;
  preAuthorization?: boolean;
  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;
  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PayorPlanCoverageClass {
  id?: number;

  planId?: number;
  coverageClassType: string | null;
  coverageClassValue: string;
  coverageClassName?: string;

  isActive: boolean;

  createdDate?: Date | null;
  lastModifiedDate?: Date | null;
}

/* Billing Items */
export interface BillingInvoiceItemCreateVM {
  invoiceId: number;
  nurseServiceProductKey?: string | null;
  code?: string | null;
  quantity: number | string;
  unitPrice: number | string;
  totalPrice: number | string;
  currency?: string | null;
}

export interface BillingInvoiceItemUpdateVM {
  id: number;
  invoiceId?: number;
  nurseServiceProductKey?: string | null;
  code?: string | null;
  quantity?: number | string;
  unitPrice?: number | string;
  totalPrice?: number | string;
  currency?: string | null;
}

export interface BillingInvoiceItemResponseVM {
  id: number;
  invoiceId: number;
  nurseServiceProductKey?: string | null;
  code?: string | null;
  quantity: number | string;
  unitPrice: number | string;
  totalPrice: number | string;
  currency?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

/* Payments */

export interface PatientPaymentCreateVM {
  patientKey?: string | null;
  facilityId: number;
  paymentType: string | null;
  paymentMethod: string | null;
  paymentDate: string;
  amount: number | string;
  currency?: string | null;
  reference?: string | null;
  notes?: string | null;
}

export interface PatientPaymentUpdateVM {
  id: number;
  patientKey?: string | null;
  facilityId?: number;
  paymentType?: string | null;
  paymentMethod?: string | null;
  paymentDate?: string;
  amount?: number | string;
  currency?: string | null;
  reference?: string | null;
  notes?: string | null;
}

export interface PatientPaymentResponseVM {
  id: number;
  patientKey?: string | null;
  facilityId: number;
  paymentType: string | null;
  paymentMethod: string | null;
  paymentDate: string;
  amount: number | string;
  currency?: string | null;
  reference?: string | null;
  notes?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface PaymentAllocationCreateVM {
  paymentId: number;
  invoiceId: number;
  allocatedAmount: number | string;
  invoiceItemId?: number | null;
}

export interface PaymentAllocationUpdateVM {
  id: number;
  paymentId?: number;
  invoiceId?: number;
  allocatedAmount?: number | string;
  invoiceItemId?: number | null;
}

export interface PaymentAllocationResponseVM {
  id: number;
  paymentId: number;
  invoiceId: number;
  allocatedAmount: number | string;
  invoiceItemId?: number | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface BillingItem {
  id: string;
  nurseServiceProductKey: string;
  clinic: string;
  chargeDate: string;
  type: string;
  name: string;
  price: number;
  totalPrice: number;
  currency: string;
  discount: number;
  priceList: string;
  patientKey: string;
  quantity: number;
}

/* =========================
 *  Payor / Insurance
 * ========================= */

/* =========================
 *  Referrals / Discharge
 * ========================= */



export interface DischargePlanning {
  id?: number;

  patientId: number;
  encounterId: number;

  expectedDischargeDate: string | Date | null; // mandatory
  estimatedLos?: string | null;
  readinessStatus: string | null; // mandatory

  medicalConditionStable: boolean;
  vitalsStable: boolean;
  pendingInvestigations: boolean;
  mobilityAdlStatus: boolean;

  diagnosisCode: string; // mandatory
  diagnosisName?: string | null;

  finalMedReconciliationCompleted: boolean;
  dischargeSummaryPrepared: boolean;
  dischargeOrdersSigned: boolean;
  nursingDischargeReportDone: boolean;
  patientFamilyInformed: boolean;
  transportArranged: boolean;

  medicalEquipment?: string | null;
  homeCareNeeded: boolean;
  postDischargeDietaryPlan?: string | null;
  postDischargeSocialNeeds?: string | null;

  topicsCovered?: string | null; // tags -> string
  educationDietaryPlan?: string | null;
  educationSocialNeeds?: string | null;

  materialLeaflet: boolean;
  materialVerbal: boolean;
  materialVideo: boolean;

  educationProvided: boolean;
  patientUnderstanding: boolean;

  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

/* =========================
 *  Reporting / Notes
 * ========================= */

export interface DistrictCommunity {
  id?: number;
  districtId: number;
  name: string;
  templateValue: string;
  isActive?: boolean;
}

export interface FormTemplate {
  id?: number | null;
  name: string | null;
  description?: string | null;
  facilityId: number | null;
  departmentId: number | null;
  formJson: string | null;
}

export interface CommunityArea {
  id?: number;
  communityId: number;
  name: string;
  isActive?: boolean;
}

export interface UserStickyNotesResponseVM {
  id: number;
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

export interface UserStickyNotesCreateVM {
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
}

export interface PatientDocument {
  id?: number;
  patientId: number;
  countryId?: number | null;
  type: string;
  number: string;
  isPrimary?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientInsurance {
  id?: number;
  patientId: number;

  payorId?: number | null;
  planId?: number | null;

  payerName?: string | null;
  payerNphiesId?: string | null;
  tpaNphiesId?: string | null;
  tpaName?: string | null;

  policyHolderId?: number | null;

  policyNumber: number | string;
  groupNumber?: number | string | null;

  expirationDate: string;

  remainingBenefits?: number | string | null;
  remainingDeductibles?: number | string | null;

  memberCardId?: string | null;

  networkId?: string | null;
  sponsorNumber?: string | null;

  coverageType?: string | null;
  relationWithSubscriber?: string | null;

  policyClassName?: string | null;
  policyHolderName?: string | null;

  groupName?: string | null;
  planCode?: string | null;
  eligibilityStatus?: string | null;
  siteEligibility?: string | null;
  inforce?: string | null;
  gpVisitCopay?: number | string | null;
  specialistVisitsLimit?: number | null;
  eligibilityBenefitsJson?: string | null;
  lastEligibilityRequestId?: number | null;
  lastEligibilitySyncedAt?: Date | string | null;

  issueDate?: string | null;

  patientShare?: number | string | null;
  maxLimit?: number | string | null;

  waseelNewPlan?: boolean | null;

  isPrimary?: boolean | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientInsuranceCoverage {
  id?: number;

  insuranceId: number; // FK patient_insurances.id

  itemType: string; // BillingItemTypes enum as string
  coverageType: string; // InsuranceCoverageType enum as string
  amount: number | string; // BigDecimal

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface EncounterVaccination {
  id?: number;

  patientId: number;
  encounterId: number;

  vaccineId: number;
  vaccineBrandId: number;
  vaccineDoseId: number;

  vaccineLotNumber?: number | string | null;
  dateAdministered?: string | null;

  status?: string;

  cancellationReason?: string | null;

  cancelledAt?: string | null;
  cancelledById?: number | null;

  administeredLocation?: string | null;
  administrationReactions?: string | null;
  externalFacilityName?: string | null;
  notes?: string | null;

  reviewedAt?: string | null;
  reviewedById?: number | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}
export interface PatientEncounter {
  id: number;

  patientId: number;
  facilityId: number;
  departmentId: number;

  specialty?: string | null;
  practitionerId?: number | null;
  appointmentId?: string | null;
  encounterType: string;
  encounterReason: string;

  followUpEncounterId?: number | null;
  followUpEncounter?: {
    id: number;
    encounterNumber?: string | null;
    createdDate?: Date | string | null;
    createdAt?: Date | string | null;
  } | null;
  createdDate?: Date | string | null;
  createdAt?: Date | string | null;

  priorityLevel: string;

  originType?: string | null;
  originName?: string | null;

  promotionName?: string | null;
  promotionCode?: string | null;

  notes?: string | null;

  encounterStatus?: string | null;
  treatmentStatus?: string;
  /** @deprecated use treatmentStatus */
  status?: string;
  encounterDate?: Date | null;
  startedDate?: string | null;
  startedBy?: string | null;
  physicalExaminationSummery?: string | null;
  historyOfPresentIllness?: string | null;
  coverageType?: string | null;
  patientInsuranceId?: number | null;

}

export type PatientBasicInformationResponseVM = {
  firstName: string;
  secondName?: string;
  lastName: string;
  medicalRecordNumber: string;
  dateOfBirth: string;
  sexAtBirth: string;
};

export interface PatientDuplicationLookupDTO {
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  ruleId: Number | null,
  mobileNumber: string | null;
  documentNo: string | null;
  facilityId?: number | null;

}

export interface DiagnosticTestReportTemplate {
  id: number;
  diagnosticTest: string;
  name: string;
  templateValue: string;
  isActive: boolean;
}

export interface UserStickyNotesResponseVM {
  id: number;
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

export interface UserStickyNotesCreateVM {
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
}

export interface PatientDocument {
  id?: number;
  patientId: number;
  countryId?: number | null;
  type: string;
  number: string;
  isPrimary?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientInsurance {
  id?: number;
  patientId: number;
  payorId: number;
  planId?: number | null;
  policyHolderId?: number | null;

  policyNumber: number | string;
  groupNumber?: number | string | null;

  expirationDate: string; // LocalDate -> string (YYYY-MM-DD)
  remainingBenefits?: number | string | null;
  remainingDeductibles?: number | string | null;

  memberCardId?: string | null;
  payerNphiesId?: string | null;
  networkId?: string | null;
  sponsorNumber?: string | null;
  coverageType?: string | null;
  relationWithSubscriber?: string | null;
  policyClassName?: string | null;
  policyHolderName?: string | null;
  issueDate?: string | null; // LocalDate -> string (YYYY-MM-DD)
  patientShare?: number | string | null;
  maxLimit?: number | string | null;
  waseelNewPlan?: boolean | null;

  isPrimary?: boolean | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientInsuranceCoverage {
  id?: number;

  insuranceId: number; // FK patient_insurances.id

  itemType: string; // BillingItemTypes enum as string
  coverageType: string; // InsuranceCoverageType enum as string
  amount: number | string; // BigDecimal

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface EncounterVaccination {
  id?: number;

  patientId: number;
  encounterId: number;

  vaccineId: number;
  vaccineBrandId: number;
  vaccineDoseId: number;

  vaccineLotNumber?: number | string | null;
  dateAdministered?: string | null;

  status?: string;

  cancellationReason?: string | null;

  cancelledAt?: string | null;
  cancelledById?: number | null;

  administeredLocation?: string | null;
  administrationReactions?: string | null;
  externalFacilityName?: string | null;
  notes?: string | null;

  reviewedAt?: string | null;
  reviewedById?: number | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}
export interface PatientEncounter {
  id: number;

  patient?: {
    id: number;
    firstName?: string | null;
    secondName?: string | null;
    thirdName?: string | null;
    lastName?: string | null;
    medicalRecordNumber?: string | null;
    dateOfBirth?: string | null;
    sexAtBirth?: string | null;
    isPrivatePatient?: boolean | null;
  } | null;

  encounterNumber?: string | null;
  departmentDailySequenceNumber?: number | null;
  encounterDate?: Date | null;

  facilityId: number;
  departmentId: number;
  practitionerId?: number | null;

  encounterType: string;
  encounterReason: string;
  priorityLevel: string;
  encounterStatus?: string | null;
  treatmentStatus?: string;
  /** @deprecated use treatmentStatus */
  status?: string;

  followUpEncounter?: {
    id: number;
    encounterNumber?: string | null;
    createdDate?: string | null;
    createdAt?: string | null;
  } | null;

  originType?: string | null;
  originName?: string | null;
  promotionName?: string | null;
  promotionCode?: string | null;
  notes?: string | null;
  chiefComplaint?: string | null;

  hasPrescription: boolean;
  hasOrder: boolean;
  isObserved: boolean;
  physicalExaminationSummery?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  historyOfPresentIllness?: string | null;
  coverageType?: string | null;
  patientInsuranceId?: number | null;
}


export interface PatientDuplicationLookupDTO {
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  ruleId: number | null;
  mobileNumber: string | null;
  documentNo: string | null;
  facilityId?: number | null;
}

export interface DiagnosticTestReportTemplate {
  id: number;
  diagnosticTest: string;
  name: string;
  templateValue: string;
  isActive: boolean;
}

export interface UserStickyNotesResponseVM {
  id: number;
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
  createdBy: string;
  createdDate: Date;
  lastModifiedBy: string;
  lastModifiedDate: Date;
}

export interface UserStickyNotesCreateVM {
  userId: number;
  note: string;
  priority: string;
  priorityOrder: number;
  color: string;
}

export interface PatientDocument {
  id?: number;
  patientId: number;
  countryId?: number | null;
  type: string;
  number: string;
  isPrimary?: boolean | null;
  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface FormEntryCreateVM {
  title: string;
  templateId: number;
  facilityId: number;
  departmentId: number;
  dataJson: string;
  patientId?: number | null;
  encounterId?: number | null;
}
export interface PatientInsurance {
  id?: number;
  patientId: number;
  payorId: number;
  planId?: number | null;
  policyHolderId?: number | null;

  policyNumber: number | string;
  groupNumber?: number | string | null;

  expirationDate: string; // LocalDate -> string (YYYY-MM-DD)
  remainingBenefits?: number | string | null;
  remainingDeductibles?: number | string | null;

  memberCardId?: string | null;
  payerNphiesId?: string | null;
  networkId?: string | null;
  sponsorNumber?: string | null;
  coverageType?: string | null;
  relationWithSubscriber?: string | null;
  policyClassName?: string | null;
  policyHolderName?: string | null;
  issueDate?: string | null; // LocalDate -> string (YYYY-MM-DD)
  patientShare?: number | string | null;
  maxLimit?: number | string | null;
  waseelNewPlan?: boolean | null;

  isPrimary?: boolean | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

// enums
export type ProcedureLevel = 'MAJOR' | 'MEDIUM' | 'MINOR';

export type Priority = 'NORMAL' | 'URGENT';

export type ProcStatus =
  | 'REQUESTED'
  | 'STARTED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'AWAITING_CONSENT'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'RETURNED_TO_BED';

// main model
export type PatientProcedure = {
  id?: number;

  procedureId: number;
  patientId: number;
  encounterId: number;

  fromFacilityId: number;
  toFacilityId: number;
  fromDepartmentId: number;
  toDepartmentId?: number | null;

  indicationId: number;

  procedureLevel: ProcedureLevel;
  priority?: Priority;

  bodyPart: string;
  side?: string | null;

  scheduledDateTime?: string | null;

  notes?: string | null;
  extraDocumentation?: string | null;
  result?: string | null;

  status?: ProcStatus;

  cancelledDate?: string | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
};
export interface PatientInsuranceCoverage {
  id?: number;

  insuranceId: number; // FK patient_insurances.id

  itemType: string; // BillingItemTypes enum as string
  coverageType: string; // InsuranceCoverageType enum as string
  amount: number | string; // BigDecimal

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface EncounterVaccination {
  id?: number;

  patientId: number;
  encounterId: number;

  vaccineId: number;
  vaccineBrandId: number;
  vaccineDoseId: number;

  vaccineLotNumber?: number | string | null;
  dateAdministered?: string | null;

  status?: string;

  cancellationReason?: string | null;

  cancelledAt?: string | null;
  cancelledById?: number | null;

  administeredLocation?: string | null;
  administrationReactions?: string | null;
  externalFacilityName?: string | null;
  notes?: string | null;

  reviewedAt?: string | null;
  reviewedById?: number | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface BillingInvoiceCreateVM {
  facilityId: number;
  patientKey?: string | null;
  encounterKey?: string | null;
  totalAmount: number | string;
  paidAmount?: number | string | null;
  balanceAmount?: number | string | null;
  practitionerId?: number | null;

  encounterType: string;
  encounterReason: string;

  followUpEncounterId?: number | null;

  priorityLevel: string;

  originType?: string | null;
  originName?: string | null;

  notes?: string | null;

  status?: string;
  encounterDate?: Date | null;
}


export interface PatientDuplicationLookupDTO {
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  ruleId: number | null;
  mobileNumber: string | null;
  documentNo: string | null;
  facilityId?: number | null;
}

export interface BillingInvoiceItemCreateVM {
  invoiceId: number;
  nurseServiceProductKey?: string | null;
  code?: string | null;
  quantity: number | string;
  unitPrice: number | string;
  totalPrice: number | string;
  currency?: string | null;
}

export interface BillingInvoiceItemUpdateVM {
  id: number;
  invoiceId?: number;
  nurseServiceProductKey?: string | null;
  code?: string | null;
  quantity?: number | string;
  unitPrice?: number | string;
  totalPrice?: number | string;
  currency?: string | null;
}
export interface PatientEncounter {
  id: number;

  patientId: number;

  encounterNumber?: string | null;

  facilityId: number;
  departmentId: number;

  practitionerId?: number | null;

  paymentDate: string;
  amount: number | string;
  encounterType: string;
  encounterReason: string;

  followUpEncounterId?: number | null;

  priorityLevel: string;

  originType?: string | null;
  originName?: string | null;

  promotionName?: string | null;
  promotionCode?: string | null;

  notes?: string | null;

  departmentDailySequenceNumber?: number | null;

  encounterDate?: Date | null;

  encounterStatus?: string | null;
  treatmentStatus?: string;
  /** @deprecated use treatmentStatus */
  status?: string;

  chiefComplaint?: string | null;

  startedDate?: string | null;
  startedBy?: string | null;

  hasPrescription: boolean;
  hasOrder: boolean;
  isObserved: boolean;
  physicalExaminationSummery?: string | null;
  historyOfPresentIllness?: string | null;
  coverageType?: string | null;
  patientInsuranceId?: number | null;
}

export interface PatientPaymentServiceItemDTO {
  serviceId: number;
  price: number;
  isExempted: boolean;
}

export interface PatientPaymentDTO {
  id?: number;

  patientId: number;
  encounterId: number;

  planId?: number | null;
}

export interface PatientAccountSummaryVM {
  patientKey: string;
  freeBalance: number | string;
  outstandingBalance: number | string;
  totalInvoiced: number | string;
  totalPaid: number | string;
  paymentTypes: string;
  paymentMethods: string;

  amount: number;
  currency: string;
  facilityDefaultCurrency: string;
  amountInFacilityCurrency?: number | null;

  addToFreeBalance: boolean;

  useBalanceToSettleDebts?: boolean;

  cardNumber?: string | null;
  cardHolderName?: string | null;
  cardValidUntil?: string | null;

  chequeNumber?: string | null;
  chequeBankName?: string | null;
  chequeDueDate?: string | null;

  transferNumber?: string | null;
  transferBankName?: string | null;
  transferDate?: string | null;

  services: PatientPaymentServiceItemDTO[];
}

export interface PatientPaymentServices {
  id?: number;

  paymentId: number;

  serviceId: number;
  price: number;
  isExempted: boolean;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientPayments {
  id?: number;

  patientId: number;
  encounterId: number;

  planId?: number | null;

  dueAmount: number;
  patientBalance: number;

  paidFromAmount?: number | null;
  paidFromBalance?: number | null;

  paymentTypes: string;
  paymentMethods: string;

  amount: number;
  currency: string;
  facilityDefaultCurrency: string;
  amountInFacilityCurrency?: number | null;

  remaining: number;
  addToFreeBalance: boolean;

  useBalanceToSettleDebts?: boolean;

  cardNumber?: string | null;
  cardHolderName?: string | null;
  cardValidUntil?: string | null;

  chequeNumber?: string | null;
  chequeBankName?: string | null;
  chequeDueDate?: string | null;

  transferNumber?: string | null;
  transferBankName?: string | null;
  transferDate?: string | null;

  refunds?: number | string | null;

  createdBy?: string | null;
  createdDate?: Date | string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientPaymentDetails {
  payment: PatientPayments;
  services: PatientPaymentServices[];
}

export interface PatientLedgerSummaryDTO {
  patientId: number;
  totalDebt: number;
  insuranceOutstandingAmount?: number;
  walletBalance: number;
  reservedBalance?: number;
  consumedAmount?: number;
}

export interface PatientChargeDTO {
  id?: number;
  districtId: number;
  name: string;
  isActive?: boolean;
}

export interface CommunityArea {
  id?: number;
  communityId: number;
  name: string;
  isActive?: boolean;

  patientId: number;
  encounterId: number;
  planId?: number | null;

  dueAmount: number;
  remaining: number;

  currency: string;
  facilityDefaultCurrency: string;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientWalletDTO {
  patientId: number;
  balance: number;
  lastModifiedDate?: Date | string | null;
}

export interface PatientPaymentAllocationDTO {
  id?: number;

  paymentId: number;
  chargeId: number;

  paidFromAmount: number;
  paidFromBalance: number;

  lastModifiedDate?: Date | string | null;
}
export interface PriceListAttribute {
  id?: number | null;
  priceListId: number | null;
  attributeType: string; // PriceAttributes enum as string
  attribute: string;
  price: number; // or string if you prefer BigDecimal string
  isActive?: boolean;
}

export interface FormTemplate {
  id?: number | null;
  name: string | null;
  description?: string | null;
  facilityId: number | null;
  departmentId: number | null;
  formJson: string | null;
}

export interface FormEntry {
  id?: number | null;
  title: string | null;
  templateId: number | null;
  facilityId: number | null;
  departmentId: number | null;
  patientId?: number | null;
  encounterId?: number | null;
  dataJson: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface FormEntryCreateVM {
  title: string;
  templateId: number;
  facilityId: number;
  departmentId: number;
  dataJson: string;
  patientId?: number | null;
  encounterId?: number | null;
}
export interface OrganizationDefinition {
  id?: number;
  name?: string;
  description?: string;
  address?: string;
  contactName?: string;
  contactAddress?: string;
  contactEmail?: string;
  contactMobile?: string;
  contactLandNumber?: string;
  taxValue?: number;
  defaultTimeZone?: string;
  defaultLanguageId?: number;
  workingDays?: OrganizationWorkingDay[];
}

/** Form model aligned with EmailSettings entity. */
export interface EmailSettings {
  id?: number;
  /** @NotNull, max 255 */
  serverName?: string;
  /** @NotNull, max 255 */
  host?: string;
  /** @NotNull, max 500 */
  description?: string;
  /** @NotNull */
  smtpPort?: number;
  /** @NotNull, max 255 */
  fromAddress?: string;
  /** @NotNull */
  password?: string;
  /** @NotNull */
  protocol?: string;
  /** @NotNull */
  tls?: boolean;
  /** optional, max 255 */
  emailPrefix?: string | null;
  /** optional */
  emailFooter?: string | null;
}

export interface EmailSettingsCreateDTO {
  serverName: string;
  host: string;
  description: string;
  smtpPort: number;
  fromAddress: string;
  password: string;
  protocol: string;
  tls: boolean;
  emailPrefix?: string | null;
  emailFooter?: string | null;
}

export interface EmailSettingsUpdateDTO extends EmailSettingsCreateDTO {
  id: number;
}

export interface EmailSettingsTestConnectionDTO {
  id?: number;
  serverName: string;
  host: string;
  smtpPort: number;
  fromAddress: string;
  password: string;
  protocol: string;
  tls: boolean;
}

export interface EmailSettingsResponseVM {
  id: number;
  serverName: string;
  host: string;
  description: string;
  smtpPort: number;
  fromAddress: string;
  password: string;
  protocol: string;
  tls: boolean;
  emailPrefix?: string | null;
  emailFooter?: string | null;
}

/** Form model aligned with WhatsAppSettings entity. */
export interface WhatsAppSettings {
  id?: number;
  /** @NotNull, max 255 */
  name?: string;
  /** @NotNull, max 500 */
  description?: string;
  /** @NotNull */
  apiVersion?: string;
  /** @NotNull */
  phoneNumberId?: string;
  /** @NotNull */
  whatsappBusinessAccountId?: string;
  /** @NotNull */
  accessToken?: string;
  /** @NotNull */
  verifyToken?: string;
  /** optional, max 500 */
  webhookUrl?: string | null;
  /** @NotNull */
  enabled?: boolean;
}

export interface WhatsAppSettingsCreateDTO {
  name: string;
  description: string;
  apiVersion: string;
  phoneNumberId: string;
  whatsappBusinessAccountId: string;
  accessToken: string;
  verifyToken: string;
  webhookUrl?: string | null;
  enabled: boolean;
}

export interface WhatsAppSettingsUpdateDTO extends WhatsAppSettingsCreateDTO {
  id: number;
}

export interface WhatsAppSettingsTestConnectionDTO {
  apiVersion: string;
  phoneNumberId: string;
  accessToken: string;
}

export interface WhatsAppSettingsResponseVM {
  id: number;
  name: string;
  description: string;
  apiVersion: string;
  phoneNumberId: string;
  whatsappBusinessAccountId: string;
  accessToken: string;
  verifyToken: string;
  webhookUrl?: string | null;
  enabled: boolean;
}

export interface OrganizationWorkingDay {
  id?: number;
  dayOfWeek?: string;
  isWorking?: boolean;
}

export type HolidayType = 'PUBLIC_HOLIDAY' | 'FORMAL_VACATION' | 'CLOSURE';

export interface OrganizationHolidayResponseVM {
  id: number;
  organizationDefinitionId: number;
  name: string;
  holidayType: HolidayType;
  startDate: string;
  endDate: string;
  reason?: string | null;
  isActive: boolean;
  allFacilities: boolean;
  facilityIds?: string | null;
  recurring: boolean;
}

export interface OrganizationHolidayCreateDTO {
  organizationDefinitionId: number;
  name: string;
  holidayType: HolidayType;
  startDate: string;
  endDate: string;
  reason?: string | null;
  isActive: boolean;
  allFacilities: boolean;
  facilityIds?: string | null;
  recurring: boolean;
}

export interface OrganizationHolidayUpdateDTO {
  id: number;
  name?: string | null;
  holidayType?: HolidayType | null;
  startDate?: string | null;
  endDate?: string | null;
  reason?: string | null;
  isActive?: boolean | null;
  allFacilities?: boolean | null;
  facilityIds?: string | null;
  recurring?: boolean | null;
}

export interface OrganizationHolidaySearchParams {
  name?: string;
  holidayType?: HolidayType;
  startDate?: string;
  endDate?: string;
  recurring?: boolean;
  allFacilities?: boolean;
  facilityId?: number;
}

export interface PatientAllergiesActiveIngredientResponse {
  id?: number;
  activeIngredientId?: number;
  createdBy?: string;
  createdDate?: string; // Instant → string (ISO)
  lastModifiedBy?: string;
  lastModifiedDate?: string; // Instant → string (ISO)
}

export interface PatientAllergiesResponseVM {
  id?: number;
  patientId?: number;
  encounterId?: number;

  allergenType?: string;
  allergenId?: number;
  allergenName?: string;
  severity?: string;

  medicationClassId?: number;
  criticality?: string;
  certainty?: string;
  treatmentStrategy?: string;

  onset?: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string;

  typeOfPropensity?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  status?: string;
  allergicReactions: string;

  resolvedBy?: string;
  resolvedDate?: string;

  cancelledBy?: string;
  cancelledDate?: string;
  cancellationReason?: string;
}
export interface PatientWarnings {
  id?: number;
  patientId: number;
  encounterId: number;
  warningType: string;
  warning: string;
  severity: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  status?: string;
  actionTaken?: string;
  resolvedBy?: string;
  resolvedDate?: string;
  cancelledBy?: string;
  cancelledDate?: string;
  cancellationReason?: string;
  createdBy: string;
  createdDate: string;
}

export interface PatientPrescription {
  id: number;
  patientId: number;
  encounterId: number;
  prescriptionNum: string;
  prescriptionDate: string;
  urgencyLevel: string;
  status?: string;
  fromFacilityId: number;
  fromDepartmentId: number;
  toFacilityId?: number | null;
  toDepartmentId?: number | null;
  createdBy: string;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface PatientPrescriptionMedication {
  id: number;
  prescriptionHeaderId: number;
  medicationsId: number | null;
  activeIngredientId: number | null;
  otherMedicationName?: string | null;
  instructionsType: null;
  instructions?: string | null;
  dose?: number | null;
  doesUnit?: string | null;
  rout?: string | null;
  frequency?: string | null;
  duration?: number | null;
  durationType?: string | null;
  chronicMedication?: boolean | null;
  maximumDose?: number | null;
  allowedSubstitute?: boolean | null;
  indicationManually?: string | null;
  indicationUse?: string | null;
  indicationIcd?: string | null;
  parametersToMonitor?: string | null;
  numberOfRefills?: number | null;
  refillValue?: number | null;
  refillUnit?: string | null;
  notes?: string | null;
  extraDocumentation?: string | null;
  administrationInstructions?: string | null;
  status?: null;
  createdBy: string;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  cancellationReason?:string|null;
}

export interface ProgressNote {
  id: number;
  patient?: { id: number };
  patientId: number;
  encounterId: number;
  noteText: string;

  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface ProgressNoteCreateVM {
  patientId: number;
  encounterId: number;
  noteText: string;
}

export interface ProgressNoteUpdateVM {
  id: number;
  noteText: string;
}

export interface ProgressNoteCancelVM {
  id: number;
  cancellationReason: string;
}

export type ProgressNoteLogVM = {
  id: number;
  action: string;
  createdBy: string;
  createdDate: string;
  lastModifiedBy: string;
  lastModifiedDate: string;
  payload?: string;
  oldNoteText?: string;
  newNoteText?: string;
};

export interface PatientAllergiesActiveIngredientCreate {
  activeIngredientId?: number;
}

export interface PatientAllergiesCreateDTO {
  patientId: number;
  encounterId: number;
  allergenType?: string;
  allergenId?: number;
  allergenName?: string;
  severity?: string;

  medicationClassId?: number;
  criticality?: string;
  certainty?: string;
  treatmentStrategy?: string;

  onset?: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string;

  typeOfPropensity?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  status?: string;
  allergicReactions?: string;

  activeIngredients?: number[];
}

export type PatientAllergiesUpdateDTO = {
  id: number;
  allergenType: string; // FOOD, MEDICATION, ...
  allergenId?: number;
  allergenName?: string;
  severity: string; // HIGH, LOW, MEDIUM
  medicationClassId?: number;
  criticality?: string;
  certainty?: string;
  treatmentStrategy?: string;
  onset?: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string; // ISO string
  typeOfPropensity?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  allergicReactions?: string;
  activeIngredients?: number[];
  payload?: any;
};
export interface FavoriteDiagnosticTest {
  id?: number;
  userId?: number;
  testId?: number;
}

export interface FavoriteDiagnosticTestCreateDTO {
  userId: number;
  testId: number;
}
export enum DiagnosticStatus {
  NEW = 'NEW',
  SUBMITTED = 'SUBMITTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum DiagnosticOrderTestStatus {
  NEW = 'NEW',
  SUBMITTED = 'SUBMITTED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  EXAM_DONE = 'EXAM_DONE',
  RESULT_READY = 'RESULT_READY',

  SAMPLE_COLLECTED = 'SAMPLE_COLLECTED',
  RESULT_APPROVED = 'RESULT_APPROVED',
  CANCELLED = 'CANCELLED',
  PARTIALLY = 'PARTIALLY',
  RESULT_REJECTED = 'RESULT_REJECTED',
  PATIENT_ARRIVED = 'PATIENT_ARRIVED'
}

export enum TestType {
  LAB = 'LAB',
  RAD = 'RAD'
}

export interface AuditingEntity {
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

export interface PatientWarningsCreateDTO {
  patientId: number;
  encounterId: number;
  warningType: string;
  warning: string;
  severity: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  status?: string;
  actionTaken?: string;
}

export type PatientWarningsUpdateDTO = {
  id: number;
  warningType: string;
  warning?: string;
  severity: string;
  onsetDateUndefined?: boolean;
  onsetDate?: string;
  byPatient?: boolean;
  sourceOfInformation?: string;
  note?: string;
  actionTaken?: string;
};
// CREATE
export type PatientProcedureCreateVM = {
  procedureId: number;
  patientId: number;
  encounterId: number;

  fromFacilityId: number;
  toFacilityId: number;
  fromDepartmentId: number;
  toDepartmentId?: number | null;

  indicationId: number;

  procedureLevel: ProcedureLevel;
  priority?: Priority;

  bodyPart: string;
  side?: string | null;

  scheduledDateTime?: string | null;

  notes?: string | null;
  extraDocumentation?: string | null;
  result?: string | null;
  acceptUncoveredAsCash?: boolean;
};

// UPDATE
export type PatientProcedureUpdateVM = {
  id: number;

  procedureLevel?: ProcedureLevel;
  priority?: Priority;
  indicationId?: number;
  procedureId?: number;
  bodyPart: string;
  side?: string | null;
  toFacilityId: number;
  toDepartmentId?: number | null;

  scheduledDateTime?: string | null;

  notes?: string | null;
  extraDocumentation?: string | null;
  result?: string | null;
};

export type PatientProcedureCancelVM = {
  id: number;
  cancellationReason: string;
};

export interface DiagnosticOrder extends AuditingEntity {
  id?: number;
  patientId?: number;
  encounterId?: number;
  orderNumber?: string;
  saveDraft?: boolean;
  status?: DiagnosticStatus;
  submittedBy?: string;
  submittedDate?: string;
  isUrgent?: boolean;
  labStatus?: DiagnosticStatus;
  radStatus?: DiagnosticStatus;
}

export interface DiagnosticOrderTest extends AuditingEntity {
  id?: number;

  orderId?: number;
  testId?: number;
  diagnosticTestId?: number;
  receivedDepartmentId?: number;

  reason?: string;
  notes?: string;

  processingStatus?: DiagnosticOrderTestStatus;

  submitDate?: string;

  orderType?: TestType;

  fromDepartmentId?: number;
  fromFacilityId?: number;
  toFacilityId?: number;

  /* ===== Status & lifecycle ===== */

  status?: DiagnosticOrderTestStatus;
  coveragePreApprovalPending?: boolean | null;

  acceptedDate?: string;
  rejectedDate?: string;
  patientArrivedDate?: string;
  readyDate?: string;
  approvedDate?: string;
  cancelledDate?: string;

  acceptedBy?: string;
  rejectedBy?: string;
  rejectedReason?: string;

  patientArrivedNoteRad?: string;

  cancellationReason?: string;
  cancelledBy?: string;

  undoAcceptReason?: string;
  undoAcceptBy?: string;
  undoAcceptDate?: string;
  icdDiagnosisId?: number;

  confirmedBy?: string;
  confirmedAt?: string;

  /** Status of the test's billing line; null when no pre-authorization applies. */
  preAuthorizationStatus?: string | null;
  /** True when sample collection waits on pre-authorization (NPHIES contracts). */
  preAuthorizationBlocked?: boolean | null;
}

export interface DiagnosticOrderCreateDTO {
  patientId: number;
  encounterId: number;

  saveDraft?: boolean;

  submittedBy?: string;
  submittedDate?: string;

  isUrgent?: boolean;

  labStatus?: DiagnosticStatus;
  radStatus?: DiagnosticStatus;
  fromDepartmentId?: number;
  fromFacilityId?: number;
}

export interface DiagnosticOrderUpdateDTO {
  id: number;
  patientId: number;
  encounterId: number;
  // saveDraft?: boolean;

  submittedBy?: string;
  submittedDate?: string;

  isUrgent?: boolean;
}

export interface DiagnosticOrderSubmitDTO {
  submittedBy?: string;
  submittedDate?: string;
}

export interface DiagnosticOrderTestCreateDTO {
  orderId: number;
  testId: number;
  receivedDepartmentId?: number;
  reason?: string;
  notes?: string;
  processingStatus?: DiagnosticOrderTestStatus;
  submitDate?: string;
  orderType?: TestType;
  icdDiagnosisId?: number;
  acceptUncoveredAsCash?: boolean;
}

export interface DiagnosticOrderTestUpdateDTO extends DiagnosticOrderTestCreateDTO {
  id: number;
  status?: DiagnosticOrderTestStatus;
  cancellationReason?: string;
  rejectedReason?: string;
  acceptedBy?: string;
  rejectedBy?: string;
}

export interface DiagnosticOrderTestRejectDTO {
  rejectedReason: string;
}

export interface DiagnosticOrderTestCancelDTO {
  cancellationReason: string;
}

export interface BulkIdsDTO {
  ids: number[];
}

export interface BulkRejectDTO {
  ids: number[];
  rejectedReason: string;
}
export interface BulkCancelDTO {
  ids: number[];
  cancellationReason: string;
}
export interface DiagnosticOrderTestResultCreateDTO {
  orderTestId: number;
  profileTestId?: number | null;

  resultValueNumber?: number | null;
  resultValueText?: string | null;

  marker?: string | null;
  normalRangeValue?: string | null;
}

export interface DiagnosticOrderTestResultUpdateDTO {
  id: number;

  orderTestId: number;
  profileTestId?: number | null;

  resultValueNumber?: number | null;
  resultValueText?: string | null;

  marker?: string | null;
  normalRangeValue?: string | null;
}

export interface DiagnosticOrderTestResultRejectDTO {
  rejectedReason: string;
}

export interface DiagnosticOrderTestResultResponseVM {
  id: number;

  orderId: number;
  orderTestId: number;
  profileTestId?: number | null;

  resultValueNumber?: number | null;
  resultValueText?: string | null;

  marker?: string | null;
  viewMarker?: string | null;
  normalRangeValue?: string | null;
  viewNormalRange?: string | null;

  processingStatus?: DiagnosticOrderTestStatus;

  approvedBy?: string | null;
  approvedDate?: string | null;

  rejectedBy?: string | null;
  rejectedDate?: string | null;
  rejectedReason?: string | null;

  reviewBy?: string | null;
  reviewDate?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface FilledProfileTestIdsParams {
  orderTestIds: number[];
}

/* ================= Diagnostic Order Test Result Technician Notes ================= */

export interface DiagnosticOrderTestResultTechnicianNote {
  id?: number;
  orderId?: number;
  orderTestId?: number;
  resultId?: number;
  note?: string;
  createdBy?: string;
  createdDate?: string;
}

export interface DiagnosticOrderTestResultTechnicianNoteCreateDTO {
  resultId: number;
  orderTestId: number;
  note: string;
}

export interface LabResultLogResponseVM {
  id: number;
  resultId: number;
  action: string;
  oldValue?: string;
  newValue?: string;
  resultDate: string;
  createdBy?: string;
}

export interface PatientArrivedCreateRequestDTO {
  patientArrivedDate?: string;
  arrivedAt?: string;
  patientArrivedNoteRad?: string;
}

export interface PatientArrivedResponseVM {
  id?: number;
  diagnosticOrderTestId?: number;

  arrivedAt?: string;
  patientArrivedNoteRad?: string;

  createdBy?: string;
  createdDate?: string;
}

export interface DiagnosticOrderTestReportCreateDTO {
  orderId: number;
  orderTestId: number;
  report: string;
  severity?: string;
}

export interface DiagnosticOrderTestReportUpdateDTO {
  id: number;
  report: string;
  severity?: string;
}

export interface DiagnosticOrderTestReportResponseVM {
  id?: number;

  orderId?: number;
  orderTestId?: number;

  report?: string;
  severity?: string;

  approvedBy?: string;
  approvedDate?: string;

  rejectedBy?: string;
  rejectedDate?: string;
  rejectedReason?: string;

  reviewBy?: string;
  reviewDate?: string;

  processingStatus?: string;
  imageStatus?: string;

  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
}

export interface DiagnosticHistoryResultVM {
  orderId: number;
  orderTestId: number;
  resultId: number;
  profileTestId: number;

  resultDate: string;

  resultValueNumber: number | null;
  resultValueText: string | null;

  processingStatus: string;
  marker: string;
  normalRangeValue: string;

  reviewDate: string | null;
}

export interface ProfileTestGroupedHistoryVM {
  profileTestId: number;

  latestProcessingStatus: string;
  latestResultDate: string;

  results: DiagnosticHistoryResultVM[];
}

export interface GeneralAssessment {
  id?: number;
  patientId?: number | null;
  encounterId?: number | null;
  positionStatus?: string | null;
  bodyMovements?: string | null;
  levelOfConsciousness?: string | null;
  facialExpression?: string | null;
  speech?: string | null;
  moodBehavior?: string | null;
  memoryRemote?: boolean;
  memoryRecent?: boolean;
  signsOfAgitation?: boolean;
  signsOfDepression?: boolean;
  signsOfSuicidalIdeation?: boolean;
  signsOfSubstanceUse?: boolean;
  isTriage?: boolean;
}

export interface ChiefComplain {
  id?: number;

  // Domain: `patient` is a required ManyToOne. On the wire we typically send `patientId`.
  patientId?: number | null;

  encounterId?: number | null;

  chiefComplaint?: string | null;
  severity?: string | null;
  onsetDateTime?: string | Date | null; // Instant
  caseUnderstanding?: string | null;

  provocation?: string | null;
  palliation?: string | null;
  quality?: string | null;
  region?: string | null;

  patientCondition?: string | null;
  isTriage?: boolean;
}

export interface EmergencyTriage {
  id?: number;
  patientId?: number | null;
  encounterId?: number | null;
  createdDate?: string | Date | null;
  lastModifiedDate?: string | Date | null;

  emergencyLevel?: string | null;

  rightEyeLightResponse?: boolean;
  rightEyePupilSize?: string | null;

  leftEyeLightResponse?: boolean;
  leftEyePupilSize?: string | null;

  hpiAdditionalNotes?: string | null;

  lifeSaving?: string | null;
  unresponsive?: string | null;
  highRisk?: string | null;

  avpuScale?: string | null;
  painScore?: string | null;

  labsRequired?: string | null;
  imagingRequired?: string | null;
  ivFluidsRequired?: string | null;
  medicationRequired?: string | null;
  ecgRequired?: string | null;
  consultationRequired?: string | null;

  destination?: string | null;
  completedDate?: string | Date | null;
}


export type EmergencyTriageCreate = Pick<EmergencyTriage, 'patientId' | 'encounterId'> &
  Partial<EmergencyTriage>;

// PUT /api/patient/emergency-triage/{id}/eye-assessment
// Matches backend `EmergencyTriageUpdateDTO`
export type EmergencyTriageEyeAssessmentUpdate = {
  id: number;
  rightEyeLightResponse: boolean;
  rightEyePupilSize?: string | null;
  leftEyeLightResponse: boolean;
  leftEyePupilSize?: string | null;
  hpiAdditionalNotes?: string | null;
};

// PUT /api/patient/emergency-triage/{id}/level-assessment
export type EmergencyTriageLevelAssessmentUpdate = Pick<
  EmergencyTriage,
  | 'id'
  | 'lifeSaving'
  | 'unresponsive'
  | 'highRisk'
  | 'avpuScale'
  | 'painScore'
  | 'labsRequired'
  | 'imagingRequired'
  | 'ivFluidsRequired'
  | 'medicationRequired'
  | 'ecgRequired'
  | 'consultationRequired'
>;

export type CTASEmergencyTriageLevelUpdate = Pick<
  EmergencyTriage,
  | 'id'
  | 'emergencyLevel'
>;

// PUT /api/patient/emergency-triage/{id}/destination
export type EmergencyTriageDestinationUpdate = Pick<EmergencyTriage, 'id' | 'destination'>;


export type BillingItemType =
  | 'MEDICATION'
  | 'LABORATORY'
  | 'RADIOLOGY'
  | 'PATHOLOGY'
  | 'SERVICE'
  | 'PROCEDURE'
  | 'VACCINE';

export type PatientServiceAndProduct = {
  id: number;
  patientId: number;
  encounterId: number;
  billingItemType: BillingItemType;

  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;
  vaccineBrandId?: number | null;

  quantity: number;
  unitPrice: number;
  discountAmount: number;
  exemptionAmount: number;
  taxAmount: number;
  currency: string;

  isBilled: boolean;
  billingInvoiceId?: number | null;
  billingInvoiceItemId?: number | null;
  serviceSource: ServiceSource;
  SourceId?: number | null;
  paymentStatus?: string | null;
  createdDate?: string | null;
  preAuthorizationStatus?: string | null;
  preAuthorizationReferenceNo?: string | null;
  preAuthorizationRequired?: boolean | null;
  /** Local (NPHIES) pre-approval reason, e.g. "Coverage limit exceeded". List responses only. */
  preAuthorizationReason?: string | null;
  itemName?: string | null;
  itemCode?: string | null;
  priceSource?: string | null;
  netAmount?: number | null;
  patientShareAmount?: number | null;
  insuranceShareAmount?: number | null;
  clinicalStatus?: string | null;
  // MEDICATION: UOM unit the quantity is charged in (null = the brand's price base unit)
  uomGroupUnitId?: number | null;
};

export enum ServiceSource {
  LABORATORY = 'LABORATORY',
  RADIOLOGY = 'RADIOLOGY',
  PROCEDURE = 'PROCEDURE',
  CONSULTATION_PORTAL = 'CONSULTATION_PORTAL',
  SERVICE_AND_PRODUCT = 'SERVICE_AND_PRODUCT',
  DENTAL_PROCEDURE = 'DENTAL_PROCEDURE',
  ENCOUNTER_DEFAULT_SERVICE = 'ENCOUNTER_DEFAULT_SERVICE',
  PRESCRIPTION = 'PRESCRIPTION',
  VACCINATION = 'VACCINATION',
}

export type PatientServiceProductCreateDTO = {
  patientId: number;
  encounterId: number;
  billingItemType: BillingItemType;

  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;

  quantity: number;
  unitPrice: number;
  discountAmount?: number | null;
  exemptionAmount?: number | null;
  taxAmount?: number | null;
  currency: string;
  serviceSource: ServiceSource;
  SourceId?: number | null; // ID of the source entity (e.g., diagnostic order test ID, procedure ID, etc.)
  acceptUncoveredAsCash?: boolean | null;
  uomGroupUnitId?: number | null;
  vaccineBrandId?: number | null;
};

export type PatientServiceProductUpdateDTO = {
  id: number;
  billingItemType: BillingItemType;

  brandMedicationId?: number | null;
  diagnosticTestId?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;

  quantity: number;
  unitPrice: number;
  discountAmount?: number | null;
  exemptionAmount?: number | null;
  taxAmount?: number | null;
  currency: string;

  isBilled?: boolean | null;
  billingInvoiceId?: number | null;
  billingInvoiceItemId?: number | null;
  uomGroupUnitId?: number | null;
  vaccineBrandId?: number | null;
};

// =============================
//  Consultation
// =============================

export type ConsultationStatus =
  | 'REQUESTED'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'READY'
  | 'SUBMITTED';

export type ConsultationLevel = 'CRITICAL' | 'URGENT' | 'ROUTINE';

export type DestinationType = 'DEPARTMENT' | 'CONSULTANT';

export interface Consultation {
  id?: number;

  patientId?: number | null;
  encounterId: number;

  fromFacilityId: number;
  toFacilityId: number;
  fromDepartmentId: number;
  toDepartmentId?: number | null;

  consultationNumber?: number | null;

  destinationType: DestinationType;
  consultationType: string;
  consultantSpeciality?: string | null;
  consultationMethod: string;
  practitionerId?: number | null;
  consultationLevel: ConsultationLevel;
  consultationContent: string;

  notes?: string | null;
  extraDocument?: string | null;
  approvalNumber?: number | null;

  status: ConsultationStatus;

  responseDate?: string | null;
  responseBy?: string | null; // ✅ String - CAPTURE من SecurityUtils
  responseText?: string | null;

  rejectedDate?: string | null;
  rejectedBy?: string | null; // ✅ String - CAPTURE من SecurityUtils
  rejectReason?: string | null;

  cancellationReason?: string | null;
  cancelledDate?: string | null;
  cancelledBy?: string | null; // ✅ String - CAPTURE من SecurityUtils

  confirmedDate?: string | null;
  confirmedBy?: string | null; // ✅ String - CAPTURE من SecurityUtils

  submittedDate?: string | null;
  submittedBy?: string | null; // ✅ String - CAPTURE من SecurityUtils

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

// DTOs - Create
export interface ConsultationCreateVM {
  patientId: number;
  encounterId: number;
  fromFacilityId: number;
  toFacilityId: number;
  fromDepartmentId: number;
  toDepartmentId?: number | null;
  consultationType: string;
  consultantSpeciality?: string | null;
  practitionerId?: number | null;
  destinationType: DestinationType;
  consultationMethod: string;
  consultationLevel: ConsultationLevel;
  consultationContent: string;
  notes?: string | null;
  extraDocument?: string | null;
  approvalNumber?: number | null;
}

// Update
export interface ConsultationUpdateVM {
  id: number;
  destinationType: DestinationType;
  toFacilityId: number;
  toDepartmentId?: number | null;
  consultantSpeciality?: string | null;
  practitionerId?: number | null;
  consultationMethod: string;
  consultationType: string;
  consultationLevel: ConsultationLevel;
  consultationContent: string;
  notes?: string | null;
  extraDocument?: string | null;
  approvalNumber?: number | null;
}

// Cancel - بس reason، الـ cancelledBy من SecurityUtils
export interface ConsultationCancelVM {
  cancellationReason: string;
}

// Reject - بس reason، الـ rejectedBy من SecurityUtils
export interface ConsultationRejectVM {
  reason: string;
}

// Response - بس responseText، الـ responseBy من SecurityUtils
export interface ConsultationResponseVM {
  responseText: string;
}

// Submit
export interface ConsultationSubmitRequestVM {
  consultationIds: number[];
}

export interface ConsultationSubmitErrorVM {
  consultationId: number;
  consultationNumber: number;
  error: string;
}

export interface ConsultationSubmitResultVM {
  submittedCount: number;
  errors: ConsultationSubmitErrorVM[];
}

// export type DiagnosticStatus = 'NEW' | 'SUBMITTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface TelephonicConsultations {
  id?: number;
  patientId?: number | null;
  encounterId: number;
  practitionerId: number;
  dateOfCall: string;
  consultationContent: string;
  approvalNumber?: number | null;
  notes?: string | null;
  extraDocumentation?: string | null;
  status?: string | null;
  cancellationReason?: string | null;
  cancelledAt?: string | null;
  cancelledBy?: string | null; // ✅ String
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface TelephonicConsultationCreateVM {
  patientId: number;
  encounterId: number;
  practitionerId: number;
  dateOfCall: string;
  consultationContent: string;
  approvalNumber?: number | null;
  notes?: string | null;
  extraDocumentation?: string | null;
}

export interface TelephonicConsultationUpdateVM {
  id: number;
  practitionerId: number;
  dateOfCall: string;
  consultationContent: string;
  approvalNumber?: number | null;
  notes?: string | null;
  extraDocumentation?: string | null;
}

export interface TelephonicConsultationCancelVM {
  reason: string;
}
export type NextOfKin = {
  id: number;
  patientId: number;
  name: string;
  relationship: string;
  address: string;
  email: string;
  mobileNumber: string;
  telephone?: string | null;
  internationalNumber?: string | null;
  landlineNumber?: string | null;
};

export type NextOfKinCreateDTO = {
  patientId: number;
  name: string;
  relationship: string;
  address: string;
  email: string;
  mobileNumber: string;
  telephone?: string | null;
  internationalNumber?: string | null;
  landlineNumber?: string | null;
};

export type NextOfKinUpdateDTO = {
  name: string;
  relationship: string;
  address: string;
  email: string;
  mobileNumber: string;
  telephone?: string | null;
  internationalNumber?: string | null;
  landlineNumber?: string | null;
};
export interface EncounterAssessment {
  id?: number;
  patientId: number | null;
  userId: number | null;
  encounterId: number | null;
  assessment: string | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface EncounterPlan {
  id?: number;
  patientId: number | null;
  encounterId: number | null;
  goals: string | null;
  treatmentPlan: string | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientDiagnosis {
  id?: number;
  patientId: number | null;
  encounterId: number | null;
  diagnosisId: number | null;
  type: string | null;
  suspected: boolean | null;
  major: boolean | null;
  /** How long before the visit the complaint started (e.g. 3 DAYS); required for the primary diagnosis of an insurance visit */
  onsetDuration?: number | null;
  onsetDurationUnit?: string | null;
  /** Visit date minus the onset duration (YYYY-MM-DD), counted by the server */
  onsetDate?: string | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}
export interface EncounterAssessment {
  id?: number;
  patientId: number | null;
  encounterId: number | null;
  assessment: string | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface EncounterPlan {
  id?: number;
  patientId: number | null;
  encounterId: number | null;
  goals: string | null;
  treatmentPlan: string | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface PatientDiagnosis {
  id?: number;
  patientId: number | null;
  encounterId: number | null;
  diagnosisId: number | null;
  type: string | null;
  suspected: boolean | null;
  major: boolean | null;

  createdBy?: string | null;
  createdDate?: Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: Date | null;
}

export interface VitalSigns {
    id?: number;

    patientId: number;
    encounterId: number;

    bloodPressureSystolic?: number | null;
    bloodPressureDiastolic?: number | null;
    measurementSite?: string | null;

    heartRate?: number | null;
    temperature?: number | null;
    oxygenSaturation?: number | null;
    respiratoryRate?: number | null;

    fluidStatus?: string | null;
    edema?: string | null;
    urineOutput?: string | null;

    isTriage?: boolean | null;
    isActive: boolean;

    notes?: string | null;

    createdDate?: Date | string | null;
    lastModifiedDate?: Date | string | null;
}

export interface RandomBloodSugar {
  id?: number;
  patientId: number;
  encounterId: number;
  randomBloodGlucose?: string | null;
  isActive: boolean;
  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface BodyMeasurements {
  id?: number;

  patientId: number;
  encounterId: number;

  weight?: number | null;
  height?: number | null;
  headCircumference?: number | null;

  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface PatientObservationsComplaints {
  id?: number;

  patientId: number;

  encounterId: number;

  reasonOfVisit?: string | null;

  byPatient?: boolean;

  sourceOfInformation?: string | null;

  latestFunctionalStatus?: string | null;

  latestCognitiveCheck?: string | null;

  patientConditions?: string | null;

  isActive: boolean;

  functionalStatus?: string | null;

  cognitiveCheck?: string | null;

  bloodGroup?: string | null;

  // Female patients only.
  isPregnant?: boolean | null;

  isLactating?: boolean | null;

  createdDate?: Date | string | null;

  lastModifiedDate?: Date | string | null;
}

export interface PainAssessment {
  id?: number;

  patientId: number;
  encounterId: number;

  painDegree?: string | null;
  painLevel?: 'NO_PAIN' | 'MILD' | 'MODERATE' | 'SEVERE' | string | null;
  painAssessmentType?: 'NUMERIC' | 'FLACC' | 'FACES' | string | null;
  painDescription?: string | null;

  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}

export interface AdditionalMeasurements {
  id?: number;

  patientId: number;
  encounterId: number;

  ageGroup: string;
  hearingTest?: string | null;

  dehydration?: boolean;
  nasalFlaring?: boolean;
  responseToLight?: boolean;
  pupilResponse?: boolean;
  abilityToFollowTarget?: boolean;
  colorTesting?: boolean;
  fallRisk?: boolean;
  visionProblemsAffectingFunction?: boolean;
  hearingProblemsAffectingFunction?: boolean;

  details?: string | null;
  actionToTake?: string | null;

  isActive: boolean;

  createdDate?: Date | string | null;
  lastModifiedDate?: Date | string | null;
}
export interface SampleLabelVM {
  orderTestId: number;
  patientName: string;
  facilityName: string;
  mrn: string;
  testName: string;
  sampleDateTime: string;
  sampleQuantity: number;
  sampleUnit: string;
};

export interface PatientRelation {
  patientId: number;
  relativePatientId: number;
  relationType: string;
  categoryType?: string | null;
  isActive?: boolean;
}

/**
 * relations_matrix response
 */
export interface RelationsMatrix {
  id: number;
  firstPatientGender: string | null;
  secondPatientGender: string | null;
  firstRelationCode: string;
  secondRelationCode: string;
}
export interface PatientAdministrativeWarningsResponseVM {
  id: number;
  patient?: PatientBasicInformationResponseVM | null;
  warningType: string;
  description?: string | null;
  resolved?: boolean | null;
  resolvedBy?: string | null;
  resolvedDate?: string | null;
  undoResolvedBy?: string | null;
  undoResolvedDate?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface PatientAdministrativeWarningsCreateDTO {
  patientId: number;
  warningType: string;
  description?: string;
}
export interface ReferralRequest {
  id: number | undefined;

  patientId: number;
  encounterId: number | null;

  referralType: string;

  fromFacilityId: number;
  toFacilityId: number;

  fromDepartmentId: number;
  toDepartmentId: number;

  referralReason: string;

  priority: string | null;

  status?: string;

  rejectReason?: string | null;
  rejectedDate?: string | null;
  rejectedBy?: string | null;

  acceptedDate?: string | null;
  acceptedBy?: string | null;
}

export interface ConfigurationUser {
  id: number;
  login?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  jobRole?: string;
}

export interface ConfigurationCreateVM {
  facilityId?: number;
  /** Form-only. Sent to the API as userIds. */
  userId?: number;
  userIds?: number[];
  key: string;
  value: string;
  valueType: string;
  referenceType: string;
  description: string;
  isActive?: boolean;
}

export interface ConfigurationUpdateVM {
  id: number;
  facilityId?: number;
  /** Form-only. Sent to the API as userIds. */
  userId?: number;
  userIds?: number[];
  key: string;
  value: string;
  valueType: string;
  referenceType: string;
  description: string;
  isActive?: boolean;
}

export interface Configuration {
  id: number;
  scopeType?: string;
  facility?: Facility;
  users?: ConfigurationUser[];
  key: string;
  value: string;
  valueType: string;
  referenceType: string;
  description: string;
  isActive?: boolean;
}

export type PatientInformationReportVM = {
  patientId: number
  fullName: string
  mrn: string
  dateOfBirth: string
  age: number
  gender: string
  photoUrl?: string

  documentType?: string
  documentNumber?: string

  mobileNumber?: string
  secondaryPhone?: string
  email?: string
  address?: string
  city?: string
  state?: string
  country?: string

  emergencyName?: string
  emergencyRelationship?: string
  emergencyPhone?: string

  registrationDate?: string
  insuranceProvider?: string
  policyNumber?: string

  preferredHealthProfessional?: string
}

export type PatientLabelVM = {
  patientId: number
  patientFullName: string
  mrn: string
  dateOfBirth: string
  age: number
  gender: string
  registrationDate: string
}

export type PatientWristbandVM = {
  fullName: string
  medicalRecordNumber: string
  dateOfBirth: string
  gender: string

  barcode: string
  qrCode: string

  allergyAlert?: string
  bloodGroup?: string

  admissionDateTime?: string
  facilityName?: string
}

export interface NurseSummaryPatientInfoVM {
  patientId: number;
  fullName: string;
  medicalRecordNumber: string;
  dateOfBirth: string | null;
  age: number | null;
  gender: string | null;
}

export interface NurseSummaryEncounterInfoVM {
  encounterId: number;
  encounterNumber: string | null;
  encounterDate: string | null;
  encounterType: string | null;
  encounterReason: string | null;
  priority: string | null;
  status: string | null;
  chiefComplaint: string | null;
  facilityName: number | null;
  departmentName: number | null;
  createdDate: string | null;
}

export interface NurseSummaryObservationVM {
  reasonOfVisit: string | null;
  functionalStatus: string | null;
  patientConditions: string | null;
  cognitiveCheck: string | null;
}

export interface NurseSummaryVitalSignsVM {
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  measurementSite: string | null;
  heartRate: number | null;
  temperature: number | null;
  oxygenSaturation: number | null;
  respiratoryRate: number | null;
  notes: string | null;
}

export interface NurseSummaryBodyMeasurementsVM {
  weight: number | null;
  height: number | null;
  headCircumference: number | null;
}

export interface NurseSummaryAdditionalMeasurementsVM {
  ageGroup: string | null;
  hearingTest: string | null;
  dehydration: boolean | null;
  nasalFlaring: boolean | null;
  responseToLight: boolean | null;
  pupilResponse: boolean | null;
  abilityToFollowTarget: boolean | null;
  colorTesting: boolean | null;
  fallRisk: boolean | null;
  visionProblemsAffectingFunction: boolean | null;
  hearingProblemsAffectingFunction: boolean | null;
  details: string | null;
  actionToTake: string | null;
}

export interface NurseSummaryAllergyVM {
  id: number;
  allergenType: string | null;
  allergenId: number | null;
  severity: string | null;
  criticality: string | null;
  certainty: string | null;
  treatmentStrategy: string | null;
  onset: string | null;
  onsetDate: string | null;
  typeOfPropensity: string | null;
  byPatient: boolean | null;
  sourceOfInformation: string | null;
  allergicReactions: string | null;
  note: string | null;
  status: string | null;
}

export interface NurseSummaryWarningVM {
  id: number;
  warningType: string | null;
  warning: string | null;
  severity: string | null;
  onsetDate: string | null;
  byPatient: boolean | null;
  sourceOfInformation: string | null;
  note: string | null;
  actionTaken: string | null;
  status: string | null;
}

export interface NurseSummaryVaccinationVM {
  id: number;
  vaccineId: number | null;
  vaccineBrandId: number | null;
  vaccineDoseId: number | null;
  vaccineLotNumber: string | null;
  dateAdministered: string | null;
  status: string | null;
  administeredLocation: string | null;
  administrationReactions: string | null;
  isExternalFacility: boolean | null;
  externalFacilityName: string | null;
  notes: string | null;
}

export interface NurseSummaryServiceProductVM {
  id: number;
  category: string | null;
  serviceId: number | null;
  productId: number | null;
  quantity: number | null;
}

export interface NurseSummaryReportVM {
  patientInfo: NurseSummaryPatientInfoVM | null;
  encounterInfo: NurseSummaryEncounterInfoVM | null;
  observation: NurseSummaryObservationVM | null;
  vitalSigns: NurseSummaryVitalSignsVM | null;
  bodyMeasurements: NurseSummaryBodyMeasurementsVM | null;
  additionalMeasurements: NurseSummaryAdditionalMeasurementsVM | null;
  allergies: NurseSummaryAllergyVM[];
  warnings: NurseSummaryWarningVM[];
  vaccinations: NurseSummaryVaccinationVM[];
  servicesAndProducts: NurseSummaryServiceProductVM[];
  generatedAt: string | null;
}

export type PolicyDefinition = {
  id?: number;
  facilityId?: number;
  facilityName?: string;
  code: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
};

export type PolicyDefinitionCreateDTO = {
  facilityId: number;
  code: string;
  name: string;
  description?: string | null;
};

export type PolicyDefinitionUpdateDTO = {
  id: number;
  facilityId: number;
  code: string;
  name: string;
  description?: string | null;
};

export type PolicyResourceType = string;

export type PolicyAssignment = {
  id?: number;
  policyId: number;
  policy?: PolicyDefinition;
  facilityId: number;
  resourceType: PolicyResourceType;
  resourceId: number;
  isActive?: boolean;
  isRequired?: boolean;
};

export type PolicyAssignmentCreateDTO = {
  policyId: number;
  resourceType: PolicyResourceType;
  resourceId: number;
  isRequired: boolean;
};

export type PolicyAssignmentUpdateDTO = {
  id: number;
  isRequired: boolean;
};
export type AppointmentPolicyAssignment = {
  id?: number;
  policyId: number;
  policyAssignmentId: number;
  appointment: AppointmentFromTemplate;
  isApplied?: boolean;
  isRequired?: boolean;
};
export type AppointmentPolicyAssignmentResponseVM = {
  id?: number;
  policyId: number;
  policyAssignmentId: number;
  appointment: AppointmentFromTemplate;
  isApplied?: boolean;
  isRequired?: boolean;
  policyName?: string;
  policyCode?: string;
};

export type AppointmentPolicyAssignmentAppliedUpdateDTO = {
  id: number;
  isApplied: boolean;
};

export type AppointmentPolicyAssignmentAppliedBulkUpdateDTO = {
  updates: AppointmentPolicyAssignmentAppliedUpdateDTO[];
};

export type SkillDefinition = {
  id?: number;
  facilityId?: number;
  facilityName?: string;
  code: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
  type?: string;
};

export type SkillDefinitionCreateDTO = {
  facilityId: number;
  code: string;
  name: string;
  description?: string | null;
  type: string;
};

export type SkillDefinitionUpdateDTO = {
  id: number;
  facilityId: number;
  code: string;
  name: string;
  description?: string | null;
  type: string;
};
export type PatientDiagnosisFlag = {
  encounterId: number;
  hasPrimaryDiagnoses: boolean;
};
export interface Room {
  id?: number;
  facilityId: number | null;
  departmentType: string | null;
  departmentId: number | null;
  name: string;
  type: string | null;
  floor?: string | null;
  isSpecificGender: boolean;
  gender?: string | null;
  isActive: boolean;
  appointable?: boolean | null;
  parallelCapacityValue: number | null;
  defaultDurationMinutes?: number | null;
  defaultBufferBeforeMinutes?: number | null;
  defaultBufferAfterMinutes?: number | null;
}

export interface Bed {
  id?: number;
  roomId: number | null;
  name: string;
  locationDetails?: string | null;
  type: string | null;
  status: string | null;
  isActive: boolean;
}

export interface BedRoomService {
  id?: number;
  roomId: number | null;
  serviceId: number | null;
  bedSpecific: boolean;
  bedId?: number | null;
  rule?: string | null;
  isActive: boolean;
}
export interface EncounterAssignToBed {
  id?: number;
  encounter?: any | null;
  patient?: any | null;
  roomId: number | null;
  bedId: number | null;
  departmentId: number | null;
  admissionReason?: string | null;
  assignedAt?: string | null;
  releasedAt?: string | null;
  isActive: boolean;
}
export interface BedTransaction {
  id?: number;
  encounter?: any | null;
  patient?: any | null;
  fromRoomId?: number | null;
  fromBedId?: number | null;
  toRoomId?: number | null;
  toBedId?: number | null;
  departmentId: number | null;
  transactionType: string | null;
  transactionDate?: string | null;
}
export interface PatientEncounterDischarge {
  encounterId: number | null;
  dischargeType: string | null;
  dischargeAt: Date | string | null;
  investigationNotPerformedReason?: string | null;
}
export interface SurgicalHistory {
  id?: number;
  patientId: number;
  surgery: string | null;
  facility: string | null;
  anesthesiaType: string | null;
  dateOfSurgery: string | Date | number | null;
  complications: string | null;
  adverseReactionsToAnesthesia: string | null;
  hasImplantsOrDevices: boolean | null;
  implantsOrDevicesDescription: string | null;
  patientIsFree: boolean;
  freeText: string | null;
  status?: string | null;
  cancelledBy?: string | null;
  cancelledDate?: string | Date | null;
  cancellationReason?: string | null;
  createdBy?: string | null;
  createdDate?: string | Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | Date | null;
}

export interface SocialHistory {
  id?: number | null;
  patientId: number;
  isCurrentSmoker: boolean | null;
  smokeStartDate: string | Date | number | null;
  cigaretteAmount: number | null;
  cigaretteType: string | null;
  isPreviousSmoker: boolean | null;
  smokeQuitDate: string | Date | number | null;
  exposureToSecondHandSmoke: boolean | null;
  alcoholConsumption: boolean | null;
  typeOfAlcohol: string | null;
  alcoholSinceWhen: string | Date | number | null;
  substanceUse: boolean | null;
  route: string | null;
  frequency: string | null;
  physicalLimitation: string | null;
  diagnosedEatingDisorders: string | null;
  patientIsFree: boolean;
  freeText: string | null;
  status?: string | null;
  cancelledBy?: string | null;
  cancelledDate?: string | Date | null;
  cancellationReason?: string | null;
  createdBy?: string | null;
  createdDate?: string | Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | Date | null;
}

export interface FamilyHistory {
  id?: number;
  patientId: number;
  condition: string | null;
  relation: string | null;
  inheritedDiseases: boolean | null;
  patientIsFree?: boolean;
  freeText?: string | null;
  status?: string | null;
  cancelledBy?: string | null;
  cancelledDate?: string | Date | null;
  cancellationReason?: string | null;
  createdBy?: string | null;
  createdDate?: string | Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | Date | null;
}

export interface Hospitalization {
  id?: number;
  patientId: number;
  facility: string | null;
  reason: string | null;
  admissionType: string | null;
  dateOfAdmission: string | Date | null;
  admissionDurationType?: 'YEARS' | 'MONTHS' | 'DAYS' | null;
  admissionDuration?: number | null;
  lengthOfStayDays?: number | null;
  outcomes?: string | null;
  medicalInterventionsPerformed?: string | null;
  patientIsFree?: boolean;
  freeText?: string | null;
  status?: string | null;
  cancelledBy?: string | null;
  cancelledDate?: string | Date | null;
  cancellationReason?: string | null;
  createdBy?: string | null;
  createdDate?: string | Date | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | Date | null;
}

export interface CurrentMedication {
  id?: number;
  patientId: number;
  activeIngredientId: number | null;
  dosage?: number | null;
  unit?: string | null;
  frequency?: string | null;
  startDate: string | Date | null;
  startDurationType?: 'YEARS' | 'MONTHS' | 'DAYS' | null;
  startDuration?: number | null;
  patientIsFree?: boolean;
  freeText?: string | null;
}

export type CurrentMedicationCreate = CurrentMedication;

export type CurrentMedicationUpdate = CurrentMedication & {
  id: number;
};

export type CurrentMedicationForm = CurrentMedication & {
  id?: number;
};


  export interface PatientUccMedicationOrder {
    id?: number;

    patientId: number;
    encounterId: number;

    activeIngredientId: number;

    instructionType: 'MANUAL_INSTRUCTIONS' | 'CUSTOM_INSTRUCTIONS';
    instructionText?: string | null;

    dose?: number | null;
    doseUnit?: string | null;
    route?: string | null;
    frequency?: string | null;

    isHighAlert?: boolean | null;

    status?:
    | 'WAITING_DOUBLE_CHECK'
    | 'ADMINISTERED'
    | 'CANCELLED'
    | 'DISCARDED'
    | 'NEW'
    | 'SUBMITTED';

    submittedDate?: string | Date | null;
    submittedBy?: string | null;

    administeredDate?: string | Date | null;
    administeredBy?: string | null;

    doubleCheckedDate?: string | Date | null;
    doubleCheckedBy?: string | null;

    discardedDate?: string | Date | null;
    discardedBy?: string | null;
    discardReason?: string | null;

    cancelledDate?: string | Date | null;
    cancelledBy?: string | null;
    cancellationReason?: string | null;
    createdBy?: string | null;
    createdDate?: string | Date | null;
    lastModifiedBy?: string | null;
    lastModifiedDate?: string | Date | null;
  }

  export interface PatientUccMedicationOrderGroup {
    orderGroupId: number;

    patientId: number;
    encounterId: number;
    activeIngredientId: number;

    instructionType: 'MANUAL_INSTRUCTIONS' | 'CUSTOM_INSTRUCTIONS';

    instructionText?: string | null;

    dose?: number | null;
    doseUnit?: string | null;
    route?: string | null;

    frequency?: string | null;
    frequencyNumber?: number | null;
    frequencyUnit?: string | null;
    duration?: number | null;
    startTime?: string | null;

    doseCount: number;

    isHighAlert?: boolean | null;

    status?:
      | 'WAITING_DOUBLE_CHECK'
      | 'ADMINISTERED'
      | 'CANCELLED'
      | 'DISCARDED'
      | 'NEW'
      | 'SUBMITTED'
      // Doses with mixed statuses
      | 'PARTIALLY';

    submittedDate?: string | Date | null;
    submittedBy?: string | null;

    cancelledBy?: string | null;
    cancelledDate?: string | null;
    cancellationReason?: string | null;
    // True while some dose is still NEW or SUBMITTED
    hasOpenDoses?: boolean | null;

    createdBy?: string | null;
    createdDate?: string | Date | null;

    lastModifiedBy?: string | null;
    lastModifiedDate?: string | Date | null;
  }

// ------------------- Dental Procedures -------------------

export interface DentalProcedureResponseVM {
  id?: number;
  patientId?: number;
  encounterId?: number;
  toothNumbers?: string[];
  surface?: string;
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  procedureId?: number | null;
  serviceId?: number | null;
  cdtCodeId?: number | null;
  notes?: string | null;
  informedConsentObtained?: boolean | null;
  treatmentOutcome?: string | null;
  cancelled?: boolean;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
  /** The insurance state of each tooth, from its billing line. */
  toothApprovals?: DentalToothApproval[];
}

export type DentalToothApprovalStatus =
  | 'NO_APPROVAL_NEEDED'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'PARTIALLY_APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface DentalToothApproval {
  /** Null for a procedure for all teeth (one billing line without a tooth). */
  toothNumber: string | null;
  status: DentalToothApprovalStatus;
}

export interface DentalProcedureCreateDTO {
  patientId: number;
  encounterId: number;
  toothNumbers: string[];
  surface: string;
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  procedureId: number;
  serviceId?: number | null;
  cdtCodeId?: number | null;
  notes?: string | null;
  informedConsentObtained?: boolean | null;
  treatmentOutcome?: string | null;
  acceptUncoveredAsCash?: boolean | null;
}

export interface DentalProcedureUpdateDTO {
  id: number;
  toothNumbers: string[];
  surface: string;
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  procedureId: number;
  serviceId?: number | null;
  cdtCodeId?: number | null;
  notes?: string | null;
  informedConsentObtained?: boolean | null;
  treatmentOutcome?: string | null;
}

export interface DentalHistory {
  id?: number;
  patientId?: number;
  encounterId?: number;
  historyText?: string;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface PatientFamilyEducation {
  id?: number;
  patientId?: number;
  encounterId?: number;
  topic?: string;
  method?: 'VERBAL' | 'WRITTEN' | 'DEMONSTRATION' | 'VIDEO' | 'HANDOUT' | null;
  effectiveness?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface GlasgowComaScaleAssessment {
  id?: number;
  encounter?: any | null;
  patient?: any | null;

  eyeOpening: string | null;
  eyeOpeningScore?: number | null;

  verbalResponse: string | null;
  verbalResponseScore?: number | null;

  motorResponse: string | null;
  motorResponseScore?: number | null;

  totalScore?: number | null;
  scoreInterpretation?: string | null;
}

// ------------------- Waseel Eligibility -------------------

export interface EligibilityCheckRequest {
  patientId?: number | null;
  patientInsuranceId?: number | null;
  serviceDate?: string | null;
  benefits?: boolean | null;
  discovery?: boolean | null;
  validation?: boolean | null;
  transfer?: boolean | null;
  emergency?: boolean | null;
  destinationId?: string | null;
}

export interface EligibilityCheckResult {
  eligibilityRequestId?: number | null;
  apiStatus?: string | null;
  statusCode?: string | null;
  message?: string | null;
  eligibilityResponseId?: string | null;
  eligibilityResponseUrl?: string | null;
  requestStatus?: string | null;
  /** False when the payer answered that the patient is not eligible; null when the check did not tell. */
  eligible?: boolean | null;
  notEligibleReason?: string | null;
}

export interface EligibilityCheckResponse {
  eligibilityRequestId?: number | null;
  apiStatus?: string | null;
  statusCode?: string | null;
  message?: string | null;
  eligibilityResponseId?: string | null;
  eligibilityResponseUrl?: string | null;
  requestStatus?: string | null;
  eligible?: boolean | null;
  notEligibleReason?: string | null;
}

// ------------------- Waseel Pre-Authorization -------------------

export interface PreAuthorizationTrackingItemResponse {
  id?: number | null;
  sequence?: number | null;
  itemType?: string | null;
  itemCode?: string | null;
  itemDescription?: string | null;
  nonStandardCode?: string | null;
  nonStandardDesc?: string | null;
  isPackage?: boolean | null;
  isMaternity?: boolean | null;
  quantity?: number | string | null;
  quantityCode?: string | null;
  unitPrice?: number | string | null;
  discount?: number | string | null;
  factor?: number | string | null;
  taxPercent?: number | string | null;
  tax?: number | string | null;
  patientSharePercent?: number | string | null;
  patientShare?: number | string | null;
  payerShare?: number | string | null;
  net?: number | string | null;
  startDate?: string | null;
  endDate?: string | null;
  waseelItemId?: number | null;
  itemDecision?: string | null;
  reasonCodes?: string | null;
}

export interface PreAuthorizationTrackingResponse {
  id?: number | null;

  patientId?: number | null;
  encounterId?: number | null;
  patientInsuranceId?: number | null;
  payorId?: number | null;
  payorPlanId?: number | null;

  providerId?: string | null;
  providerNphiesId?: string | null;

  transactionId?: number | null;
  outgoingTransactionId?: string | null;
  approvalRequestId?: number | null;
  approvalResponseId?: number | null;
  preAuthRefNo?: string | null;

  eligibilityResponseId?: string | null;
  eligibilityResponseUrl?: string | null;
  eligibilityOfflineId?: string | null;
  eligibilityOfflineDate?: string | null; // LocalDate -> string (YYYY-MM-DD)

  dateOrdered?: string | null; // LocalDate -> string (YYYY-MM-DD)

  payeeId?: number | null;
  payeeType?: string | null;

  preauthType?: string | null;
  preauthSubType?: string | null;

  episodeId?: string | null;
  prescription?: string | null;

  transfer?: boolean | null;
  isNewBorn?: boolean | null;
  destinationId?: string | null;

  encounterStatus?: string | null;
  encounterClass?: string | null;
  serviceType?: string | null;
  serviceEventType?: string | null;
  serviceProvider?: number | null;
  encounterStartDate?: string | null; // LocalDate -> string (YYYY-MM-DD)
  encounterEndDate?: string | null; // LocalDate -> string (YYYY-MM-DD)

  totalNet?: number | string | null; // BigDecimal

  /** Status read from Waseel (or the local decision): QUEUED, PENDED, APPROVED, PARTIAL, REJECTED, ERROR, CANCELLED. */
  requestStatus?: string | null;
  /** What the request status means, shown as a tooltip. */
  requestStatusDescription?: string | null;
  /** Raw status stored for the request (Waseel HTTP/search status or local decision text). */
  status?: string | null;
  outcome?: string | null;
  message?: string | null;
  disposition?: string | null;
  statusReason?: string | null;

  isCancelled?: boolean | null;
  cancelReason?: string | null;
  cancelStatus?: string | null;
  cancelOutcome?: string | null;
  cancelMessage?: string | null;

  searchCompleted?: boolean | null;
  canCommunicate?: boolean | null;
  canCancel?: boolean | null;
  canResubmit?: boolean | null;
  resubmittedFromId?: number | null;
  resubmittedAsId?: number | null;
  waseelClaimItemIds?: number[] | null;
  items?: PreAuthorizationTrackingItemResponse[] | null;
  communicationCount?: number | null;

  createdDate?: string | null; // Instant -> string (ISO)
  createdBy?: string | null;
  lastModifiedDate?: string | null; // Instant -> string (ISO)
  lastModifiedBy?: string | null;
}

export interface PreAuthorizationCommunicationPayloadHistory {
  contentType?: 'TEXT' | 'ATTACHMENT' | 'TEXT_AND_ATTACHMENT' | string | null;
  payloadValue?: string | null;
  claimItemId?: number | null;
  attachmentId?: number | null;
  attachmentName?: string | null;
  attachmentType?: string | null;
  sizeBytes?: number | null;
  isSentToWaseel?: boolean | null;
  downloadUrl?: string | null;
}

export interface PreAuthorizationCommunicationHistoryResponse {
  trackId?: number | null;
  trackType?: string | null;
  status?: string | null;
  outcome?: string | null;
  message?: string | null;
  communicationId?: number | null;
  transactionId?: number | null;
  approvalResponseId?: number | null;
  createdDate?: string | null;
  createdBy?: string | null;
  payloads?: PreAuthorizationCommunicationPayloadHistory[] | null;
}

export interface EncounterPreAuthorizationRefreshItem {
  patientServiceProductId?: number | null;
  preAuthorizationRequestId?: number | null;
  approvalRequestId?: number | null;
  preAuthorizationStatus?: string | null;
  waseelStatus?: string | null;
  canPayAsCash?: boolean | null;
  canClonePreAuthorization?: boolean | null;
}

export interface EncounterPreAuthorizationRefreshResponse {
  encounterId?: number | null;
  refreshedRequestCount?: number | null;
  approvedItemCount?: number | null;
  rejectedItemCount?: number | null;
  pendingItemCount?: number | null;
  canCloseCalculation?: boolean | null;
  message?: string | null;
  items?: EncounterPreAuthorizationRefreshItem[] | null;
}

export interface PreAuthorizationCommunicationRequest {
  preAuthorizationId?: number;
  claimResponseId?: number;
  payloads?: {
    attachmentName?: string;
    attachmentType?: string;
    claimItemId?: number;
    createdDate?: string;
    payloadAttachment?: string;
    payloadValue?: string;
    attachmentId?: number;
  }[];
}

export type CancelReason =
  | 'SERVICE_NOT_PERFORMED'
  | 'WRONG_INFORMATION'
  | 'TRANSACTION_ALREADY_SUBMITTED';

export type LocalPreAuthorizationDecision = 'APPROVED' | 'PARTIAL' | 'REJECTED';

export type LocalPreAuthorizationDecisionRequest = {
  decision: LocalPreAuthorizationDecision;
  note?: string | null;
  /** Insurance amount approved on a PARTIAL decision. */
  approvedAmount?: number | null;
};

/** Contract split of a local pre-approval request line. */
export type LocalPreAuthorizationCoverageResponse = {
  netAmount: number;
  patientShare: number;
  insuranceShare: number;
};

export type PreAuthorizationCancelRequest = {
  preAuthorizationId?: number;
  approvalRequestId?: number;
  cancelReason?: CancelReason;
};

  export interface PatientProblem {
    id?: number;
    patient?: any | null;

    condition: string | null;
    dateOfDiagnosis?: string | Date | null;
    diagnosisDurationType?: 'YEARS' | 'MONTHS' | 'DAYS' | null;
    diagnosisDuration?: number | null;
    conditionStatus: string | null;
    type: string | null;
    dateOfResolution?: string | Date | null;
    byPatient: boolean | null;
    sourceOfInformation?: string | null;

    patientIsFree: boolean;
    freeText?: string | null;

    status?: string | null;
    cancelledBy?: string | null;
    cancelledDate?: string | Date | null;
    cancellationReason?: string | null;
    createdBy?: string | null;
    createdDate?: string | Date | null;
    lastModifiedBy?: string | null;
    lastModifiedDate?: string | Date | null;
  }

export interface OCRParsingResponseDTO {
   type: string | null;
   documentNumber: number | null;
   familyName: string | null;
   givenNames: string | null;
   nationality: string | null,
   dateOfBirth: Date | null,  // change it later
   sex : string | null, // change it later
   placeOfBirth: string;
}

export interface MedicationTestValidationPatient {
  mrn: string;
  fullName?: string;
  gender?: string;
  dob?: string;
  [k: string]: any;
}

export interface MedicationTestValidationEncounter {
  visitId?: string;
  visitType?: string;
  plannedStartDate?: string;
  chiefComplaint?: string;
  patientAge?: string;
  diagnosis?: string;
  [k: string]: any;
}

export interface MedicationTestValidationDiagnosis {
  type?: string;
  value?: string;
  [k: string]: any;
}

export interface MedicationValidationRequestDTO {
  patientId: number;
  encounterId: number;
  prescriptionId?: number;
  // [k: string]: any;
}

export interface TestValidationRequestDTO {
  patientId: number;
  encounterId: number;
  orderNumber?: string;
  // [k: string]: any;
}

export interface ValidationQuickSummaryDTO {
  overall_status?: string;
  top_priority?: string;
  [k: string]: any;
}

export interface DetailedValidationDTO {
  item?: string;
  severity?: string;
  issue?: string;
  recommendation?: string;
  evidence?: string;
  [k: string]: any;
}

export interface RecommendedAlternativeDTO {
  original_item?: string;
  alternative?: string;
  rationale?: string;
  [k: string]: any;
}

export interface ValidationResponseDTO {
  quick_summary?: ValidationQuickSummaryDTO;
  detailed_validations?: DetailedValidationDTO[];
  recommended_alternatives?: RecommendedAlternativeDTO[];
  confidence_score?: number;
  timestamp?: string;
  [k: string]: any;
}



export type WaseelSbsImportResult = {
  totalRows: number;
  successRows: number;
  failedRows: number;
  message: string;
  errorDetails?: string;
};

export type WaseelSbsCatalog = {
  id: number;
  waseelItemType?: string;
  sbsCode: string;
  updateType?: string;
  revisionDetails?: string;
  shortDescription?: string;
  longDescription?: string;
  isActive: boolean;
};

export type WaseelItemMapping = {
  id: number;
  itemType?: string;
  sourceId?: number;
  itemCode?: string;
  itemName?: string;
  sbsCatalogId: number;
  waseelItemType?: string;
  sbsCode: string;
  sbsDescription?: string;
  isActive: boolean;
  notes?: string;
};

export type PriceListSetupType =
  | 'CASH'
  | 'SELF_PAY'
  | 'INSURANCE'
  | 'CORPORATE'
  | 'PACKAGE'
  | 'EMPLOYEE';

export type PriceListSetupStatus =
  | 'DRAFT'
  | 'APPROVED'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'EXPIRED'
  | 'CANCELLED';

export type PriceListItemType =
  | 'MEDICATION'
  | 'LABORATORY'
  | 'RADIOLOGY'
  | 'PATHOLOGY'
  | 'SERVICE'
  | 'PROCEDURE'
  | 'VACCINE';

// Item Price Dashboard, "Data checks" tab
export type PriceListDataCheckKey =
  | 'INACTIVE_SOURCE_ACTIVE_ITEM'
  | 'MISSING_FROM_CASH'
  | 'CASH_PRICE_DIFFERS'
  | 'INSURANCE_WITHOUT_SBS'
  | 'ZERO_PRICE'
  | 'DUPLICATE_IN_LIST'
  | 'ORPHAN_ITEM';

export type PriceListDataCheckSummary = {
  checks: { key: PriceListDataCheckKey; count: number }[];
};

export type PriceListDataCheckRow = {
  itemType?: PriceListItemType | null;
  sourceId?: number | null;
  itemCode?: string | null;
  itemName?: string | null;
  priceListId?: number | null;
  priceListName?: string | null;
  priceListItemId?: number | null;
  unitPrice?: number | null;
  setupPrice?: number | null;
  detail?: string | null;
};

export type PriceListDataCheckPage = {
  key: PriceListDataCheckKey;
  content: PriceListDataCheckRow[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type PricingMethod =
  | 'FIXED_PRICE'
  | 'DISCOUNT'
  | 'MARKUP'
  | 'NO_CHARGE'
  | 'MANUAL';

  export type PriceListSetup = {
  id?: number;

  facilityId?: number;
  facilityName?: string;

  type?: PriceListSetupType;

  payerId?: number;
  payerName?: string;
  nphiesPayerId?: number;
  nphiesPayerName?: string;

  name?: string;
  shortName?: string;
  description?: string;

  versionNumber?: number;

  effectiveFrom?: string;
  effectiveTo?: string;

  status?: PriceListSetupStatus;

  currency?: string;
  taxId?: number;
  appliesToAllFacilities?: boolean;

  createdDate?: string;
  lastModifiedDate?: string;
  createdBy?: string;
  lastModifiedBy?: string;

  isActive?: boolean;
};

export type PriceListSetupItem = {
  id?: number;

  priceListSetupId?: number;

  waseelItemMappingId?: number;
  sbsCatalogId?: number;

  itemType?: PriceListItemType;

  sourceId?: number;

  itemCode?: string;
  nonStandardCode?: string | null;
  itemName?: string;

  // Read-only: the item's name in its setup definition
  setupItemName?: string | null;

  unitPrice?: number;
  discountPercentage?: number;

  isActive?: boolean;

  requiresPreAuthorization?: boolean;
};
export type SavePriceListSetupItemRequest = {
  waseelItemMappingId?: number | null;
  sbsCatalogId?: number | null;
  itemType: PriceListItemType;
  sourceId: number;
  itemCode: string;
  nonStandardCode?: string | null;
  itemName: string;
  pricingMethod: PricingMethod;
  unitPrice: number;
  discountPercentage: number;
  isActive?: boolean;
  requiresPreAuthorization?: boolean;
};
export type SavePriceListSetupRequest = {
  facilityId: number;
  type: PriceListSetupType;
  payerId?: number | null;
  nphiesPayerId?: number | null;
  name: string;
  shortName?: string | null;
  description?: string | null;
  versionNumber: number;
  effectiveFrom: string | null;
  effectiveTo?: string | null;
  currency: string;
  status?: PriceListSetupStatus;
  appliesToAllFacilities?: boolean;
  taxId?: number | null;
};

export type ClonePriceListSetupRequest =
  SavePriceListSetupRequest & {
    cloneItems: boolean;
  };

export type PriceListSetupItemImportError = {
  rowNumber: number;
  itemCode?: string;
  message: string;
};

export type PriceListSetupItemImportResult = {
  totalRows: number;
  inserted: number;
  updated: number;
  failed: number;
  errors: PriceListSetupItemImportError[];
};

export type PriceListItemCoverageStatus = 'COMPLETE' | 'PARTIAL' | string;
export type PriceListItemPresence = 'PRESENT' | 'MISSING' | 'INACTIVE' | string;

export interface PriceListItemDashboardSummary {
  priceListCount: number;
  uniqueItemCount: number;
  completeItemCount: number;
  partialItemCount: number;
  byItemType: PriceListItemDashboardTypeCount[];
}

export interface PriceListItemDashboardTypeCount {
  itemType: PriceListItemType;
  itemCount: number;
}

export interface PriceListItemDashboardPage {
  content: PriceListItemDashboardCatalogItem[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface PriceListItemDashboardCatalogItem {
  itemType: PriceListItemType;
  sourceId: number;
  itemCode?: string | null;
  itemName?: string | null;
  category?: string | null;
  nonStandardCode?: string | null;
  presentInCount: number;
  missingFromCount: number;
  coverageStatus: PriceListItemCoverageStatus;
  coveragePercent: number;
  minUnitPrice?: number | string | null;
  maxUnitPrice?: number | string | null;
  hasPriceVariance: boolean;
}

export interface PriceListItemDashboardColumn {
  id: number;
  name: string;
  shortName?: string | null;
  description?: string | null;
  type?: PriceListSetupType | string | null;
  status?: PriceListSetupStatus | string | null;
  isActive?: boolean | null;
  currency?: string | null;
  versionNumber?: number | null;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  facilityId?: number | null;
  facilityName?: string | null;
  appliesToAllFacilities?: boolean | null;
  payerId?: number | null;
  payerName?: string | null;
  nphiesPayerId?: number | null;
  nphiesPayerName?: string | null;
}

export interface PriceListItemDashboardEntry {
  id: number;
  priceListSetupId: number;
  waseelItemMappingId?: number | null;
  sbsCatalogId?: number | null;
  itemCode?: string | null;
  nonStandardCode?: string | null;
  itemName?: string | null;
  category?: string | null;
  unitPrice?: number | string | null;
  discountPercentage?: number | string | null;
  netPrice?: number | string | null;
  isActive?: boolean | null;
  requiresPreAuthorization?: boolean | null;
  createdDate?: string | null;
  lastModifiedDate?: string | null;
}

export interface PriceListItemDashboardCoverage {
  priceList: PriceListItemDashboardColumn;
  present: boolean;
  presence: PriceListItemPresence;
  entries: PriceListItemDashboardEntry[];
}

export interface PriceListItemDashboardCard {
  itemType: PriceListItemType;
  sourceId: number;
  itemCode?: string | null;
  itemName?: string | null;
  category?: string | null;
  nonStandardCode?: string | null;
  presentInCount: number;
  missingFromCount: number;
  coverageStatus: PriceListItemCoverageStatus;
  coveragePercent: number;
  hasPriceVariance: boolean;
  minUnitPrice?: number | string | null;
  maxUnitPrice?: number | string | null;
  priceLists: PriceListItemDashboardCoverage[];
}

export interface PriceListItemDashboard {
  summary: PriceListItemDashboardSummary | null;
  priceLists: PriceListItemDashboardColumn[];
}

export enum BillingTrigger {
  ENCOUNTER_CREATED = 'ENCOUNTER_CREATED',
  TREATMENT_STARTED = 'TREATMENT_STARTED',
  ORDERED = 'ORDERED',
  DISPENSED = 'DISPENSED',
  SERVICE_COMPLETED = 'SERVICE_COMPLETED',
  CHECKOUT = 'CHECKOUT',
  MANUAL = 'MANUAL',
  DEBIT_NOTE = 'DEBIT_NOTE',
  SUBMIT_ORDER = 'SUBMIT_ORDER',
  COLLECT_SAMPLE = 'COLLECT_SAMPLE',
  ACCEPT_ORDER = 'ACCEPT_ORDER',
  APPROVED = 'APPROVED'
}

export enum BillingEventType {
  ENCOUNTER_CREATED = 'ENCOUNTER_CREATED',
  TREATMENT_STARTED = 'TREATMENT_STARTED',
  ITEM_ORDERED = 'ITEM_ORDERED',
  ITEM_DISPENSED = 'ITEM_DISPENSED',
  SERVICE_COMPLETED = 'SERVICE_COMPLETED',
  ITEM_UPDATED = 'ITEM_UPDATED',
  ITEM_CANCELLED = 'ITEM_CANCELLED',
  ENCOUNTER_CANCELLED = 'ENCOUNTER_CANCELLED',
  CHECKOUT = 'CHECKOUT',
  MANUAL = 'MANUAL',
  DEBIT_NOTE = 'DEBIT_NOTE',
  SUBMIT_ORDER = 'SUBMIT_ORDER',
  COLLECT_SAMPLE = 'COLLECT_SAMPLE',
  ACCEPT_ORDER = 'ACCEPT_ORDER',
  APPROVED = 'APPROVED'
}

export enum BillingSettlementPath {
  REMAINING_TO_PAY = 'REMAINING_TO_PAY',
  LEDGER_DEBIT_AT_CHECKOUT = 'LEDGER_DEBIT_AT_CHECKOUT',
  MANUAL = 'MANUAL'
}

export type BillingRuleEvaluationRequest = {
  billingItemType: BillingItemType;
  billingEvent: BillingEventType;
  serviceId?: number | null;
  procedureId?: number | null;
  diagnosticTestId?: number | null;
  brandMedicationId?: number | null;
};

export type BillingRuleEvaluationResponse = {
  ruleFound: boolean;
  billingRuleId?: number | null;
  billingRuleName?: string | null;
  billingItemType?: BillingItemType | null;
  billingTrigger?: BillingTrigger | null;
  settlementPath?: BillingSettlementPath | null;
  billingEvent?: BillingEventType | null;
  eventMatches?: boolean;
  billsOnCurrentEvent?: boolean;
  message?: string | null;
};

export type BillingRulePaymentType = 'SELF_PAY' | 'INSURANCE' | 'BOTH';

export type BillingRule = {
  id?: number;
  name?: string;
  billingItemType?: BillingItemType;
  billingTrigger?: BillingTrigger;
  paymentType?: BillingRulePaymentType;
  isDefault?: boolean;
  createdBy?: string;
  createdDate?: string;
  lastModifiedBy?: string;
  lastModifiedDate?: string;
};

export type SaveBillingRuleRequest = {
  id?: number | null;
  name: string;
  billingItemType: BillingItemType;
  billingTrigger: BillingTrigger;
  paymentType: BillingRulePaymentType;
  isDefault: boolean;
};

export type BillingConfigurationKey =
  | 'DEFAULT_CURRENCY_ID'
  | 'DEFAULT_PRICE_LIST_ID'
  | 'DEFAULT_CASH_PAYER_ID'
  | 'DEFAULT_PAYMENT_METHOD_ID'
  | 'DEFAULT_TAX_ID'
  | 'DECIMAL_PRECISION'
  | 'ROUNDING_METHOD'
  | 'PRICES_INCLUDE_TAX'
  | 'APPLY_TAX_AUTOMATICALLY'
  | 'ALLOW_TAX_OVERRIDE'
  | 'ALLOW_INVOICE_WITHOUT_PAYER'
  | 'ALLOW_MANUAL_PRICE_OVERRIDE'
  | 'REQUIRE_PRICE_OVERRIDE_REASON'
  | 'ALLOW_NEGATIVE_INVOICE_LINES'
  | 'REQUIRE_ENCOUNTER_REFERENCE'
  | 'REQUIRE_PATIENT_REFERENCE'
  | 'ALLOW_DRAFT_INVOICE'
  | 'AUTO_FINALIZE_INVOICE'
  | 'ALLOW_DISCOUNT'
  | 'ALLOW_MANUAL_DISCOUNT'
  | 'MAXIMUM_MANUAL_DISCOUNT_PERCENTAGE'
  | 'REQUIRE_DISCOUNT_REASON'
  | 'ALLOW_PARTIAL_PAYMENT'
  | 'ALLOW_MULTIPLE_PAYMENT_METHODS'
  | 'ALLOW_OVERPAYMENT'
  | 'ALLOW_PAYMENT_BEFORE_INVOICE_FINALIZATION'
  | 'AUTO_CLOSE_FULLY_PAID_INVOICE'
  | 'ALLOW_UNALLOCATED_PAYMENT'
  | 'ALLOW_INVOICE_CANCELLATION'
  | 'REQUIRE_CANCELLATION_REASON'
  | 'ALLOW_CANCELLATION_AFTER_PAYMENT'
  | 'ALLOW_CREDIT_NOTES'
  | 'REQUIRE_CREDIT_NOTE_REASON'
  | 'ALLOW_REOPEN_FINALIZED_INVOICE'
  | 'REQUIRE_CANCELLATION_APPROVAL'
  | 'INVOICE_PREFIX'
  | 'CREDIT_NOTE_PREFIX'
  | 'RECEIPT_PREFIX'
  | 'PAYMENT_PREFIX'
  | 'INCLUDE_YEAR'
  | 'INCLUDE_FACILITY_CODE'
  | 'SEQUENCE_LENGTH'
  | 'RESET_FREQUENCY'
  | 'NUMBER_SEPARATOR';

export type BillingConfigurationValueType =
  | 'STRING'
  | 'BOOLEAN'
  | 'INTEGER'
  | 'LONG'
  | 'DECIMAL'
  | 'ENUM'
  | 'DATE'
  | 'DATETIME'
  | 'JSON';

export type BillingConfigurationStatus =
  | 'DRAFT'
  | 'ACTIVE'
  | 'INACTIVE';

export type BillingConfiguration = {
  id?: number;

  facilityId?: number;

  configurationKey?:
    BillingConfigurationKey;

  valueType?:
    BillingConfigurationValueType;

  configurationValue?: string;

  enumCode?: string | null;

  description?: string | null;

  active?: boolean;

  status?:
    BillingConfigurationStatus;

  createdBy?: string;

  createdDate?: string;

  lastModifiedBy?: string;

  lastModifiedDate?: string;
};

export type SaveBillingConfigurationRequest = {
  facilityId: number;

  configurationKey:
    BillingConfigurationKey;

  valueType:
    BillingConfigurationValueType;

  configurationValue: string;

  enumCode?: string | null;

  description?: string | null;

  active: boolean;

  status:
    BillingConfigurationStatus;
};

export type FinancialDocumentNumbering = {
  id?: number;

  facilityId?: number;

  documentType?: string;

  prefix?: string;

  sequenceLength?: number;

  includeYear?: boolean;

  includeFacilityCode?: boolean;

  numberSeparator?: string;

  resetFrequency?: string;

  startingNumber?: number;

  active?: boolean;

  status?: BillingConfigurationStatus;
};

export type SaveFinancialDocumentNumberingRequest = {
  id?: number | null;

  facilityId: number;

  documentType: string;

  prefix: string;

  sequenceLength: number;

  includeYear: boolean;

  includeFacilityCode: boolean;

  numberSeparator: string;

  resetFrequency: string;

  startingNumber: number;

  active: boolean;

  status: BillingConfigurationStatus;
};

export type FinancialDocumentNumberingBulkRequest = {
  facilityId: number;

  configurations: SaveFinancialDocumentNumberingRequest[];
};

export type FinancialDocumentSequenceStatus = {
  documentType?: string;

  periodKey?: string;

  lastNumber?: number;

  nextNumber?: number;

  sampleDocumentNumber?: string;
};

export type AllocateFinancialDocumentNumberRequest = {
  documentType: string;
  requestId: string;
};

export type AllocatedFinancialDocumentNumber = {
  facilityId: number;
  documentType: string;
  documentNumber: string;
  sequenceNumber: number;
  periodKey?: string;
  requestId: string;
  configurationId?: number;
};

export type TaxType =
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT';

export type TaxCalculationType =
  | 'EXCLUSIVE'
  | 'INCLUSIVE';

export type TaxApplicableOn =
  | 'INVOICE'
  | 'CHARGE_LINE'
  | 'SERVICE'
  | 'PROCEDURE'
  | 'MEDICATION'
  | 'LABORATORY'
  | 'RADIOLOGY'
  | 'PATHOLOGY';

export type TaxCitizenCategory =
  | 'ALL'
  | 'CITIZEN'
  | 'NON_CITIZEN';

/*
 * إذا كان Currency موجودًا عندك مسبقًا،
 * لا تعيدي تعريفه.
 */
export type Currency =
  string;

export type Tax = {
  id?: number;

  facilityId?: number;

  code?: string;

  name?: string;

  taxType?: TaxType;

  percentage?: number | null;

  fixedAmount?: number | null;

  currency?: Currency | null;

  calculationType?:
    TaxCalculationType;

  applicableOn?:
    TaxApplicableOn;

  citizenCategory?:
    TaxCitizenCategory;

  applyOnPatientCopayment?: boolean;

  applyOnClaimShare?: boolean;

  validFrom?: string;

  validTo?: string | null;

  isDefault?: boolean;

  active?: boolean;

  description?: string | null;
};

export type SaveTaxRequest = {
  facilityId: number;

  code: string;

  name: string;

  taxType: TaxType;

  percentage?: number | null;

  fixedAmount?: number | null;

  currency?: Currency | null;

  calculationType:
    TaxCalculationType;

  applicableOn:
    TaxApplicableOn;

  citizenCategory?:
    TaxCitizenCategory;

  applyOnPatientCopayment?: boolean;

  applyOnClaimShare?: boolean;

  validFrom: string;

  validTo?: string | null;

  isDefault?: boolean;

  active?: boolean;

  description?: string | null;
};

export type DiscountType =
  | 'PERCENTAGE'
  | 'FIXED_AMOUNT';

export type DiscountApplicableOn =
  | 'INVOICE'
  | 'INVOICE_LINE'
  | 'SERVICE'
  | 'PRODUCT';


export type Discount = {
  id?: number;

  facilityId?: number;

  code?: string;

  name?: string;

  discountType?:
    DiscountType;

  percentage?:
    number | null;

  fixedAmount?:
    number | null;

  currency?:
    Currency | null;

  applicableOn?:
    DiscountApplicableOn;

  validFrom?: string;

  validTo?:
    string | null;

  maximumDiscountAmount?:
    number | null;

  minimumInvoiceAmount?:
    number | null;

  requiresReason?:
    boolean;

  requiresApproval?:
    boolean;

  combinable?:
    boolean;

  isDefault?:
    boolean;

  active?:
    boolean;

  description?:
    string | null;
};

export type SaveDiscountRequest = {
  facilityId: number;

  code: string;

  name: string;

  discountType:
    DiscountType;

  percentage?:
    number | null;

  fixedAmount?:
    number | null;

  currency?:
    Currency | null;

  applicableOn:
    DiscountApplicableOn;

  validFrom: string;

  validTo?:
    string | null;

  maximumDiscountAmount?:
    number | null;

  minimumInvoiceAmount?:
    number | null;

  requiresReason?:
    boolean;

  requiresApproval?:
    boolean;

  combinable?:
    boolean;

  isDefault?:
    boolean;

  active?:
    boolean;

  description?:
    string | null;
};
export type BillingWalletStatus =
  | 'ACTIVE'
  | 'INACTIVE'
  | 'BLOCKED'
  | 'CLOSED';

export type BillingChargeStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'PARTIALLY_ALLOCATED'
  | 'FULLY_ALLOCATED'
  | 'CLOSED'
  | 'CANCELLED'
  | 'REVERSED';

export type BillingChargeLineStatus =
  | 'DRAFT'
  | 'OPEN'
  | 'PARTIALLY_ALLOCATED'
  | 'FULLY_ALLOCATED'
  | 'CLOSED'
  | 'CANCELLED'
  | 'REVERSED';

export type BillingResponsibilityStatus =
  | 'CALCULATED'
  | 'PARTIALLY_ALLOCATED'
  | 'FULLY_ALLOCATED'
  | 'CLOSED'
  | 'CANCELLED'
  | 'SUPERSEDED';

export type ResponsiblePartyType =
  | 'PATIENT'
  | 'INSURANCE'
  | 'OTHER_PAYER';

export type ResponsibilityRole =
  | 'PRIMARY'
  | 'SECONDARY'
  | 'TERTIARY'
  | string;

export type BillingLedgerSourceChannel =
  | 'BILLING_ENGINE'
  | 'CASHIER'
  | 'PATIENT_PORTAL'
  | 'INSURANCE'
  | 'API'
  | 'SYSTEM'
  | 'MANUAL';

export type BillingPaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED';

export type BillingPaymentTransactionStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'
  | 'REVERSED';

export type BillingPaymentTransactionType =
  | 'PAYMENT'
  | 'AUTHORIZATION'
  | 'CAPTURE'
  | 'REFUND'
  | 'VOID'
  | 'REVERSAL';

export type BillingRefundStatus =
  | 'REQUESTED'
  | 'APPROVED'
  | 'PROCESSING'
  | 'PARTIALLY_COMPLETED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'REVERSED'
  | 'FAILED';

export type BillingRefundSourceType =
  | 'ORIGINAL_PAYMENT'
  | 'WALLET_AVAILABLE'
  | 'OVERPAYMENT'
  | 'MANUAL_ADJUSTMENT'
  | string;

export type BillingCancellationReason =
  | 'SERVICE_DELETED'
  | 'QUANTITY_ZERO'
  | 'ENCOUNTER_CANCELLED'
  | 'SERVICE_CANCELLED'
  | 'ORDER_CANCELLED'
  | 'CLINICAL_DECISION'
  | 'DUPLICATE_ENTRY'
  | 'MANUAL_CANCELLATION';

export type BillingWalletSummary = {
  walletId: number | null;
  creditedAmount: number;
  availableBalance: number;
  reservedBalance: number;
  consumedAmount: number;
  refundedAmount: number;
  currency: Currency | null;
  status: BillingWalletStatus | null;
};

export type BillingResponsibilitySummary = {
  responsibilityId: number;
  responsiblePartyType: ResponsiblePartyType;
  responsibilityRole: ResponsibilityRole;
  payerId: number | null;
  patientInsuranceId: number | null;
  responsibilityAmount: number;
  allocatedAmount: number;
  outstandingAmount: number;
  coveragePercentage: number;
  deductibleAmount: number;
  copayAmount: number;
  coinsuranceAmount: number;
  nonCoveredAmount: number;
  currency: Currency;
  status: BillingResponsibilityStatus;
};

export type EncounterBillingItemSummary = {
  patientServiceProductId: number | null;
  chargeLineId: number;
  billingItemType: string | null;
  sourceId: number | null;
  itemCode: string | null;
  itemName: string | null;
  itemDescription?: string | null;
  serviceSource?: string | null;
  quantity: number;
  unitPrice: number;
  setupUnitPrice?: number | null;
  priceSource?: string | null;
  priceListItemCode?: string | null;
  grossAmount: number;
  discountAmount: number;
  exemptionAmount: number;
  taxAmount: number;
  taxRate?: number | null;
  discountType?: string | null;
  discountRate?: number | null;
  discountSource?: string | null;
  discountReason?: string | null;
  netAmount: number;
  patientResponsibilityAmount: number;
  insuranceResponsibilityAmount: number;
  otherPayerResponsibilityAmount: number;
  reservedAmount: number;
  allocatedAmount: number;
  outstandingAmount: number;
  exempted: boolean;
  currency: Currency;
  status: BillingChargeLineStatus;
  chargedAt?: string | null;
  responsibilities: BillingResponsibilitySummary[];
  clinicalStatus?: string | null;
  patientTaxAmount?: number | null;
  insuranceTaxAmount?: number | null;
  priceListName?: string | null;
};

export type WaseelBenefitDetail = {
  categoryKey?: string | null;
  itemName?: string | null;
  itemCode?: string | null;
  typeDisplay?: string | null;
  typeCode?: string | null;
  value?: string | null;
  unit?: string | null;
};

export type InsuranceBenefitRule = {
  id?: number | null;
  benefitCategory?: string | null;
  itemName?: string | null;
  itemCode?: string | null;
  networkType?: string | null;
  providerType?: string | null;
  term?: string | null;
  unit?: string | null;
  currency?: string | null;
  maximumBenefit?: number | null;
  approvalLimit?: number | null;
  patientCopaymentPercentage?: number | null;
  patientMaximumCopayment?: number | null;
  globalDefault?: boolean | null;
  exceptionsJson?: string | null;
};

export type WaseelCoverageDetails = {
  eligibilityRequestId?: number | null;
  eligibilityResponseId?: string | null;
  patientInsuranceId?: number | null;
  memberId?: string | null;
  policyNumber?: string | null;
  policyHolder?: string | null;
  network?: string | null;
  inforce?: string | null;
  coverageStatus?: string | null;
  copaymentPercent?: number | null;
  copaymentCap?: number | null;
  eligibilityCheckedAt?: string | null;
  benefits?: WaseelBenefitDetail[];
  benefitRules?: InsuranceBenefitRule[];
  policyClassName?: string | null;
  expiryDate?: string | null;
  payerName?: string | null;
  coverageType?: string | null;
  relationWithSubscriber?: string | null;
  planCode?: string | null;
  groupName?: string | null;
  groupNumber?: string | null;
};

export type EncounterBillingSummary = {
  chargeId: number | null;
  chargeNumber: string | null;
  patientId: number;
  encounterId: number;
  chargeDate: string | null;
  currency: Currency | null;
  grossAmount: number;
  discountAmount: number;
  exemptionAmount: number;
  taxAmount: number;
  netAmount: number;
  allocatedAmount: number;
  outstandingAmount: number;
  lineCount: number;
  chargeStatus: BillingChargeStatus | null;
  patientResponsibilityAmount: number;
  patientAllocatedAmount: number;
  patientOutstandingAmount: number;
  patientWalletSettledAmount?: number;
  patientDebitSettledAmount?: number;
  insuranceResponsibilityAmount: number;
  insuranceAllocatedAmount: number;
  insuranceOutstandingAmount: number;
  otherPayerResponsibilityAmount: number;
  otherPayerAllocatedAmount: number;
  otherPayerOutstandingAmount: number;
  wallet: BillingWalletSummary;
  invoiceId?: number | null;
  invoiceNumber?: string | null;
  invoiceTotalAmount?: number;
  invoicePaidAmount?: number;
  invoiceOutstandingAmount?: number;
  items: EncounterBillingItemSummary[];
  coverageType?: string | null;
  patientInsuranceId?: number | null;
  /** Wallet reserved or applied on this encounter only. */
  encounterWalletAmount?: number;
};

export type CreateAdvancePaymentRequest = {
  patientId: number;
  encounterId?: number | null;
  facilityId?: number | null;
  paymentCategory: string;
  payerType: string;
  payerId?: number | null;
  amount: number;
  currency: Currency;
  paymentStatus: BillingPaymentStatus;
  transactionType: BillingPaymentTransactionType;
  paymentMethodId: number;
  paymentMethodCode: string;
  transactionStatus: BillingPaymentTransactionStatus;
  receiptNumber?: string | null;
  externalReference?: string | null;
  authorizationCode?: string | null;
  processorReference?: string | null;
  cardLastFour?: string | null;
  bankReference?: string | null;
  cashRegisterId?: number | null;
  notes?: string | null;
  patientServiceProductIds?: number[];
  requestId: string;
};

export type BillingPaymentReservationResult = {
  patientServiceProductId: number;
  reservationId: number | null;
  reservationNumber: string | null;
  itemDescription?: string | null;
  billingItemType?: string | null;
  patientResponsibilityAmount: number;
  reservedAmount: number;
  uncoveredAmount: number;
  fullyCovered: boolean;
};

export type BillingPaymentResult = {
  paymentId: number;
  paymentNumber: string;
  receiptNumber?: string | null;
  paymentTransactionId: number | null;
  paymentTransactionNumber: string | null;
  walletId: number;
  paymentAmount: number;
  walletAvailableBalance: number;
  walletReservedBalance: number;
  walletConsumedAmount: number;
  walletRefundedAmount: number;
  totalReservedAmount: number;
  currency: Currency;
  paymentStatus: BillingPaymentStatus;
  transactionStatus: BillingPaymentTransactionStatus | null;
  reservations: BillingPaymentReservationResult[];
};

export type BillingCheckoutRequest = {
  chargeId: number;
  allowDebit: boolean;
  creditLimit: number;
  debitApprovalRequired: boolean;
  approvedBy?: string | null;
  debitDueDate?: string | null;
  checkoutBy: string;
  requestId: string;
  sourceChannel: BillingLedgerSourceChannel;
};

export type BillingCheckoutLineResult = {
  chargeLineId: number;
  patientServiceProductId: number;
  responsibilityId: number;
  originalResponsibilityAmount: number;
  reservedAllocationAmount: number;
  availableWalletAllocationAmount: number;
  debitAllocationAmount: number;
  finalOutstandingAmount: number;
  settled: boolean;
};

export type BillingCheckoutResult = {
  chargeId: number;
  chargeNumber: string;
  patientId: number;
  encounterId: number;
  netAmount: number;
  reservedAllocatedAmount: number;
  availableWalletAllocatedAmount: number;
  debitCreatedAmount: number;
  patientOutstandingAmount: number;
  insuranceOutstandingAmount: number;
  otherPayerOutstandingAmount: number;
  totalOutstandingAmount: number;
  currency: Currency;
  chargeStatus: BillingChargeStatus;
  patientSettled: boolean;
  financiallyClosed: boolean;
  lines: BillingCheckoutLineResult[];
};

export type BillingCancellationRequest = {
  patientServiceProductId: number;
  cancellationReason: BillingCancellationReason;
  reason: string;
  cancelledBy: string;
  requestId: string;
  sourceChannel: BillingLedgerSourceChannel;
};

export type ServiceCancellationBeforeInvoiceRequest = {
  patientServiceProductId: number;
  reason: string;
};

export type BillingCancellationResult = {
  patientServiceProductId: number;
  chargeId: number | null;
  chargeLineId: number | null;
  walletAllocationReversedAmount: number;
  debitAllocationReversedAmount: number;
  totalReversedAllocationAmount: number;
  releasedReservationAmount: number;
  walletAvailableBalance: number;
  walletReservedBalance: number;
  walletConsumedAmount: number;
  cancelled: boolean;
};

export type BillingRefundRequest = {
  patientId: number;
  encounterId?: number | null;
  facilityId?: number | null;
  originalPaymentId?: number | null;
  originalPaymentTransactionId?: number | null;
  refundSourceType: BillingRefundSourceType;
  requestedAmount: number;
  refundMethodCode: string;
  refundMethodId: number;
  requestedBy: string;
  reason: string;
  externalReference?: string | null;
  processorReference?: string | null;
  referenceDocumentType?: string | null;
  referenceDocumentId?: number | null;
  referenceDocumentNumber?: string | null;
  notes?: string | null;
  requestId: string;
  sourceChannel: BillingLedgerSourceChannel;
};

export type BillingRefundResult = {
  refundId: number;
  refundNumber: string;
  refundPaymentTransactionId: number | null;
  refundPaymentTransactionNumber: string | null;
  walletId: number;
  originalPaymentId: number | null;
  requestedAmount: number;
  approvedAmount: number;
  refundedAmount: number;
  reversedAmount: number;
  walletAvailableBalance: number;
  walletReservedBalance: number;
  walletConsumedAmount: number;
  walletRefundedAmount: number;
  currency: Currency;
  refundSourceType: BillingRefundSourceType;
  status: BillingRefundStatus;
  financialDocumentId?: number | null;
  documentNumber?: string | null;
};

export type BillingRefundReversalRequest = {
  refundId: number;
  amount: number;
  reason: string;
  reversedBy: string;
  requestId: string;
  sourceChannel: BillingLedgerSourceChannel;
};

export type BillingRefundReversalResult = {
  originalRefundId: number;
  reversalRefundId: number;
  reversalRefundNumber: string;
  reversedAmount: number;
  remainingReversibleAmount: number;
  walletAvailableBalance: number;
  walletRefundedAmount: number;
  originalRefundStatus: BillingRefundStatus;
  reversalStatus: BillingRefundStatus;
};

/*
 * Add these types to:
 * src/types/model-types-new.ts
 */

export type BillingCoverageType =
  | 'SELF_PAY'
  | 'INSURANCE';

export type PrepareDefaultServiceItem = {
  serviceId: number;
  quantity: number;
  sequence: number;
  isExempted: boolean;
};

export type PrepareDefaultProcedureItem = {
  procedureId: number;
  sequence: number;
  isExempted: boolean;
};

export type PrepareDefaultServicesRequest = {
  patientId: number;
  facilityId: number;
  currency: Currency;
  coverageType: BillingCoverageType;
  patientInsuranceId: number | null;
  items: PrepareDefaultServiceItem[];
  procedures?: PrepareDefaultProcedureItem[];
  requestId: string;
  payZeroNow?: boolean | null;
  acceptUncoveredAsCash?: boolean | null;
};

export type PreparedDefaultServiceResult = {
  patientServiceProductId: number;
  serviceId: number;
  sequence: number;
  billingResult: BillingOperationResult;
};

export type PreparedDefaultProcedureResult = {
  patientServiceProductId: number;
  patientProcedureId: number;
  procedureId: number;
  sequence: number;
  billingResult: BillingOperationResult;
};

export type PrepareDefaultServicesResult = {
  patientId: number;
  encounterId: number;
  facilityId: number;
  coverageType: BillingCoverageType;
  patientInsuranceId: number | null;
  items: PreparedDefaultServiceResult[];
  procedures?: PreparedDefaultProcedureResult[];
  processed: boolean;
  message: string;
};

export type PreviewDefaultServicesPricingRequest = {
  patientId: number;
  facilityId: number;
  currency: Currency;
  coverageType: BillingCoverageType;
  patientInsuranceId: number | null;
  items: PrepareDefaultServiceItem[];
  procedures?: PrepareDefaultProcedureItem[];
};

export type PreviewDefaultServicePricingResult = {
  serviceId: number | null;
  procedureId?: number | null;
  sequence: number;
  setupUnitPrice: number | null;
  unitPrice: number | null;
  grossAmount: number | null;
  discountAmount: number | null;
  taxAmount: number | null;
  netAmount: number | null;
  priceSource: string | null;
  priceListItemCode: string | null;
  patientShareAmount?: number | null;
  insuranceShareAmount?: number | null;
  insuranceVisit?: boolean;
  coveredByInsurance?: boolean;
  requiresCashConfirmation?: boolean;
  notCoveredReason?: string | null;
  cashUnitPrice?: number | null;
  /** The coverage contract holds this service for pre-approval; shares are zero until the decision. */
  preAuthorizationRequired?: boolean;
  contractCashReason?: string | null;
};

export type PreviewDefaultServicesPricingResult = {
  patientId: number;
  encounterId: number;
  facilityId: number;
  coverageType: BillingCoverageType;
  patientInsuranceId: number | null;
  currency: Currency;
  grossAmount: number;
  discountAmount: number;
  taxAmount: number;
  netAmount: number;
  items: PreviewDefaultServicePricingResult[];
  procedures?: PreviewDefaultServicePricingResult[];
};

export type BillingOperationResult = {
  patientServiceProductId: number;
  chargeId: number | null;
  chargeLineId: number | null;
  pricingSnapshotId: number | null;
  grossAmount: number;
  discountAmount: number;
  exemptionAmount: number;
  taxAmount: number;
  netAmount: number;
  patientResponsibilityAmount: number;
  insuranceResponsibilityAmount: number;
  reservedAmount: number;
  processed: boolean;
  message: string | null;
};

/*
 * Keep your existing billing types below these additions:
 *
 * BillingWalletStatus
 * BillingChargeStatus
 * BillingChargeLineStatus
 * BillingResponsibilityStatus
 * ResponsiblePartyType
 * BillingWalletSummary
 * EncounterBillingItemSummary
 * EncounterBillingSummary
 * CreateAdvancePaymentRequest
 * BillingPaymentResult
 * BillingCheckoutRequest
 * BillingCheckoutResult
 * BillingCancellationRequest
 * BillingCancellationResult
 * BillingRefundRequest
 * BillingRefundResult
 * BillingRefundReversalRequest
 * BillingRefundReversalResult
 */
export type NotificationTemplateChannel = 'EMAIL' | 'IN_APP' | 'SMS' | 'WHATSAPP' | 'PUSH';

export type WhatsAppLanguageCode = string;

export type WhatsAppTemplateCategory = string;

export type WhatsAppHeaderType = string;

export type WhatsAppButtonType = string;

export interface WhatsAppButton {
  type?: WhatsAppButtonType | null;
  text?: string | null;
  url?: string | null;
  phoneNumber?: string | null;
  couponCode?: string | null;
  flowId?: string | null;
}

export interface WhatsAppTemplateParameter {
  parameterName?: string | null;
  exampleValue?: string | null;
}

export type NotificationModule = string;

export type NotificationCategory = string;

export type NotificationPriority = string;

export type RecipientRule =
  | 'PATIENT_EMAIL'
  | 'PATIENT_PHONE'
  | 'PATIENT_USER'
  | 'PRACTITIONER_EMAIL'
  | 'PRACTITIONER_PHONE'
  | 'DATA'
  | 'STATIC'
  | 'PRACTITIONER_USER'
  | 'DEPARTMENT_USERS'
  | 'CURRENT_USER'
  | 'CURRENT_USER_PHONE'
  | 'CREATED_BY_USER'
  | 'CREATED_BY_USER_PHONE'
  | 'TASK_USER';

export interface NotificationHeaderResponseVM {
  id?: number;
  facilityId?: number | null;
  code: string;
  name: string;
  description?: string | null;
  module?: NotificationModule | null;
  category?: NotificationCategory | null;
  priority?: NotificationPriority | null;
  isActive?: boolean;
}

export interface NotificationHeaderCreateDTO {
  facilityId?: number | null;
  code: string;
  name: string;
  description?: string | null;
  module?: NotificationModule | null;
  category?: NotificationCategory | null;
  priority?: NotificationPriority | null;
  isActive?: boolean;
}

export interface NotificationHeaderUpdateDTO {
  facilityId?: number | null;
  code: string;
  name: string;
  description?: string | null;
  module?: NotificationModule | null;
  category?: NotificationCategory | null;
  priority?: NotificationPriority | null;
  isActive?: boolean;
}

export interface NotificationHeaderSearchDTO {
  code?: string | null;
  name?: string | null;
  module?: NotificationModule | null;
  category?: NotificationCategory | null;
  priority?: NotificationPriority | null;
}

export interface NotificationTemplateResponseVM {
  id?: number;
  notificationHeaderId: number;
  channel: NotificationTemplateChannel;
  language: string;
  subject?: string | null;
  title?: string | null;
  body?: string | null;
  toRecipientRule?: string | null;
  ccRecipientRule?: string | null;
  bccRecipientRule?: string | null;
  phoneRecipientRule?: string | null;
  whatsappTemplateName?: string | null;
  whatsappLanguageCode?: WhatsAppLanguageCode | null;
  whatsappParameters?: WhatsAppTemplateParameter[] | null;
  whatsappMetaTemplateId?: string | null;
  whatsappTemplateStatus?: string | null;
  whatsappTemplateCategory?: WhatsAppTemplateCategory | null;
  whatsappTemplateVersion?: number | null;
  whatsappMetaTemplateFooter?: string | null;
  whatsappMetaTemplateButtons?: WhatsAppButton[] | null;
  whatsappHeaderType?: WhatsAppHeaderType | null;
  isActive?: boolean;
}

export interface NotificationTemplateCreateDTO {
  notificationHeaderId: number;
  channel: NotificationTemplateChannel;
  language: string;
  subject?: string | null;
  title?: string | null;
  body?: string | null;
  toRecipientRule?: string | null;
  ccRecipientRule?: string | null;
  bccRecipientRule?: string | null;
  phoneRecipientRule?: string | null;
  whatsappTemplateName?: string | null;
  whatsappLanguageCode?: WhatsAppLanguageCode | null;
  whatsappParameters?: WhatsAppTemplateParameter[] | null;
  whatsappTemplateCategory?: WhatsAppTemplateCategory | null;
  whatsappMetaTemplateFooter?: string | null;
  whatsappMetaTemplateButtons?: WhatsAppButton[] | null;
  whatsappHeaderType?: WhatsAppHeaderType | null;
  isActive?: boolean;
}

export interface NotificationTemplateUpdateDTO {
  notificationHeaderId: number;
  channel: NotificationTemplateChannel;
  language: string;
  subject?: string | null;
  title?: string | null;
  body?: string | null;
  toRecipientRule?: string | null;
  ccRecipientRule?: string | null;
  bccRecipientRule?: string | null;
  phoneRecipientRule?: string | null;
  whatsappTemplateName?: string | null;
  whatsappLanguageCode?: WhatsAppLanguageCode | null;
  whatsappParameters?: WhatsAppTemplateParameter[] | null;
  whatsappTemplateCategory?: WhatsAppTemplateCategory | null;
  whatsappMetaTemplateFooter?: string | null;
  whatsappMetaTemplateButtons?: WhatsAppButton[] | null;
  whatsappHeaderType?: WhatsAppHeaderType | null;
}

export type NotificationChannel = NotificationTemplateChannel;

export type NotificationStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SENT'
  | 'DELIVERED'
  | 'READ'
  | 'FAILED'
  | 'CANCELLED';

export interface NotificationResponseVM {
  id?: number;
  facilityId?: number | null;
  notificationHeaderId?: number | null;
  notificationTemplateId?: number | null;
  code?: string | null;
  channel?: NotificationChannel | null;
  language?: string | null;
  status?: NotificationStatus | null;
  priority?: NotificationPriority | null;
  recipientType?: string | null;
  recipientId?: number | null;
  recipientName?: string | null;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  toEmails?: string[] | null;
  ccEmails?: string[] | null;
  bccEmails?: string[] | null;
  toPhone?: string | null;
  subject?: string | null;
  title?: string | null;
  body?: string | null;
  dataJson?: Record<string, unknown> | null;
  recipientJson?: Record<string, unknown> | null;
  resolvedRecipientsJson?: Record<string, unknown> | null;
  channelPayload?: Record<string, unknown> | null;
  relatedEntityType?: string | null;
  relatedEntityId?: number | null;
  providerName?: string | null;
  providerMessageId?: string | null;
  providerStatus?: string | null;
  providerResponse?: Record<string, unknown> | null;
  errorMessage?: string | null;
  retryCount?: number | null;
  maxRetryCount?: number | null;
  nextRetryDate?: string | Date | null;
  sentDate?: string | Date | null;
  deliveredDate?: string | Date | null;
  readDate?: string | Date | null;
  failedDate?: string | Date | null;
}

export interface NotificationSearchDTO {
  code?: string | null;
  status?: NotificationStatus | null;
  priority?: NotificationPriority | null;
  language?: string | null;
  recipientType?: string | null;
  recipientId?: number | null;
  recipientName?: string | null;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  toPhone?: string | null;
  providerName?: string | null;
  providerMessageId?: string | null;
  providerStatus?: string | null;
  relatedEntityType?: string | null;
  relatedEntityId?: number | null;
  dateFrom?: string | Date | null;
  dateTo?: string | Date | null;
}

export type NotificationEventType =
  | 'CREATED'
  | 'PROCESSING'
  | 'SENT_TO_PROVIDER'
  | 'SENT'
  | 'DELIVERED'
  | 'READ'
  | 'FAILED'
  | 'RETRY'
  | 'CANCELLED'
  | 'WEBHOOK_STATUS_UPDATE';

export interface NotificationEventResponseVM {
  id?: number;
  notificationId?: number | null;
  eventType?: NotificationEventType | null;
  oldStatus?: NotificationStatus | null;
  newStatus?: NotificationStatus | null;
  providerName?: string | null;
  providerMessageId?: string | null;
  providerStatus?: string | null;
  message?: string | null;
  errorMessage?: string | null;
  eventPayload?: Record<string, unknown> | null;
  createdDate?: string | Date | null;
}

export type ClaimStatus =
  | 'DRAFT'
  | 'SUBMITTING'
  | 'SUBMITTED'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'FAILED';

export interface ClaimTrackingItemResponse {
  id?: number | null;
  sequence?: number | null;
  patientServiceProductId?: number | null;
  financialDocumentItemId?: number | null;
  billingChargeLineId?: number | null;
  itemType?: string | null;
  itemCode?: string | null;
  itemDescription?: string | null;
  invoiceNo?: string | null;
  quantity?: number | null;
  unitPrice?: number | null;
  net?: number | null;
  patientShare?: number | null;
  payerShare?: number | null;
}

export interface ClaimValidationError {
  code?: string | null;
  message?: string | null;
  section?: string | null;
}

export interface ClaimTrackingResponse {
  id?: number | null;
  patientId?: number | null;
  encounterId?: number | null;
  financialDocumentId?: number | null;
  preAuthorizationId?: number | null;
  patientInsuranceId?: number | null;
  claimType?: string | null;
  claimSubType?: string | null;
  uploadName?: string | null;
  uploadId?: number | null;
  provClaimNo?: string | null;
  claimReference?: string | null;
  settlementNo?: string | null;
  preAuthRefNo?: string | null;
  approvalResponseId?: number | null;
  totalNet?: number | null;
  approvedAmount?: number | null;
  waseelStatus?: string | null;
  /** The Waseel status as Waseel writes it. */
  waseelStatusLabel?: string | null;
  /** Why the claim was rejected or found invalid (Waseel disposition). */
  insuranceStatusReason?: string | null;
  status?: ClaimStatus | string | null;
  outcome?: string | null;
  message?: string | null;
  submittedAt?: string | Date | null;
  createdDate?: string | Date | null;
  createdBy?: string | null;
  lastModifiedDate?: string | Date | null;
  lastModifiedBy?: string | null;
  canResubmit?: boolean | null;
  canRefreshUpload?: boolean | null;
  canReturnForResubmit?: boolean | null;
  /** Null while the payer has not decided the claim. */
  accountStatus?: ClaimAccountStatus | null;
  accountStatusLabel?: string | null;
  canOpenSettlement?: boolean | null;
  /** The claim's facility holds a ZATCA license; the ZATCA actions are shown only then. */
  zatcaLicensed?: boolean | null;
  canViewZatcaInvoice?: boolean | null;
  canSendToZatca?: boolean | null;
  settledAt?: string | Date | null;
  settledBy?: string | null;
  settledPatientDebt?: number | null;
  settledHospitalWriteOff?: number | null;
  zatcaStatus?: ZatcaSubmissionStatus | null;
  items?: ClaimTrackingItemResponse[] | null;
  validationErrors?: ClaimValidationError[] | null;
  statusDescription?: string | null;
}

export type ClaimShortfallResponsibility = 'PATIENT' | 'HOSPITAL';

export type ClaimAccountStatus =
  | 'NEEDS_SETTLEMENT'
  | 'PARTIALLY_SETTLED'
  | 'READY_FOR_ZATCA'
  | 'SENT_TO_ZATCA'
  | 'ZATCA_ACCEPTED'
  | 'ZATCA_FAILED';

export type ZatcaSubmissionStatus = 'QUEUED' | 'PROCESSED' | 'CLEARED' | 'REPORTED' | 'REJECTED' | 'FAILED';

/** Invoice line as sent to the ZATCA EAPI. */
export interface ZatcaInvoiceLine {
  taxCategory?: string | null;
  taxTotal?: number | null;
  lineTotal?: number | null;
  itemDescription?: string | null;
  itemCode?: string | null;
  quantity?: number | null;
  price?: number | null;
  discountPercent?: number | null;
  taxPercentage?: number | null;
}

/** Body of POST /api/Zatca on the EAPI. */
export interface ZatcaInvoice {
  eInvoiceType?: number | null;
  docDate?: string | null;
  docNum?: string | null;
  docTotal?: number | null;
  docType?: string | null;
  taxSum?: number | null;
  precedingDocNums?: string | null;
  discountPercent?: number | null;
  paymentTerms?: string | null;
  customerInfo?: {
    cardName?: string | null;
    federalTaxID?: string | null;
  } | null;
  invoiceLine?: ZatcaInvoiceLine[] | null;
  reasonCode?: { taxReasonCode?: string | null; taxReason?: string | null } | null;
}

export interface ZatcaSubmissionResponse {
  id?: number | null;
  docNum?: string | null;
  status?: ZatcaSubmissionStatus | null;
  uuid?: string | null;
  icv?: string | null;
  invoiceHash?: string | null;
  signedStatus?: string | null;
  qrCode?: string | null;
  errorMessage?: string | null;
  createdDate?: string | Date | null;
  createdBy?: string | null;
}

/** Invoice header for display, read from the EAPI body by the server. */
export interface ZatcaInvoiceSummary {
  invoiceNumber?: string | null;
  invoiceDate?: string | null;
  customerName?: string | null;
  customerVatNumber?: string | null;
  totalBeforeVat?: number | null;
  vatTotal?: number | null;
  totalWithVat?: number | null;
  paymentTerms?: string | null;
  vatExemptionReason?: string | null;
  /** VAT categories of the invoice lines: the code sent to ZATCA and the name to show. */
  vatCategories?: { code: string; label: string }[] | null;
}

/** The tax setup that priced one invoice line of the visit; empty names when none applied. */
export interface ZatcaInvoiceLineTax {
  itemCode?: string | null;
  taxId?: number | null;
  taxCode?: string | null;
  taxName?: string | null;
}

export interface ZatcaClaimInvoiceResponse {
  invoice?: ZatcaInvoice | null;
  summary?: ZatcaInvoiceSummary | null;
  latestSubmission?: ZatcaSubmissionResponse | null;
  canSend?: boolean | null;
  blockedReason?: string | null;
  /** In the order of invoice.invoiceLine. */
  lineTaxes?: ZatcaInvoiceLineTax[] | null;
}

/** A Waseel status for filters: the value to send and Waseel's text to show. */
export interface WaseelClaimStatusOption {
  value: string;
  label: string;
}

export interface ClaimShortfallLineResponse {
  claimItemId?: number | null;
  sequence?: number | null;
  itemCode?: string | null;
  itemDescription?: string | null;
  waseelStatus?: string | null;
  waseelStatusLabel?: string | null;
  claimedAmount?: number | null;
  approvedAmount?: number | null;
  shortfallAmount?: number | null;
  reason?: string | null;
  /** The user must choose who carries the shortfall. */
  choiceRequired?: boolean | null;
  responsibility?: ClaimShortfallResponsibility | null;
  /** Open and can be settled now. */
  settleable?: boolean | null;
  /** Why the open item cannot be settled now. */
  blockedReason?: string | null;
  settledAt?: string | Date | null;
  settledBy?: string | null;
}

/** The clinic and doctor of the claimed visit. */
export interface ClaimEncounterCareResponse {
  clinicName?: string | null;
  doctorName?: string | null;
}

/** Why one claim item settles the way it does; every amount and step comes from the server. */
export interface ClaimItemDecisionDetailResponse {
  claimItemId?: number | null;
  sequence?: number | null;
  itemCode?: string | null;
  itemDescription?: string | null;
  waseelStatus?: string | null;
  waseelStatusLabel?: string | null;
  invoiceLine?: {
    insuranceShare?: number | null;
    shareBeforeVat?: number | null;
    vat?: number | null;
    vatRate?: number | null;
  } | null;
  /** Waseel's adjudication of the item; amounts without VAT except tax. */
  payerDecision?: {
    submitted?: number | null;
    eligible?: number | null;
    benefit?: number | null;
    tax?: number | null;
    copay?: number | null;
    deductible?: number | null;
    discount?: number | null;
    rejected?: number | null;
    patientShare?: number | null;
    approvedQuantity?: number | null;
    reasons?: { code?: string | null; description?: string | null }[] | null;
  } | null;
  claimedAmount?: number | null;
  approvedVat?: number | null;
  approvedAmount?: number | null;
  shortfallAmount?: number | null;
  explanation?: string[] | null;
  responseLogId?: number | null;
  responseSource?: string | null;
  responseDate?: string | Date | null;
  waseelItemJson?: string | null;
}

/** The items to settle now; responsibility is required for an item with a difference. */
export interface ClaimAccountSettlementRequest {
  items: { claimItemId: number; responsibility?: ClaimShortfallResponsibility | null }[];
}

export interface ClaimAccountSettlementResponse {
  claimId?: number | null;
  waseelStatus?: string | null;
  claimShare?: number | null;
  patientInsuranceBalance?: number | null;
  visitInsuranceBalance?: number | null;
  approvedAmount?: number | null;
  shortfallAmount?: number | null;
  patientDebtAmount?: number | null;
  hospitalWriteOffAmount?: number | null;
  lines?: ClaimShortfallLineResponse[] | null;
  settledAt?: string | Date | null;
  settledBy?: string | null;
  settlementResponseLogId?: number | null;
  canSettle?: boolean | null;
  blockedReason?: string | null;
}

export interface ClaimWaseelResponseLogResponse {
  id?: number | null;
  source?: string | null;
  waseelStatus?: string | null;
  waseelStatusLabel?: string | null;
  claimStatus?: string | null;
  approvedAmount?: number | null;
  responseJson?: string | null;
  createdDate?: string | Date | null;
  createdBy?: string | null;
}

export interface ClaimSubmissionResponse {
  id?: number | null;
  encounterId?: number | null;
  financialDocumentId?: number | null;
  preAuthorizationId?: number | null;
  claimType?: string | null;
  claimSubType?: string | null;
  uploadName?: string | null;
  uploadId?: number | null;
  provClaimNo?: string | null;
  claimReference?: string | null;
  preAuthRefNo?: string | null;
  totalNet?: number | null;
  status?: ClaimStatus | string | null;
  outcome?: string | null;
  message?: string | null;
  submittedAt?: string | Date | null;
}

export interface PendingClaimInvoiceResponse {
  financialDocumentId?: number | null;
  documentNumber?: string | null;
  encounterId?: number | null;
  encounter?: PatientEncounter | null;
  encounterType?: string | null;
  patientId?: number | null;
  patient?: Patient | null;
  payorId?: number | null;
  claimReference?: string | null;
  totalAmount?: number | null;
  currency?: string | null;
  createdDate?: string | Date | null;
  claimType?: string | null;
  claimSubType?: string | null;
  matchingItemCount?: number | null;
  matchingNetAmount?: number | null;
  selectable?: boolean | null;
  /** NEW, REJECTED, FAILED, RETURNED_FOR_RESUBMIT or CLAIMED_BEFORE (decided by the server). */
  claimHistory?: string | null;
  claimHistoryLabel?: string | null;
  claimHistoryMessage?: string | null;
}

export interface ClaimBatchSubmitResponse {
  uploadName?: string | null;
  uploadId?: number | null;
  outcome?: string | null;
  message?: string | null;
  submittedClaimCount?: number | null;
  claims?: ClaimSubmissionResponse[] | null;
}

export interface WaseelClaimUploadResponse {
  transcationLogId?: number | null;
  message?: string | null;
  uploadId?: number | null;
  providerId?: number | null;
  uploadName?: string | null;
  uploadDate?: string | null;
  noOfNotUploadedClaims?: number | null;
  noOfUploadedClaims?: number | null;
  totalAmtOfUploadedClaims?: number | null;
  noOfAcceptedClaims?: number | null;
  totalAmtOfAcceptedClaims?: number | null;
  noOfNotAcceptedClaims?: number | null;
  totalAmtOfNotAcceptedClaims?: number | null;
  lastModifiedDate?: string | null;
  ratioOfAccepted?: number | null;
  ratioOfNotAccepted?: number | null;
}

export interface ClaimSettlementRowResponse {
  claimId?: number | null;
  settlementNo?: string | null;
  settlementDate?: string | null;
  insuranceCompany?: string | null;
  tpa?: string | null;
  claimNo?: string | null;
  claimDate?: string | null;
  billedAmount?: number | null;
  approvedAmount?: number | null;
  rejectedAmount?: number | null;
  patientShare?: number | null;
  insuranceAmount?: number | null;
  paidAmount?: number | null;
  outstandingAmount?: number | null;
  settlementStatus?: string | null;
  patientId?: number | null;
  patientName?: string | null;
  medicalRecordNumber?: string | null;
  sexAtBirth?: string | null;
  dateOfBirth?: string | null;
  invoiceNumber?: string | null;
  visitNumber?: string | null;
  visitType?: string | null;
}

export interface ClaimSettlementGroupSummary {
  id: number;
  settlementNo: string;
  status?: string | null;
  payorId?: number | null;
  payerNphiesId?: string | null;
  payerName?: string | null;
  claimType?: string | null;
  claimSubType?: string | null;
  invoiceCount?: number | null;
  releasedCount?: number | null;
  unlinkedCount?: number | null;
  totalInvoiceAmount?: number | null;
  totalClaimAmount?: number | null;
  createdDate?: string | null;
  createdBy?: string | null;
  submittable?: boolean | null;
}

export interface ClaimSettlementInvoiceLine {
  financialDocumentId?: number | null;
  invoiceNumber?: string | null;
  patientId?: number | null;
  patientName?: string | null;
  medicalRecordNumber?: string | null;
  visitNumber?: string | null;
  visitType?: string | null;
  claimId?: number | null;
  claimStatus?: string | null;
  claimReference?: string | null;
  claimShare?: number | null;
  patientShare?: number | null;
  membershipStatus?: string | null;
  releaseReason?: string | null;
  releasedAt?: string | null;
  claimType?: string | null;
}

export interface ClaimSettlementGroupDetail {
  statement: ClaimSettlementGroupSummary;
  invoices?: ClaimSettlementInvoiceLine[] | null;
}

export interface ClaimSettlementLogEntry {
  id: number;
  settlementId?: number | null;
  settlementNo?: string | null;
  financialDocumentId?: number | null;
  claimRequestId?: number | null;
  action?: 'ADDED' | 'CLAIM_LINKED' | 'RELEASED' | 'RESTORED' | null;
  claimStatus?: string | null;
  note?: string | null;
  createdDate?: string | null;
  createdBy?: string | null;
}

export interface ClaimSettlementSubmitResult {
  statement: ClaimSettlementGroupSummary;
  submittedCount?: number | null;
  releasedThisSubmit?: number | null;
  message?: string | null;
  claims?: ClaimSubmissionResponse[] | null;
}

export interface InsurancePayerReceivablesSummaryResponse {
  payerId?: number | null;
  payerName?: string | null;
  currency?: string | null;
  totalBilled?: number | null;
  totalReceived?: number | null;
  outstandingBalance?: number | null;
  pendingClaims?: number | null;
  paidClaims?: number | null;
  partiallyPaidClaims?: number | null;
  rejectedClaims?: number | null;
  cancelledClaims?: number | null;
  overallStatus?: string | null;
}

export interface PatientEncounterFieldAudit {
  id: number;
  patientEncounter: PatientEncounter;
  fieldName: string;
  operationType: string;
  oldValue: string | null;
  newValue: string | null;
  logDate: string;
  logBy: string | null;
}

export interface EncounterAssessmentLog {
  id: number;
  encounterAssessment: EncounterAssessment;
  fieldName: string;
  operationType: string;
  oldValue: string | null;
  newValue: string | null;
  logDate: string;
  logBy: string | null;
}

export interface EncounterPlanFieldAudit {
  id: number;
  encounterPlanId: number;
  fieldName: string;
  operationType: string;
  oldValue?: string | null;
  newValue?: string | null;
  logDate: string;
  logBy: string;
}

export interface FLACCPainScale {
  id: number;

  patientId: number;
  encounterId: number;

  face: string;
  legs: string;
  activity: string;
  cry: string;
  consolability: string;

  totalScore: number;
  status: string;

  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;

  createdBy: string;
  createdDate: string;

  lastModifiedBy?: string;
  lastModifiedDate?: string;
  painLevel?: string;
}

export interface FLACCPainScaleCreateDTO {
  patientId: number;
  encounterId: number;

  face: string;
  legs: string;
  activity: string;
  cry: string;
  consolability: string;
}

export interface FLACCPainScaleUpdateDTO {
  id: number;

  patientId: number;
  encounterId: number;

  face: string;
  legs: string;
  activity: string;
  cry: string;
  consolability: string;
}

export interface TimelineEvent {
  date: string;
  event_type: string;
  title: string;
  description: string;
  clinical_importance: string;
  source: string;
}

export interface ProcessingMetadata {
  model: string;
  timestamp: string;
  input_fields_count: number;
  timeline_event_count: number;
}

export interface TimelineResponse {
  request_id: string;
  timeline: TimelineEvent[];
  summary: string;
  processing_metadata: ProcessingMetadata;
}

export interface AutoPopulateRequest {
  userText: string;
  patientId: number;
}

export interface AutoPopulationStructuredFields {
  chief_complaint?: string | null;
  history_of_present_illness?: string | null;
  diagnosis?: string[] | null;
  medications?: Record<string, any>[] | null;
  vitals?: Record<string, any> | null;
  procedures?: string[] | null;
  allergies?: string[] | null;
  assessment?: string | null;
  plan?: string | null;
  past_medical_history?: string | null;
  family_history?: string | null;
  social_history?: string | null;
  review_of_systems?: Record<string, string> | null;
}

export interface AutoPopulationUncertaintyFlag {
  field_name: string;
  reason: string;
  confidence?: string | null;
}

export interface AutoPopulationContradictionFlag {
  field_name: string;
  user_text_value: any;
  patient_record_value: any;
  recommendation: string;
  severity: string;
}

export interface AutoPopulationWarning {
  level: string;
  message: string;
  field_name?: string | null;
}

export interface AutoPopulationResponse {
  request_id: string;
  task_type: string;
  output_language: string;
  structured_fields: AutoPopulationStructuredFields;
  uncertainty_flags: AutoPopulationUncertaintyFlag[];
  contradictions: AutoPopulationContradictionFlag[];
  source_trace: any[];
  warnings: AutoPopulationWarning[];
  processing_metadata?: Record<string, any>;
}
export interface DischargeReportSection {
  section_name: string;
  content: string;
  confidence: number;
  sources: string[];
}

export interface DischargeReportResponse {
  patient_id: string;
  generation_timestamp: string;
  generation_mode: string;
  report_sections: DischargeReportSection[];
  full_report_text: string;
  template_used?: Record<string, any> | null;
  confidence_score?: number;
  disclaimer?: string;
  requires_physician_review?: boolean;
}

export interface NephrologyKidneyAssessment {
  id: number;

  patientId: number;
  encounterId: number;

  ckdStage?: string | null;
  kidneyCondition?: string | null;
  causeOfKidneyDisease?: string | null;
  otherCauseOfKidneyDisease?: string | null;

  diabetes?: boolean | null;
  hypertension?: boolean | null;
  proteinuria?: boolean | null;
  hematuria?: boolean | null;

  isActive: boolean;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface NephrologyKidneyAssessmentCreateDTO {
  patientId: number;
  encounterId: number;

  ckdStage?: string | null;
  kidneyCondition?: string | null;
  causeOfKidneyDisease?: string | null;
  otherCauseOfKidneyDisease?: string | null;

  diabetes?: boolean | null;
  hypertension?: boolean | null;
  proteinuria?: boolean | null;
  hematuria?: boolean | null;
}

export interface NephrologyKidneyAssessmentUpdateDTO {
  id: number;

  ckdStage?: string | null;
  kidneyCondition?: string | null;
  causeOfKidneyDisease?: string | null;
  otherCauseOfKidneyDisease?: string | null;

  diabetes?: boolean | null;
  hypertension?: boolean | null;
  proteinuria?: boolean | null;
  hematuria?: boolean | null;
}

export interface NephrologyRenalFunction {
  id: number;

  patientId: number;
  encounterId: number;

  egfr?: number | null;
  creatinine?: number | null;
  bun?: number | null;
  hemoglobin?: number | null;

  potassium?: number | null;
  sodium?: number | null;
  calcium?: number | null;
  phosphorus?: number | null;

  isActive: boolean;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface NephrologyRenalFunctionCreateDTO {
  patientId: number;
  encounterId: number;

  egfr?: number | null;
  creatinine?: number | null;
  bun?: number | null;
  hemoglobin?: number | null;

  potassium?: number | null;
  sodium?: number | null;
  calcium?: number | null;
  phosphorus?: number | null;
}

export interface NephrologyRenalFunctionUpdateDTO {
  id: number;

  egfr?: number | null;
  creatinine?: number | null;
  bun?: number | null;
  hemoglobin?: number | null;

  potassium?: number | null;
  sodium?: number | null;
  calcium?: number | null;
  phosphorus?: number | null;
}

export interface NephrologyTreatmentPlan {
  id: number;

  patientId: number;
  encounterId: number;

  treatmentType?: string | null;

  frequency?: number | null;
  schedule?: string[] | null;
  dialysisDuration?: number | null;
  durationType?: string | null;

  dryWeight?: number | null;
  targetWeight?: number | null;
  dialysisAccess?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  bloodFlowRate?: number | null;
  dialysateFlow?: number | null;
  dialysate?: string | null;

  nephrologistId?: number | null;
  startDate?: string | null;
  status?: string | null;

  isActive: boolean;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface NephrologyTreatmentPlanCreateDTO {
  patientId: number;
  encounterId: number;

  treatmentType?: string | null;

  frequency?: number | null;
  schedule?: string[] | null;
  dialysisDuration?: number | null;
  durationType?: string | null;

  dryWeight?: number | null;
  targetWeight?: number | null;
  dialysisAccess?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  bloodFlowRate?: number | null;
  dialysateFlow?: number | null;
  dialysate?: string | null;

  nephrologistId?: number | null;
  startDate?: string | null;
  status?: string | null;
}

export interface NephrologyTreatmentPlanUpdateDTO {
  id: number;

  treatmentType?: string | null;

  frequency?: number | null;
  schedule?: string[] | null;
  dialysisDuration?: number | null;
  durationType?: string | null;

  dryWeight?: number | null;
  targetWeight?: number | null;
  dialysisAccess?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  bloodFlowRate?: number | null;
  dialysateFlow?: number | null;
  dialysate?: string | null;

  nephrologistId?: number | null;
  startDate?: string | null;
  status?: string | null;
}

export interface DialysisSession {
  id: number;

  patientId: number;
  encounterId: number;

  chairStation?: string | null;
  machine?: string | null;
  date?: string | null;

  startTime?: string | null;
  endTime?: string | null;
  shift?: string | null;

  assignedNurseId?: number | null;
  nephrologistId?: number | null;
  treatmentPlanId?: number | null;

  preWeight?: number | null;
  dryWeight?: number | null;
  weightGain?: number | null;
  interdialyticWeightGain?: number | null;

  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  heartRate?: number | null;
  temperature?: number | null;
  respiratoryRate?: number | null;
  oxygenSaturation?: number | null;

  symptoms?: string | null;
  edema?: string | null;
  preAccessCondition?: string | null;
  generalCondition?: string | null;

  dialysisDuration?: number | null;
  durationType?: string | null;
  bloodFlowRate?: number | null;
  dialysateFlowRate?: number | null;
  ultrafiltrationGoal?: number | null;

  dialysateComposition?: string | null;

  sodium?: number | null;
  potassium?: number | null;
  calcium?: number | null;
  dialysisTemperature?: number | null;

  heparinDose?: number | null;

  anticoagulation?: string | null;
  otherAnticoagulation?: string | null;

  targetDryWeight?: number | null;

  accessType?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  infection?: boolean | null;
  bleeding?: boolean | null;

  thrill?: string | null;
  bruit?: string | null;
  dressing?: string | null;
  catheterCondition?: string | null;

  postWeight?: number | null;
  postBloodPressureSystolic?: number | null;
  postBloodPressureDiastolic?: number | null;
  postPulse?: number | null;
  postTemperature?: number | null;

  totalUfRemoved?: number | null;
  actualTreatmentDuration?: number | null;

  postAccessCondition?: string | null;
  disposition?: string | null;
  postComplications?: string | null;
  patientCondition?: string | null;

  targetUf?: number | null;
  actualUf?: number | null;
  ufDifference?: number | null;

  complications?: string[] | null;
  complicationNotes?: string | null;

  isActive: boolean;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface DialysisSessionCreateDTO {
  patientId: number;
  encounterId: number;

  chairStation?: string | null;
  machine?: string | null;
  date?: string | null;

  startTime?: string | null;
  endTime?: string | null;
  shift?: string | null;

  assignedNurseId?: number | null;
  nephrologistId?: number | null;
  treatmentPlanId?: number | null;

  preWeight?: number | null;
  dryWeight?: number | null;
  weightGain?: number | null;
  interdialyticWeightGain?: number | null;

  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  heartRate?: number | null;
  temperature?: number | null;
  respiratoryRate?: number | null;
  oxygenSaturation?: number | null;

  symptoms?: string | null;
  edema?: string | null;
  preAccessCondition?: string | null;
  generalCondition?: string | null;

  dialysisDuration?: number | null;
  durationType?: string | null;
  bloodFlowRate?: number | null;
  dialysateFlowRate?: number | null;
  ultrafiltrationGoal?: number | null;

  dialysateComposition?: string | null;

  sodium?: number | null;
  potassium?: number | null;
  calcium?: number | null;
  dialysisTemperature?: number | null;

  heparinDose?: number | null;

  anticoagulation?: string | null;
  otherAnticoagulation?: string | null;

  targetDryWeight?: number | null;

  accessType?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  infection?: boolean | null;
  bleeding?: boolean | null;

  thrill?: string | null;
  bruit?: string | null;
  dressing?: string | null;
  catheterCondition?: string | null;

  postWeight?: number | null;
  postBloodPressureSystolic?: number | null;
  postBloodPressureDiastolic?: number | null;
  postPulse?: number | null;
  postTemperature?: number | null;

  totalUfRemoved?: number | null;
  actualTreatmentDuration?: number | null;

  postAccessCondition?: string | null;
  disposition?: string | null;
  postComplications?: string | null;
  patientCondition?: string | null;

  targetUf?: number | null;
  actualUf?: number | null;
  ufDifference?: number | null;

  complications?: string[] | null;
  complicationNotes?: string | null;
}

export interface DialysisSessionUpdateDTO {
  id: number;

  chairStation?: string | null;
  machine?: string | null;
  date?: string | null;

  startTime?: string | null;
  endTime?: string | null;
  shift?: string | null;

  assignedNurseId?: number | null;
  nephrologistId?: number | null;
  treatmentPlanId?: number | null;

  preWeight?: number | null;
  dryWeight?: number | null;
  weightGain?: number | null;
  interdialyticWeightGain?: number | null;

  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  heartRate?: number | null;
  temperature?: number | null;
  respiratoryRate?: number | null;
  oxygenSaturation?: number | null;

  symptoms?: string | null;
  edema?: string | null;
  preAccessCondition?: string | null;
  generalCondition?: string | null;

  dialysisDuration?: number | null;
  durationType?: string | null;
  bloodFlowRate?: number | null;
  dialysateFlowRate?: number | null;
  ultrafiltrationGoal?: number | null;

  dialysateComposition?: string | null;

  sodium?: number | null;
  potassium?: number | null;
  calcium?: number | null;
  dialysisTemperature?: number | null;

  heparinDose?: number | null;

  anticoagulation?: string | null;
  otherAnticoagulation?: string | null;

  targetDryWeight?: number | null;

  accessType?: string | null;
  accessSite?: string | null;
  otherAccessSite?: string | null;

  infection?: boolean | null;
  bleeding?: boolean | null;

  thrill?: string | null;
  bruit?: string | null;
  dressing?: string | null;
  catheterCondition?: string | null;

  postWeight?: number | null;
  postBloodPressureSystolic?: number | null;
  postBloodPressureDiastolic?: number | null;
  postPulse?: number | null;
  postTemperature?: number | null;

  totalUfRemoved?: number | null;
  actualTreatmentDuration?: number | null;

  postAccessCondition?: string | null;
  disposition?: string | null;
  postComplications?: string | null;
  patientCondition?: string | null;

  targetUf?: number | null;
  actualUf?: number | null;
  ufDifference?: number | null;

  complications?: string[] | null;
  complicationNotes?: string | null;
}

export interface DialysisFlowReading {
  id?: number;

  dialysisSessionId: number;

  time?: string | null;

  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;

  pulse?: number | null;

  ufRate?: number | null;
  ufRemoved?: number | null;

  arterialPressure?: number | null;
  venousPressure?: number | null;
  transmembranePressure?: number | null;
}

export interface ClaimEncounterCopyResponse {
  id: number;
  encounterId: number;
  chiefComplaint: string | null;
  historyOfPresentIllness: string | null;
  physicalExamination: string | null;
  assessment: string | null;
  treatmentPlan: string | null;
  pulse: number | null;
  temperature: number | null;
  respiratoryRate: number | null;
  oxygenSaturation: number | null;
  bloodPressureSystolic: number | null;
  bloodPressureDiastolic: number | null;
  height: number | null;
  weight: number | null;
  investigationNotPerformedReason: string | null;
}

export interface ClaimEncounterDiagnosis {
  id: number;
  claimEncounterCopyId: number;
  encounterId: number;
  diagnosisId: number | null;
  type: string | null;
  suspected: boolean;
  major: boolean;
  // How long before the visit the complaint started (e.g. 3 DAYS)
  onsetDuration?: number | null;
  onsetDurationUnit?: string | null;
  // Visit date minus the onset duration (YYYY-MM-DD), sent as the emergency claim onset
  onsetDate?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface UpdateClaimEncounterDiagnosesRequest {
  encounterId: number;
  diagnoses: Array<{
    id?: number;
    diagnosisId: number;
    type: string;
    suspected: boolean;
    major: boolean;
  }>;
}

export interface ClaimEncounterProgressNote {
  id: number;
  claimEncounterCopyId: number;
  encounterId: number;
  progressNoteId: number;
  noteText: string;
  cancelledBy: string | null;
  cancelledDate: string | null;
  cancellationReason: string | null;
  createdBy: string | null;
  createdDate: string | null;
  lastModifiedBy: string | null;
  lastModifiedDate: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopySocialHistory {
  id: number;
  claimEncounterCopyId: number;
  socialHistoryId: number;

  isCurrentSmoker?: boolean | null;
  smokeStartDate?: string | null;
  cigaretteAmount?: number | null;
  cigaretteType?: string | null;

  isPreviousSmoker?: boolean | null;
  smokeQuitDate?: string | null;

  exposureToSecondHandSmoke?: boolean | null;

  alcoholConsumption?: boolean | null;
  typeOfAlcohol?: string | null;
  alcoholSinceWhen?: string | null;

  substanceUse?: boolean | null;
  route?: string | null;
  frequency?: string | null;

  physicalLimitation?: string | null;
  diagnosedEatingDisorders?: string | null;

  patientIsFree: boolean;
  freeText?: string | null;

  status: string;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopySurgicalHistory {
  id?: number;
  claimEncounterCopyId: number;
  surgicalHistoryId?: number | null;

  surgery?: string | null;
  dateOfSurgery?: string | null;
  facility?: string | null;
  anesthesiaType?: string | null;
  complications?: string | null;
  adverseReactionsToAnesthesia?: string | null;
  hasImplantsOrDevices?: boolean | null;
  implantsOrDevicesDescription?: string | null;

  patientIsFree: boolean;
  freeText?: string | null;

  status: string;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface DialysisFlowReadingCreateDTO {
  dialysisSessionId: number;

  time?: string | null;

  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;

  pulse?: number | null;

  ufRate?: number | null;
  ufRemoved?: number | null;

  arterialPressure?: number | null;
  venousPressure?: number | null;
  transmembranePressure?: number | null;
}

export interface DialysisMedication {
  id?: number;

  dialysisSessionId: number;

  activeIngredientId: number;

  dose?: number | null;

  doseUnit?: string | null;
}

export interface ClaimEncounterCopyPatientProblem {
  id?: number;
  claimEncounterCopyId: number;
  patientProblemId?: number | null;

  condition?: string | null;
  dateOfDiagnosis?: string | null;
  conditionStatus?: string | null;
  type?: string | null;
  dateOfResolution?: string | null;

  byPatient?: boolean | null;
  sourceOfInformation?: string | null;

  patientIsFree: boolean;
  freeText?: string | null;

  status: string;

  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface DialysisMedicationCreateDTO {
  dialysisSessionId: number;

  activeIngredientId: number;

  dose?: number | null;

  doseUnit?: string | null;
}

export interface DialysisMedicationUpdateDTO {
  id: number;

  dialysisSessionId: number;

  activeIngredientId: number;

  dose?: number | null;

  doseUnit?: string | null;
}
export interface ClaimEncounterCopyFamilyHistory {
  id: number;
  claimEncounterCopyId: number;
  familyHistoryId?: number | null;

  condition?: string | null;
  relation?: string | null;
  inheritedDiseases?: boolean | null;

  patientIsFree: boolean;
  freeText?: string | null;

  status: string;

  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopyHospitalization {
  id: number;
  claimEncounterCopyId: number;
  hospitalizationId?: number | null;
  facility?: string | null;
  reason?: string | null;
  admissionType?: string | null;
  dateOfAdmission?: string | null;
  lengthOfStayDays?: number | null;
  outcomes?: string | null;
  medicalInterventionsPerformed?: string | null;
  patientIsFree: boolean;
  freeText?: string | null;
  status: string;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopyHospitalizationCreateDTO {
  facility?: string | null;
  reason?: string | null;
  admissionType?: string | null;
  dateOfAdmission?: string | null;
  lengthOfStayDays?: number | null;
  outcomes?: string | null;
  medicalInterventionsPerformed?: string | null;
  patientIsFree: boolean;
  freeText?: string | null;
}

export interface ClaimEncounterCopyHospitalizationUpdateDTO {
  facility?: string | null;
  reason?: string | null;
  admissionType?: string | null;
  dateOfAdmission?: string | null;
  lengthOfStayDays?: number | null;
  outcomes?: string | null;
  medicalInterventionsPerformed?: string | null;
  patientIsFree: boolean;
  freeText?: string | null;
}

export interface ClaimEncounterCopyCurrentMedication {
  id: number;
  claimEncounterCopyId: number;
  currentMedicationId?: number;
  activeIngredientId?: number;
  dosage?: number;
  unit?: string;
  frequency?: string;
  startDate?: string;
  patientIsFree: boolean;
  freeText?: string;
  status: string;
  cancelledBy?: string;
  cancelledDate?: string;
  cancellationReason?: string;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopyCurrentMedicationCreateDTO {
  activeIngredientId?: number;
  dosage?: number;
  unit?: string;
  frequency?: string;
  startDate?: string;
  patientIsFree: boolean;
  freeText?: string;
}

export interface ClaimEncounterCopyCurrentMedicationUpdateDTO {
  activeIngredientId?: number;
  dosage?: number;
  unit?: string;
  frequency?: string;
  startDate?: string;
  patientIsFree: boolean;
  freeText?: string;
}

export interface ClaimEncounterCopyDiagnosticOrderTestResult {
  id: number;
  claimEncounterCopyId: number;
  diagnosticOrderTestResultId?: number | null;
  orderTestId?: number | null;
  /** Set when the test was ordered from Service & Products (no diagnostic order test). */
  patientServiceProductId?: number | null;
  profileTestId?: number | null;

  resultValueNumber?: number | null;
  resultValueText?: string | null;

  marker?: string | null;
  normalRangeValue?: string | null;
  resultTypeAtEntry?: string | null;

  status: string;

  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopyDiagnosticOrderTestResultCreateDTO {
  orderTestId?: number | null;
  patientServiceProductId?: number | null;
  profileTestId?: number | null;
  resultValueNumber?: number | null;
  resultValueText?: string | null;
  resultTypeAtEntry?: string | null;
}

export interface ClaimEncounterCopyDiagnosticOrderTestResultUpdateDTO {
  resultValueNumber?: number | null;
  resultValueText?: string | null;
}

export interface ClaimEncounterCopyDiagnosticOrderTestReport {
  id: number;
  claimEncounterCopyId: number;
  diagnosticOrderTestReportId?: number | null;
  orderTestId?: number | null;
  /** Set when the test was ordered from Service & Products (no diagnostic order test). */
  patientServiceProductId?: number | null;

  report?: string | null;
  radiologistInformation?: string | null;
  criticalFindings?: string | null;
  radiologistComments?: string | null;
  severity?: string | null;

  status: string;

  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;

  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
  // Who wrote the original record (createdBy/createdDate are the copy's own)
  originalCreatedBy?: string | null;
  originalCreatedDate?: string | null;
}

export interface ClaimEncounterCopyDiagnosticOrderTestReportCreateDTO {
  orderTestId?: number | null;
  patientServiceProductId?: number | null;
  report?: string | null;
  radiologistInformation?: string | null;
  criticalFindings?: string | null;
  radiologistComments?: string | null;
  severity?: string | null;
}

export interface ClaimEncounterCopyDiagnosticOrderTestReportUpdateDTO {
  report?: string | null;
  radiologistInformation?: string | null;
  criticalFindings?: string | null;
  radiologistComments?: string | null;
  severity?: string | null;
}

export interface ClinicalSummaryVoiceResponse {
  summary: string;
  transcript: string;
}

/* =========================
 *  Dental Chart (Phase C)
 * ========================= */

export type ToothSurface =
  | 'MESIAL'
  | 'DISTAL'
  | 'BUCCAL'
  | 'LINGUAL'
  | 'OCCLUSAL'
  | 'INCISAL'
  | 'FACIAL'
  | 'WHOLE_TOOTH';

export type DentalActionType = 'CONDITION' | 'TREATMENT';

export type DentalChartType = string;
export type DentalChartStatus = string;

export type PlannedTreatmentType = 'DRAFT' | 'CURRENT';

export type PlannedTreatmentStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export type TreatmentScope =
  | 'SPECIFIC_TOOTH'
  | 'UPPER_ARCH'
  | 'LOWER_ARCH'
  | 'FULL_MOUTH';

export type ToothActionOrServiceSource =
  | 'DENTAL_CHART_CDT_TREATMENT'
  | 'DENTAL_CHART_MANUAL_SERVICE'
  | string;

export interface ToothActionDTO {
  id: number;
  toothId: number;
  dentalActionId: number;
  note?: string | null;
  surface?: ToothSurface | null;
  existing?: boolean | null;
  /** Patient-scoped Session Number (API property visitNumber) for Existing chart treatments. */
  visitNumber?: number | null;
  imageName?: string | null;
  // Plain string, not the strict ToothNumber union: holds either a permanent
  // ("Tooth5") or primary/child ("ToothC") tooth identifier.
  toothNumber?: string | null;
  anesthesiaUsed?: string | null;
  dose?: string | null;
  cancelled?: boolean | null;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
  /** Set when this existing finding was carried forward from an earlier chart (id of the original action). */
  carriedFromActionId?: number | null;
  /** Who/when the ORIGINAL finding was recorded (not the carry-forward). */
  originalRecordedBy?: string | null;
  originalRecordedAt?: string | null;
}

export interface ToothActionLogDTO {
  id: number;
  toothId: number;
  dentalActionId: number;
  logType: string;
  logTime?: string | null;
  logOwner?: string | null;
}

export interface ToothCdtDTO {
  id: number;
  toothId: number;
  cdtCodeId: number;
  source?: ToothActionOrServiceSource | null;
  toothActionId?: number | null;
  surface?: ToothSurface | null;
  cancelled?: boolean | null;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
}

export interface ToothServiceDTO {
  id: number;
  toothId: number;
  serviceId: number;
  source?: ToothActionOrServiceSource | null;
  toothActionId?: number | null;
  price?: number | null;
  cancelled?: boolean | null;
  cancelledBy?: string | null;
  cancelledDate?: string | null;
  cancellationReason?: string | null;
}

export interface DentalChartToothDTO {
  id: number;
  chartId: number;
  // Plain string: "Tooth5" (permanent) or "ToothC" (primary/child).
  toothNumber: string;
  missing?: boolean | null;
  actions: ToothActionDTO[];
  history: ToothActionLogDTO[];
  services: ToothServiceDTO[];
  cdts: ToothCdtDTO[];
  /** ACTIVE, REMOVED or REPLACED; only ACTIVE teeth form the chart inventory. */
  inventoryStatus?: 'ACTIVE' | 'REMOVED' | 'REPLACED' | string | null;
  /** Open (pending or in-progress) planned treatments on this tooth. */
  pendingTreatments?: number | null;
  /** Why this tooth cannot be removed or replaced (it has recorded work); null when it can. */
  inventoryProtection?: string | null;
}

export interface DentalChartToothSummaryDTO {
  id: number;
  chartId: number;
  toothNumber: string;
  missing?: boolean | null;
}

export interface DentalChartSummaryDTO {
  id: number;
  patientId: number;
  encounterId: number;
  chartDate?: string | null;
  chartType?: DentalChartType | null;
  status?: DentalChartStatus | null;
  encounterNumber?: string | null;
  /** yyyy-MM-dd */
  encounterDate?: string | null;
  /** HH:mm:ss */
  encounterTime?: string | null;
  encounterType?: string | null;
}

export interface DentalChartResponseDTO {
  id: number;
  patientId: number;
  encounterId: number;
  chartDate?: string | null;
  chartType?: DentalChartType | null;
  status?: DentalChartStatus | null;
  treatmentPlan?: string | null;
  /** Snapshot from Setup at chart creation; display labels use this. */
  numberingSystem?: 'UNIVERSAL' | 'FDI' | 'PALMER' | string | null;
  /** Snapshot of the age rule that seeded this chart. */
  ageRuleId?: number | null;
  numberingMethodId?: number | null;
  numberingLabels?: Record<string, string> | null;
  /** Optimistic-lock version; send it back with an inventory save. */
  version?: number | null;
  teeth: DentalChartToothDTO[];
  /** Removed/replaced teeth, kept with their history. */
  inactiveTeeth?: DentalChartToothDTO[];
  chartActions: ToothActionDTO[];
  historyCharts: DentalChartSummaryDTO[];
}

export interface ChartInventoryChangeDTO {
  action: 'ADD' | 'REMOVE' | 'REPLACE';
  toothNumber: string;
  replacementToothNumber?: string | null;
}

export interface ChartInventoryUpdateDTO {
  expectedVersion: number;
  encounterId: number;
  reason: string;
  changes: ChartInventoryChangeDTO[];
}

export interface ChartInventoryWarningDTO {
  toothNumber: string;
  pendingTreatments: number;
}

export interface ChartInventoryResultDTO {
  chart: DentalChartResponseDTO;
  warnings: ChartInventoryWarningDTO[];
}

export interface ChartInventoryAuditDTO {
  id: number;
  batchId: string;
  action: string;
  toothNumber: string;
  relatedToothNumber?: string | null;
  statusBefore?: string | null;
  statusAfter: string;
  reason: string;
  encounterId: number;
  reopenSessionId?: number | null;
  changedBy?: string | null;
  changedAt?: string | null;
}

export interface ChartUpdateDTO {
  chartDate?: string | null;
  chartType?: DentalChartType | null;
  status?: DentalChartStatus | null;
  treatmentPlan?: string | null;
}

export interface ToothActionSaveDTO {
  id?: number | null;
  toothId: number;
  dentalActionId: number;
  note?: string | null;
  surface?: ToothSurface | null;
  cdtCodeId?: number | null;
  existing?: boolean | null;
  anesthesiaUsed?: string | null;
  dose?: string | null;
}

export interface ToothActionCancelDTO {
  cancellationReason: string;
}

export interface ToothServiceSaveDTO {
  toothId: number;
  serviceId: number;
}

export interface ToothServiceCancelDTO {
  cancellationReason: string;
}

export interface ProgressNoteDTO {
  id: number;
  chartId: number;
  note: string;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface ProgressNoteSaveDTO {
  id?: number | null;
  note: string;
}

export interface PlannedTreatmentDTO {
  /** Persisted plan id; null for chart-only Existing documentation rows. */
  id?: number | null;
  patientId: number;
  encounterId: number;
  type: PlannedTreatmentType;
  /** Session Number (label); stored/API property remains visitNumber. */
  visitNumber?: number | null;
  cdtCodeId?: number | null;
  toothId?: number | null;
  treatmentScope?: TreatmentScope | null;
  coveredToothIds?: number[] | null;
  note?: string | null;
  surface?: ToothSurface | null;
  insurance?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;
  price?: number | null;
  quantity?: number | null;
  discount?: number | null;
  /** FIXED (default/legacy) or PERCENT; `discount` holds the entered value. */
  discountType?: 'FIXED' | 'PERCENT' | null;
  status?: PlannedTreatmentStatus | null;
  patientServiceAndProductId?: number | null;
  source?: ToothActionOrServiceSource | null;
  toothActionId?: number | null;
  cancelled?: boolean | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  tooth?: DentalChartToothSummaryDTO | null;
  /** True when row is a chart Existing treatment projected for documentation (not billable). */
  existing?: boolean | null;
  dentalActionDescription?: string | null;
  /** Clinical snapshot (persisted in clinical_details JSON, not four columns). */
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  /** Authenticated login recorded at completion. Absent on older rows. */
  completedBy?: string | null;
  completedAt?: string | null;
  treatmentPlanId?: number | null;
  treatmentSessionId?: number | null;
  executionEncounterId?: number | null;
  /** Outcome of the chart visual effect, only present in the completion response. */
  chartEffect?: string | null;
}

export interface PlannedTreatmentSaveDTO {
  patientId: number;
  encounterId: number;
  type: PlannedTreatmentType;
  visitNumber?: number | null;
  cdtCodeId?: number | null;
  toothId?: number | null;
  treatmentScope?: TreatmentScope | null;
  coveredToothIds?: number[] | null;
  note?: string | null;
  surface?: ToothSurface | null;
  insurance?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;
  price?: number | null;
  quantity?: number | null;
  discount?: number | null;
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  treatmentPlanId?: number | null;
  treatmentSessionId?: number | null;
  revisionReason?: string | null;
}

export interface PlannedTreatmentBatchSaveDTO {
  patientId: number;
  encounterId: number;
  type: PlannedTreatmentType;
  visitNumber?: number | null;
  cdtCodeId: number;
  toothIds: number[];
  note?: string | null;
  surface?: ToothSurface | null;
  insurance?: number | null;
  serviceId?: number | null;
  procedureId?: number | null;
  price?: number | null;
  quantity?: number | null;
  discount?: number | null;
  discountType?: 'FIXED' | 'PERCENT' | null;
  anesthesiaUsed?: string | null;
  dose?: number | null;
  unit?: string | null;
  fillingMaterial?: string | null;
  treatmentPlanId?: number | null;
  treatmentSessionId?: number | null;
  revisionReason?: string | null;
}

export type DentalTreatmentPlanStatus =
  | 'DRAFT'
  | 'PROPOSED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'CANCELLED';

export interface DentalTreatmentPlanSummaryDTO {
  id: number;
  planNumber: string;
  patientId: number;
  originEncounterId: number;
  originEncounterNumber?: string | null;
  title: string;
  notes?: string | null;
  practitionerId?: number | null;
  status: DentalTreatmentPlanStatus;
  resumeStatus?: DentalTreatmentPlanStatus | null;
  holdReason?: string | null;
  cancellationReason?: string | null;
  createdDate?: string | null;
  completedAt?: string | null;
  completedBy?: string | null;
  completedTreatments: number;
  activeTreatments: number;
}

export interface DentalTreatmentPlanSaveDTO {
  patientId: number;
  originEncounterId: number;
  title: string;
  notes?: string | null;
  practitionerId?: number | null;
}

export interface DentalTreatmentSessionDTO {
  id: number;
  treatmentPlanId: number;
  sessionNumber: number;
}

export interface DentalTreatmentPlanStatusLogDTO {
  id: number;
  treatmentPlanId: number;
  previousStatus?: DentalTreatmentPlanStatus | null;
  newStatus: DentalTreatmentPlanStatus;
  reason?: string | null;
  changedBy: string;
  changedAt: string;
}

export type PlannedTreatmentHistoryAction =
  | 'CREATED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'RETURNED_TO_IN_PROGRESS';

export interface DentalPlannedTreatmentStatusLogDTO {
  id: number;
  plannedTreatmentId: number;
  treatmentPlanId: number;
  toothId?: number | null;
  toothLabel?: string | null;
  action: PlannedTreatmentHistoryAction;
  previousStatus?: string | null;
  newStatus?: string | null;
  reason?: string | null;
  changedBy: string;
  changedAt: string;
}

export interface PlannedTreatmentCancelDTO {
  cancellationReason: string;
}

export interface DentalTreatmentPlanResponseDTO {
  draftTreatments: PlannedTreatmentDTO[];
  currentTreatments: PlannedTreatmentDTO[];
}

export interface PatientActivityChecklistItem {
  label: string;
  done: boolean;
}

export interface PatientActivity {
  id: number;
  patientId: number;
  encounterId?: number | null;
  appointmentId?: number | null;
  facilityId?: number | null;
  category: string;
  activityType: string;
  status: string;
  source: string;
  sourceType?: string | null;
  sourceId?: number | null;
  priority: string;
  note: string;
  dueAt?: string | null;
  completedAt?: string | null;
  completedBy?: string | null;
  outcome?: string | null;
  outcomeNote?: string | null;
  cancellationReason?: string | null;
  cancelledAt?: string | null;
  cancelledBy?: string | null;
  assignedRoles?: string[];
  assignedTo?: string | null;
  checklist?: PatientActivityChecklistItem[];
  planCode?: string | null;
  planRunId?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface PatientActivityCreateDTO {
  patientId: number;
  encounterId?: number | null;
  appointmentId?: number | null;
  activityType: string;
  status?: string | null;
  priority?: string | null;
  note?: string | null;
  dueAt?: string | null;
  assignedRoles?: string[] | null;
  assignedTo?: string | null;
  outcome?: string | null;
}

export interface PatientActivityUpdateDTO {
  encounterId?: number | null;
  appointmentId?: number | null;
  activityType: string;
  priority?: string | null;
  note?: string | null;
  dueAt?: string | null;
  assignedRoles?: string[] | null;
  assignedTo?: string | null;
}

export interface PatientActivityCompleteDTO {
  outcome?: string | null;
  outcomeNote?: string | null;
}

export interface PatientActivityCancelDTO {
  cancellationReason: string;
}

export interface PatientActivityAssignDTO {
  assignedRoles?: string[] | null;
  assignedTo?: string | null;
}

export interface PatientActivityLog {
  id: number;
  activityId: number;
  action:
    | 'CREATED'
    | 'UPDATED'
    | 'ASSIGNED'
    | 'DUE_CHANGED'
    | 'PRIORITY_CHANGED'
    | 'CHECKLIST_CHECKED'
    | 'CHECKLIST_UNCHECKED'
    | 'COMMENTED'
    | 'COMPLETED'
    | 'CANCELLED';
  oldValue?: string | null;
  newValue?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface PatientActivityComment {
  id: number;
  activityId: number;
  body: string;
  createdBy?: string | null;
  createdDate?: string | null;
}

export interface ActivityPlanItem {
  templateCode: string;
  dueOffset?: number | null;
  dueUnit?: 'HOURS' | 'DAYS' | null;
  note?: string | null;
}

export interface ActivityPlan {
  id?: number;
  code: string;
  name: string;
  description?: string | null;
  items: ActivityPlanItem[];
  viewOrder?: number;
  isActive?: boolean;
}

export interface PatientActivityApplyPlanItemDTO {
  activityType: string;
  dueAt: string;
  priority?: string | null;
  assignedRoles?: string[] | null;
  assignedTo?: string | null;
  note?: string | null;
}

export interface PatientActivityApplyPlanDTO {
  patientId: number;
  planCode: string;
  encounterId?: number | null;
  appointmentId?: number | null;
  items: PatientActivityApplyPlanItemDTO[];
}

export interface ActivityCategory {
  id?: number;
  code: string;
  name: string;
  icon?: string | null;
  color?: string | null;
  viewOrder?: number;
  isActive?: boolean;
}

export interface ActivityTemplate {
  id?: number;
  code: string;
  name: string;
  description?: string | null;
  categoryCode: string;
  kind: 'TASK' | 'ACTIVITY';
  defaultPriority?: string;
  dueOffset?: number | null;
  dueUnit?: 'HOURS' | 'DAYS' | null;
  assigneeRoles?: string[];
  creatorRoles?: string[];
  outcomeOptions?: string[];
  checklist?: string[];
  requireOutcome?: boolean;
  isSystem?: boolean;
  viewOrder?: number;
  isActive?: boolean;
}

export interface MobileAppConfigResponseVM {
  id?: number;
  configKey: string;
  configType: string;
  configValue: string | null;
  configValues?: string[] | null;
  description?: string | null;
  createdBy?: string | null;
  createdDate?: string | null;
  lastModifiedBy?: string | null;
  lastModifiedDate?: string | null;
}

export interface MobileAppConfigCreateDTO {
  configKey: string;
  configType: string;
  configValues: string[];
  description?: string | null;
}

export interface MobileAppConfigUpdateDTO {
  id: number;
  configType: string;
  configValues: string[];
  description?: string | null;
}

export interface PortalAppUpdateNotificationVM {
  portalPatientCount: number;
  notifiedCount: number;
}

// ------------------- External Results (Scan Document) -------------------

export type ExternalDocumentType = 'LAB' | 'RADIOLOGY';

/** invalid = not this patient, irrelevant = too old, processed = extracted */
export type ExternalDocumentStatus = 'processed' | 'invalid' | 'irrelevant';

/** Same values as our TestResultMarker enum */
export type ExternalLabMarker =
  | 'NORMAL_MARKER'
  | 'UPPER_LIMIT'
  | 'LOWER_LIMIT'
  | 'CRITICAL_UPPER'
  | 'CRITICAL_LOWER'
  | 'ABNORMAL_MARKER'
  | 'UNKNOWN';

export interface ExternalLabResultEntry {
  testName: string;
  resultDate?: string | null;
  resultValue?: string | null;
  unit?: string | null;
  normalRangeValue?: string | null;
  marker?: ExternalLabMarker | null;
  physicianName?: string | null;
}

export interface ExternalLabResultData {
  documentType: 'lab_result';
  results: ExternalLabResultEntry[];
}

export interface ExternalRadiologyReportEntry {
  reportDate?: string | null;
  testName?: string | null;
  /** Simple HTML, same as our radiology report editor */
  report?: string | null;
  severity?: string | null;
  radiologistInformation?: string | null;
  criticalFindings?: string | null;
  radiologistComments?: string | null;
  physicianName?: string | null;
}

export interface ExternalRadiologyReportData {
  documentType: 'radiology_report' | 'imaging_report';
  reports: ExternalRadiologyReportEntry[];
}

export interface ExternalDocumentMismatch {
  field: 'full_name' | 'sex' | 'date_of_birth' | 'patient_id';
  patient_record_value?: string | null;
  document_value?: string | null;
}

/** Keys stay snake_case: this object is passed through from the AI service as it is */
export interface ExternalDocumentMetadata {
  stage?: 'file_extraction' | 'patient_validation' | 'relevance_check' | 'completed';
  mismatch_details?: ExternalDocumentMismatch[];
  document_date?: string | null;
  relevance_window_days?: number | null;
}

export interface ProcessExternalDocumentResponse {
  status: ExternalDocumentStatus;
  reason?: string | null;
  detectedLanguage?: string | null;
  translated?: boolean;
  documentType?: string | null;
  structuredData?: ExternalLabResultData | ExternalRadiologyReportData | null;
  rawExtractedText?: string;
  requestId?: string | null;
  processingMetadata?: ExternalDocumentMetadata | null;
}

export interface ProcessExternalDocumentRequest {
  file: File;
  documentType: ExternalDocumentType;
  patientId: number;
  translate?: boolean;
  targetLanguage?: string;
}

/** What the AI extracted from the uploaded file, saved with every row */
export interface ExternalResultExtractionInfo {
  patientId: number;
  encounterId?: number | null;
  rawExtractedText?: string | null;
  detectedLanguage?: string | null;
  translated?: boolean;
}

export interface SaveExternalLabResultsRequest extends ExternalResultExtractionInfo {
  results: ExternalLabResultEntry[];
}

export interface SaveExternalRadiologyReportsRequest extends ExternalResultExtractionInfo {
  reports: ExternalRadiologyReportEntry[];
}

export interface ExternalLabResult extends ExternalLabResultEntry, ExternalResultExtractionInfo {
  id: number;
  attachmentId?: number | null;
  translated: boolean;
  createdBy?: string;
  createdDate?: string;
}

export interface ExternalRadiologyReport extends ExternalRadiologyReportEntry, ExternalResultExtractionInfo {
  id: number;
  attachmentId?: number | null;
  translated: boolean;
  createdBy?: string;
  createdDate?: string;
}

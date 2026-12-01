export type RecordStatus = 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
/**
 * Mirrors `app.membership_status`. EXPIRED means "lapsed but still worth a
 * renewal reminder"; CANCELLED means "the member left — stop reminding".
 */
export type MembershipStatus = 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';
export type ProfileType = 'MEMBER' | 'TRAINER' | 'STAFF';
export type KCRole = 'ADMIN' | 'TRAINER' | 'MEMBER' | 'STAFF';
export type DniType = 'CEDULA_NACIONAL' | 'DIMEX' | 'PASAPORTE';

export interface UserBase {
    id: string;
    keycloakSubject: string;
    fullName: string;
    email: string | null;
    phone: string | null;
    dni: string | null;
    dniType: DniType | null;
    birthDate: string | null;
    status: RecordStatus;
    createdAt: string;
    roles: KCRole[];
    profiles: ProfileType[];
}

export interface UserDetail extends UserBase {
    memberProfile?: MemberProfile;
    trainerProfile?: TrainerProfile;
    staffProfile?: StaffProfile;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
}

export interface MemberProfile {
    id: string;
    userId: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    joinedAt: string;
    notes?: string;
    status: RecordStatus;
}

/**
 * One membership term, as returned by `/api/v1/memberships`. There is no amount
 * or payment data: money changes hands at the front desk and the system only
 * tracks the dated flag.
 */
export interface Membership {
    id: string;
    /** `members.id` — the member PROFILE id, not the user id. */
    memberId: string;
    planId: string;
    planName: string;
    /** 'YYYY-MM-DD' */
    startDate: string;
    /** 'YYYY-MM-DD' */
    endDate: string;
    status: MembershipStatus;
    /** Server verdict on whether cancelling is allowed right now (only lapsed terms are). */
    cancellable: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface TrainerProfile {
    id: string;
    userId: string;
    specialty?: string;
    biography?: string;
    status: RecordStatus;
}

export interface StaffProfile {
    id: string;
    userId: string;
    hiredAt: string;
    status: RecordStatus;
}

// --- Member progress (measurements + activity) -----------------------------
// Mirrors the mobile API shapes (apps/mobile/lib/api/types/). Numeric columns
// come back from the backend as strings (drizzle numeric); parse with Number()
// where a numeric value is needed.

export interface Measurement {
    id: string;
    memberId: string;
    /** 'YYYY-MM-DD' */
    measuredAt: string;
    weightKg: string | null;
    heightCm: string | null;
    bodyFatPercentage: string | null;
    waistCm: string | null;
    notes: string | null;
    createdAt: string;
}

export interface MeasurementVariation {
    weightKg: number | null;
    heightCm: number | null;
    bodyFatPercentage: number | null;
    waistCm: number | null;
}

export interface MeasurementSummary {
    first: Measurement | null;
    latest: Measurement | null;
    variations: MeasurementVariation;
    totalRecords: number;
}

export interface DailyActivity {
    id: string;
    memberId: string;
    /** 'YYYY-MM-DD' */
    date: string;
    steps: number;
    caloriesTotal: string;
    activeMinutes: number;
    exerciseCount: number;
    distanceMeters: string;
    source: 'HEALTH_CONNECT' | 'MANUAL';
    createdAt: string;
    updatedAt: string;
}

export interface UsersFilters {
    page?: number;
    limit?: number;
    name?: string;
    email?: string;
    phone?: string;
    dni?: string;
    profile?: 'MEMBER' | 'TRAINER' | 'STAFF';
    status?: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
    sortBy?: 'fullName' | 'phone' | 'dni' | 'status' | 'createdAt';
    sortDir?: 'asc' | 'desc';
}

export interface CreateUserInput {
    fullName: string;
    email: string;
    phone?: string;
    dniType: 'CEDULA_NACIONAL' | 'DIMEX' | 'PASAPORTE';
    dni: string;
    birthDate?: string;
    profileType: 'MEMBER' | 'TRAINER' | 'STAFF';
    memberFields?: {
        joinedAt?: string;
        emergencyContactName?: string;
        emergencyContactPhone?: string;
    };
    trainerFields?: { specialty?: string; biography?: string };
    staffFields?: { hiredAt?: string };
}

export interface UpdateUserInput {
    fullName?: string;
    phone?: string;
    status?: string;
    dni?: string;
    dniType?: DniType;
    birthDate?: string;
}

export interface CreateProfileInput {
    profileType: 'MEMBER' | 'TRAINER' | 'STAFF';
    joinedAt?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    specialty?: string;
    biography?: string;
    hiredAt?: string;
}

export interface UpdateMemberProfileInput {
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    notes?: string;
}

export interface UpdateTrainerProfileInput {
    specialty?: string;
    biography?: string;
}

export interface TsePersonData {
    fullName: string;
    dni: string;
    /** Empty string when the source is the national roll (PADRON), which lacks DOB. */
    dateOfBirth: string;
    nationality: string;
    /** Which registry resolved the lookup. Cosmetic (badge label). Defaults to 'TSE'. */
    source?: 'TSE' | 'PADRON';
}

export interface CreateMembershipInput {
    startDate: string;
    endDate: string;
    planId?: string;
}

/** The users-list filter form (UI state); `toApiFilters` turns it into `UsersFilters`. */
export interface UsersFilterForm {
    profile: ProfileType | 'ALL';
    status: RecordStatus | 'ALL';
    name: string;
    email: string;
    phone: string;
    dni: string;
}

/** Values of the profile "General" tab form. */
export interface GeneralFormValues {
    fullName: string;
    dni: string;
    dniType: DniType | '';
    birthDate: string;
    phone: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    notes: string;
    specialty: string;
    biography: string;
}

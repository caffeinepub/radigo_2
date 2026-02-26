import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface RegisterCaptainInput {
    panPhoto: ExternalBlob;
    selfiePhoto: ExternalBlob;
    fullName: string;
    mobileNumber: string;
    gender: Gender;
    panNumber: string;
    aadhaarNumber: string;
    aadhaarPhoto: ExternalBlob;
}
export interface Location {
    latitude: number;
    longitude: number;
}
export type Timestamp = bigint;
export interface Trip {
    startTime: Timestamp;
    status: T;
    vehicleType: T__1;
    endTime?: Timestamp;
    fare: bigint;
    tripId: Id;
    distance: number;
    dropLocation: Location;
    preferWomenCaptain: boolean;
    pickupText: string;
    captain: Principal;
    rider: Principal;
    dropText: string;
    pickupLocation: Location;
}
export interface RiderProfile {
    id: Id;
    principal: Principal;
    name: string;
    mobileNumber: string;
    gender: Gender;
}
export interface RechargeCaptainInput {
    amount: bigint;
}
export interface EmergencyContact {
    relation: string;
    name: string;
    mobileNumber: string;
}
export interface BookingResult {
    status: T;
    vehicleType: T__1;
    fare: bigint;
    tripId: Id;
    dropLocation: Location;
    pickupLocation: Location;
}
export interface BookingRequest {
    vehicleType: T__1;
    fare: bigint;
    distance: number;
    dropLocation: Location;
    preferWomenCaptain: boolean;
    pickupText: string;
    dropText: string;
    pickupLocation: Location;
}
export interface CaptainProfile {
    id: Id;
    principal: Principal;
    panPhoto: ExternalBlob;
    totalTrips: bigint;
    selfiePhoto: ExternalBlob;
    rejectionReason?: string;
    fullName: string;
    mobileNumber: string;
    rechargeActive: boolean;
    kycStatus: T__2;
    isVerified: boolean;
    gender: Gender;
    panNumber: string;
    totalEarnings: bigint;
    aadhaarNumber: string;
    aadhaarPhoto: ExternalBlob;
}
export interface WithdrawalInput {
    upiId: string;
    amount: bigint;
}
export interface RegisterRiderInput {
    name: string;
    mobileNumber: string;
    gender: Gender;
}
export interface GPSUpdateRequest {
    tripId: Id;
    location: Location;
}
export interface SOSAlert {
    id: Id;
    tripId: Id;
    timestamp: Timestamp;
    location: Location;
    rider: Principal;
}
export interface FareEstimateResult {
    vehicleType: T__1;
    totalFare: bigint;
    distance: number;
    distanceFare: bigint;
    baseFare: bigint;
}
export interface Recharge {
    id: Id;
    active: boolean;
    timestamp: Timestamp;
    captain: Principal;
    amount: bigint;
}
export interface FareEstimateInput {
    vehicleType: T__1;
    distance: number;
}
export type Id = string;
export interface WithdrawalRequest {
    id: Id;
    status: string;
    timestamp: Timestamp;
    captain: Principal;
    upiId: string;
    amount: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
}
export enum Gender {
    other = "other",
    female = "female",
    male = "male"
}
export enum T {
    cancelled = "cancelled",
    completed = "completed",
    ongoing = "ongoing",
    searching = "searching"
}
export enum T__1 {
    auto = "auto",
    bike = "bike"
}
export enum T__2 {
    verified = "verified",
    pending = "pending",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminApproveCaptain(captainId: Principal): Promise<CaptainProfile>;
    adminRejectCaptain(captainId: Principal, reason: string): Promise<CaptainProfile>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookRide(request: BookingRequest): Promise<BookingResult>;
    calculateFare(input: FareEstimateInput): Promise<FareEstimateResult>;
    getActiveTrips(): Promise<Array<Trip>>;
    getAdminCaptainList(): Promise<Array<CaptainProfile>>;
    getAllSOSAlerts(): Promise<Array<SOSAlert>>;
    getAllWithdrawalRequests(): Promise<Array<WithdrawalRequest>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCaptainInfo(): Promise<CaptainProfile | null>;
    getCaptainProfile(captainId: Principal): Promise<CaptainProfile>;
    getCurrentTrip(principal: Principal): Promise<Trip>;
    getDefaultEmergencyContacts(): Promise<Array<EmergencyContact>>;
    getRiderProfile(): Promise<RiderProfile | null>;
    getTripHistory(principal: Principal): Promise<Array<Trip>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    rechargeCaptain(input: RechargeCaptainInput): Promise<Recharge>;
    registerCaptain(input: RegisterCaptainInput): Promise<CaptainProfile>;
    registerRider(input: RegisterRiderInput): Promise<RiderProfile>;
    requestWithdrawal(input: WithdrawalInput): Promise<WithdrawalRequest>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendSOS(tripId: Id, location: Location): Promise<SOSAlert>;
    updateGPS(update: GPSUpdateRequest): Promise<Trip>;
    updateTripStatus(tripId: Id, newStatus: T): Promise<Trip>;
}

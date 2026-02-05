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
export interface PostAnalytics {
    day: string;
    count: bigint;
}
export interface UserProfile {
    name: string;
}
export interface SupportiveResponse {
    message: string;
    timestamp: Time;
}
export type Time = bigint;
export interface Comment {
    text: string;
    author: Principal;
    timestamp: Time;
}
export interface AnalyticsData {
    dailyActivity: Array<PostAnalytics>;
    totalUsers: bigint;
    totalPosts: bigint;
}
export interface AppStats {
    totalUsers: bigint;
    totalPosts: bigint;
}
export interface PublicPost {
    id: bigint;
    title: string;
    lastActivity: Time;
    author: Principal;
    story: string;
    timestamp: Time;
    image?: ExternalBlob;
    comments: Array<Comment>;
    supportiveResponse?: SupportiveResponse;
    reactions: Array<Reaction>;
}
export interface FounderCertificate {
    dateIssued: string;
    signature: string;
    mission: string;
    name: string;
    role: string;
    description: string;
    certificateTitle: string;
}
export interface Reaction {
    user: Principal;
    emoji: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: bigint, text: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createPost(title: string, story: string, image: ExternalBlob | null): Promise<bigint>;
    getAllPosts(): Promise<Array<PublicPost>>;
    getAnalyticsData(): Promise<AnalyticsData>;
    getAppStats(): Promise<AppStats>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getComments(postId: bigint): Promise<Array<Comment>>;
    getFounderCertificate(): Promise<FounderCertificate | null>;
    getPostsByUser(user: Principal): Promise<Array<PublicPost>>;
    getReactions(postId: bigint): Promise<Array<Reaction>>;
    getSupportiveResponse(postId: bigint): Promise<SupportiveResponse | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initializeAccessControl(): Promise<void>;
    initializeFounderCertificate(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    reactToPost(postId: bigint, emoji: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}

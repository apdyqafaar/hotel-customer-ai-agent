export const conversationStatuses = ["active", "disable", "end"] as const;

export type ConversationStatus = (typeof conversationStatuses)[number];
export interface IUser{
    id: string;
    createdAt: Date;
    updatedAt: Date;
    email: string;
    emailVerified: boolean;
    name: string;
    image?: string | null | undefined;
}

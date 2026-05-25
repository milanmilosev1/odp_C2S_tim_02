export type Invitation = {
    id: number,
    teamId: number,
    teamName: string,
    teamTag: string,
    inviterId: number,
    inviteeId: number,
    status: string,
    respondedAt: string
}
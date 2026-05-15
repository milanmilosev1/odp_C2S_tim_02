export type Tournament = {
  id: string;
  name: string;
  gameId: number;
  format: string;
  prizePool: string;
  status: string;
  minTeamSize?: number;
  registrationDeadline?: string;
  startDate?: string;
  teamCount?: number;
};

export type Game = {
  id: string;
  name: string;
  genre: string;
  maxTeamSize: number;
  activeTournaments: number;
};

export type Team = {
  id: string;
  name: string;
  tag: string;
  members: number;
};

export type TeamDetails = Team & {
  logo?: string;
  description?: string;
  membersList?: {
    id: string;
    gamerTag: string;
    role: string;
  }[];
};

export type FeatureCard = {
  title: string;
  description: string;
  actionLabel: string;
  onFilter: () => void;
};

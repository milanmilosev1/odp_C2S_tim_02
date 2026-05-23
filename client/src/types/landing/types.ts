export type Tournament = {
  id: string;
  name: string;
  game: string;
  format: string;
  prizePool: string;
  status: string;
  maxTeamSize?: number;
  applicationDeadline?: string;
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

export type FeatureCard = {
  title: string;
  description: string;
  actionLabel: string;
  onFilter: () => void;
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

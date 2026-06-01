import type { Match, MatchPlayer } from "../admin/types";

export const TournamentFormat = {
  SINGLE_ELIMINATION: "SINGLE_ELIMINATION",
  DOUBLE_ELIMINATION: "DOUBLE_ELIMINATION",
  ROUND_ROBIN: "ROUND_ROBIN",
} as const;

export type TournamentFormat = typeof TournamentFormat[keyof typeof TournamentFormat];

export const TournamentStatus = {
  UPCOMING: "UPCOMING",
  ONGOING: "ONGOING",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  REGISTRATION_OPEN: "REGISTRATION_OPEN",
  REGISTRATION_CLOSED: "REGISTRATION_CLOSED",
} as const;

export type TournamentStatus = typeof TournamentStatus[keyof typeof TournamentStatus];

export const GameGenres = {
  ACTION: "ACTION",
  FPS: "FPS",
  RPG: "RPG",
  SPORTS: "SPORTS",
} as const;

export type GameGenre = typeof GameGenres[keyof typeof GameGenres];

export type Tournament = {
  id: string | number;
  name: string;
  gameId: number;
  format: string | TournamentFormat;
  prizePool: string | number;
  status: string | TournamentStatus;
  maxTeams?: number;
  minTeamSize?: number;
  registrationDeadline?: string;
  startDate?: string;
  teamCount?: number;
  createdAt?: string;
  registrations?: Registration[];
};

export type Game = {
  id: string;
  name: string;
  genre: string | GameGenre;
  maxTeamSize: number;
  activeTournaments?: number;
  logo?: string;
};

export type Team = {
  id: string;
  name: string;
  tag: string;
  members: number;
  logo?: string;
  description?: string;
  gameId?: number;
};

export type TeamDetails = Team & {
    description?: string;
    membersList?: {
      id: number;
      gamerTag: string;
      role?: string;
    }[];
    stats?: {
      wl?: string;
      rank?: string;
    };
    recentMatches?: Match[];
  };
  
export type MatchDetails = {
    details?: string;
    players?: { team1: MatchPlayer[]; team2: MatchPlayer[] };
};
  
export type UserProfile = {
    id: string | number;
    email: string;
    gamerTag: string;
    fullName: string;      
    profilePhoto: string;  
    name?: string;         
    avatar?: string;
    bio?: string;
    favoriteGames?: string[];
};

export type FeatureCard = {
  title: string;
  description: string;
  actionLabel: string;
  onFilter: () => void;
};

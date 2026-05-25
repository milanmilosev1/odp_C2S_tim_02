import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { FeatureCard, Game, Team, Tournament } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { HeroSection } from "../../components/landing/HeroSection";
import { FeatureCards } from "../../components/landing/FeatureCards";
import { TournamentsSection } from "../../components/landing/TournamentsSection";
import { GamesSection } from "../../components/landing/GamesSection";
import { TeamsSection } from "../../components/landing/TeamsSection";
import { LandingFooter } from "../../components/landing/LandingFooter";
import { TournamentModal } from "../../components/landing/TournamentModal";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { teamsApi } from "../../api_services/teams/TeamsAPIService";
import type { ApiResponse } from "../../types/response/ApiResponse";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";

export default function LandingPage() {
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    
    const [games, setGames] = useState<Game[]>([]);
    const [teams, setTeams] = useState<Team[]>([]);
    const [tournaments, setTournaments] = useState<Tournament[]>([]);

    useEffect(() => {
        if (isAuthenticated) {
            const path = user?.role === "admin" ? "/admin" : "/dashboard";
            navigate(path, { replace: true });
        }
    }, [isAuthenticated, user, navigate]);

    const setDataState = <T,>(response: ApiResponse<T>, setState: React.Dispatch<React.SetStateAction<T>>) => {
        if(response.success && response.data){
            setState(response.data ?? []);
        }
    }

    useEffect(() => {
        gamesApi.getAll().then(response => setDataState(response, setGames));
        teamsApi.getAll().then(response => setDataState(response, setTeams));
        tournametsApi.getAll().then(response => setDataState(response,setTournaments));
    }, []);

    const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

    const [tournamentStatusFilter, setTournamentStatusFilter] = useState<string | null>(null);
    const [tournamentFormatFilter, setTournamentFormatFilter] = useState<string | null>(null);
    const [tournamentGameFilter, setTournamentGameFilter] = useState<string | null>(null);
    const [activeTournament, setActiveTournament] = useState<Tournament | null>(null);
    const [gameGenreFilter, setGameGenreFilter] = useState<string | null>(null);
    const [teamTagFilter, setTeamTagFilter] = useState("");
    const [matchRoundFilter, setMatchRoundFilter] = useState<string | null>(null);
    const [matchStatusFilter, setMatchStatusFilter] = useState<string | null>(null);
    const [matchTeamFilter, setMatchTeamFilter] = useState<string | null>(null);

    const tournamentsReady = tournaments.length > 0;
    const gamesReady = games.length > 0;
    const teamsReady = teams.length > 0;

    const tournamentStatusOptions = ["Active", "Registration", "Completed"];
    const tournamentFormatOptions = ["Single Elim", "Double Elim", "Swiss"];
    const tournamentGameOptions = Array.from(new Set(games.map((game) => game.name))).filter(Boolean);
    const gameGenreOptions = Array.from(new Set(games.map((game) => game.genre))).filter(Boolean);

    const filteredTournaments = tournaments.filter((tournament) => {
        if (tournamentStatusFilter && tournament.status.toLowerCase() !== tournamentStatusFilter.toLowerCase()) return false;
        if (tournamentFormatFilter && !tournament.format.toLowerCase().includes(tournamentFormatFilter.toLowerCase())) return false;
        const tournamentGame = (tournament as Tournament & { game?: string }).game;
        if (tournamentGameFilter && tournamentGame?.toLowerCase() !== tournamentGameFilter.toLowerCase()) return false;
        return true;
    });

    const filteredGames = games.filter((game) => {
        if (gameGenreFilter && game.genre.toLowerCase() !== gameGenreFilter.toLowerCase()) return false;
        return true;
    });

    const normalizedTeamFilter = teamTagFilter.trim().toLowerCase();
    const filteredTeams = teams.filter((team) => {
        if (!normalizedTeamFilter) return true;
        return team.tag.toLowerCase().includes(normalizedTeamFilter) || team.name.toLowerCase().includes(normalizedTeamFilter);
    });

    const tournamentsFilteredReady = filteredTournaments.length > 0;
    const gamesFilteredReady = filteredGames.length > 0;
    const teamsFilteredReady = filteredTeams.length > 0;
    const hasTournamentFilters = Boolean(tournamentStatusFilter || tournamentFormatFilter || tournamentGameFilter);
    const hasGameFilters = Boolean(gameGenreFilter);
    const hasTeamFilters = Boolean(teamTagFilter.trim());

    const scrollToSection = (id: string) => {
        const target = document.getElementById(id);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const featureCards: FeatureCard[] = [
        {
            title: "Tournaments",
            description: "View formats, prize pools, and status in one place.",
            actionLabel: "Filter by status",
            onFilter: () => {
                setTournamentStatusFilter("Active");
                setTournamentFormatFilter(null);
                setTournamentGameFilter(null);
                scrollToSection("tournaments");
            },
        },
        {
            title: "Games catalogue",
            description: "Track the games that power each tournament.",
            actionLabel: "Filter by genre",
            onFilter: () => {
                const nextGenre = gameGenreOptions[0] ?? null;
                setGameGenreFilter(nextGenre);
                scrollToSection("games");
            },
        },
        {
            title: "Team profiles",
            description: "Review rosters, performance, and match history.",
            actionLabel: "Filter by tag",
            onFilter: () => {
                const nextTag = teams[0]?.tag ?? "";
                setTeamTagFilter(nextTag);
                scrollToSection("teams");
            },
        },
        {
            title: "Live brackets",
            description: "Follow every round with connected bracket view.",
            actionLabel: "Filter by round",
            onFilter: () => {
                setMatchRoundFilter("Semifinal");
                setMatchStatusFilter(null);
                setMatchTeamFilter(null);
                scrollToSection("bracket");
            },
        },
    ];

    if (isAuthenticated) return null;

    return (
        <main className="min-h-screen bg-[#080b0f] text-[#e6e2d8] relative overflow-hidden">
            <div aria-hidden className="pointer-events-none absolute -top-40 -right-20 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(236,72,153,0.25),rgba(236,72,153,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-20 -left-20 h-160 w-160 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.25),rgba(56,189,248,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-1/3 -right-32 h-112 w-md rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.2),rgba(16,185,129,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute top-2/3 -left-32 h-144 w-xl rounded-full bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.2),rgba(234,179,8,0)_70%)] blur-[100px]" />
            <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-144 w-200 -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),rgba(139,92,246,0)_70%)] blur-[120px]" />

            <div className="relative">
                <LandingHeader isAuthenticated={isAuthenticated} dashboardPath={dashboardPath} />
                <HeroSection
                    tournamentsCount={tournaments.length}
                    teamsCount={teams.length}
                    gamesCount={games.length}
                />
                <FeatureCards cards={featureCards} />
                <TournamentsSection
                    tournamentsReady={tournamentsReady}
                    tournamentsFilteredReady={tournamentsFilteredReady}
                    filteredTournaments={filteredTournaments}
                    tournamentStatusOptions={tournamentStatusOptions}
                    tournamentFormatOptions={tournamentFormatOptions}
                    tournamentStatusFilter={tournamentStatusFilter}
                    tournamentFormatFilter={tournamentFormatFilter}
                    tournamentGameFilter={tournamentGameFilter}
                    hasTournamentFilters={hasTournamentFilters}
                    games={games}
                    onTournamentSelect={setActiveTournament}
                    onStatusFilterToggle={(status) => setTournamentStatusFilter(status === tournamentStatusFilter ? null : status)}
                    onFormatFilterToggle={(format) => setTournamentFormatFilter(format === tournamentFormatFilter ? null : format)}
                    onGameFilterToggle={() => setTournamentGameFilter(tournamentGameFilter ? null : (tournamentGameOptions[0] ?? null))}
                    onClearFilters={() => {
                        setTournamentStatusFilter(null);
                        setTournamentFormatFilter(null);
                        setTournamentGameFilter(null);
                    }}
                />
                <GamesSection
                    gamesReady={gamesReady}
                    gamesFilteredReady={gamesFilteredReady}
                    filteredGames={filteredGames}
                    gameGenreOptions={gameGenreOptions}
                    gameGenreFilter={gameGenreFilter}
                    hasGameFilters={hasGameFilters}
                    onGenreFilterToggle={(genre) => setGameGenreFilter(genre === gameGenreFilter ? null : genre)}
                    onClearFilters={() => setGameGenreFilter(null)}
                />
                <TeamsSection
                    teamsReady={teamsReady}
                    teamsFilteredReady={teamsFilteredReady}
                    filteredTeams={filteredTeams}
                    teamTagFilter={teamTagFilter}
                    hasTeamFilters={hasTeamFilters}
                    onTeamFilterChange={setTeamTagFilter}
                    onClearFilters={() => setTeamTagFilter("")}
                />
                <LandingFooter isAuthenticated={isAuthenticated} />
                <TournamentModal
                    tournament={activeTournament}
                    isOpen={!!activeTournament}
                    onClose={() => setActiveTournament(null)}
                    games={games}
                />
            </div>
        </main>
    );
}
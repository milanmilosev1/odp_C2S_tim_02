import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { GameGenres, TournamentStatus, type Game, type Team, type Tournament } from "../../types/landing/types";
import { LandingHeader } from "../../components/landing/LandingHeader";
import { HeroSection } from "../../components/landing/HeroSection";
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

    const [tournamentStatusFilter, setTournamentStatusFilter] = useState<string>();
    const [tournamentFormatFilter, setTournamentFormatFilter] = useState<string>();
    const [tournamentGameFilter, setTournamentGameFilter] = useState<string>();
    const [activeTournament, setActiveTournament] = useState<Tournament>();
    const [selectedGame, setSelectedGame] = useState<Game>();
    const [gameGenreFilter, setGameGenreFilter] = useState<string>();
    const [teamTagFilter, setTeamTagFilter] = useState("");

    const tournamentsReady = tournaments.length > 0;
    const gamesReady = games.length > 0;
    const teamsReady = teams.length > 0;

    const tournamentStatusOptions = Object.values(TournamentStatus);
    const tournamentFormatOptions = Array.from(new Set(tournaments.map((tournament) => String(tournament.format)))).filter(Boolean);
    const tournamentGameOptions = games.map((game) => ({ id: String(game.id), name: game.name }));
    const gameGenreOptions = Object.values(GameGenres);

    const normalizeFilterValue = (value: string | number): string => {
        return String(value).trim().toLowerCase();
    };

    const filteredTournaments = tournaments.filter((tournament) => {
        if (tournamentStatusFilter && normalizeFilterValue(tournament.status) !== normalizeFilterValue(tournamentStatusFilter)) return false;
        if (tournamentFormatFilter && normalizeFilterValue(tournament.format) !== normalizeFilterValue(tournamentFormatFilter)) return false;
        if (tournamentGameFilter && String(tournament.gameId) !== tournamentGameFilter) return false;
        return true;
    });

    const filteredGames = games.filter((game) => {
        if (gameGenreFilter && game.genre.toLowerCase() !== gameGenreFilter.toLowerCase()) return false;
        return true;
    });

    useEffect(() => {
        if (!selectedGame) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [selectedGame]);

    const isActiveTournament = (tournament: Tournament): boolean => {
        const status = String(tournament.status).toLowerCase();
        return status === TournamentStatus.REGISTRATION_OPEN ||
            status === TournamentStatus.ONGOING ||
            status === TournamentStatus.UPCOMING;
    };

    const selectedGameTournaments = selectedGame
        ? tournaments.filter((tournament) =>
            String(tournament.gameId) === String(selectedGame.id) &&
            isActiveTournament(tournament)
        )
        : [];

    const normalizedTeamFilter = teamTagFilter.trim().toLowerCase();
    const filteredTeams = teams.filter((team) => {
        if (!normalizedTeamFilter) return true;
        return team.tag.toLowerCase().includes(normalizedTeamFilter) || team.name.toLowerCase().includes(normalizedTeamFilter);
    });

    const tournamentsFilteredReady = filteredTournaments.length > 0;
    const gamesFilteredReady = filteredGames.length > 0;
    const teamsFilteredReady = filteredTeams.length > 0;
    const hasTournamentFilters = Boolean(tournamentStatusFilter || tournamentFormatFilter || tournamentGameFilter);
    const hasTeamFilters = Boolean(teamTagFilter.trim());

    if (isAuthenticated) return <></>;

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
                <TournamentsSection
                    tournamentsReady={tournamentsReady}
                    tournamentsFilteredReady={tournamentsFilteredReady}
                    filteredTournaments={filteredTournaments}
                    tournamentStatusOptions={tournamentStatusOptions}
                    tournamentFormatOptions={tournamentFormatOptions}
                    tournamentGameOptions={tournamentGameOptions}
                    tournamentStatusFilter={tournamentStatusFilter}
                    tournamentFormatFilter={tournamentFormatFilter}
                    tournamentGameFilter={tournamentGameFilter}
                    hasTournamentFilters={hasTournamentFilters}
                    games={games}
                    onTournamentSelect={setActiveTournament}
                    onStatusFilterToggle={(status) => setTournamentStatusFilter(status === tournamentStatusFilter ? undefined : status)}
                    onFormatFilterToggle={(format) => setTournamentFormatFilter(format === tournamentFormatFilter ? undefined : format)}
                    onGameFilterToggle={(gameId) => setTournamentGameFilter(gameId === tournamentGameFilter ? undefined : gameId)}
                    onClearFilters={() => {
                        setTournamentStatusFilter(undefined);
                        setTournamentFormatFilter(undefined);
                        setTournamentGameFilter(undefined);
                    }}
                />
                <GamesSection
                    gamesReady={gamesReady}
                    gamesFilteredReady={gamesFilteredReady}
                    filteredGames={filteredGames}
                    gameGenreOptions={gameGenreOptions}
                    gameGenreFilter={gameGenreFilter}
                    onGameSelect={setSelectedGame}
                    onGenreFilterToggle={(genre) => setGameGenreFilter(genre === gameGenreFilter ? undefined : genre)}
                    onClearFilters={() => setGameGenreFilter(undefined)}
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
                    onClose={() => setActiveTournament(undefined)}
                    games={games}
                    teams={teams}
                />
                {selectedGame && (
                    <div className="fixed inset-0 z-50">
                        <div
                            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                            onClick={() => setSelectedGame(undefined)}
                            aria-hidden
                        />

                        <div className="relative z-10 mx-auto mt-10 w-[min(960px,92vw)]">
                            <div
                                role="dialog"
                                aria-modal="true"
                                aria-labelledby="game-modal-title"
                                className="max-h-[85vh] overflow-hidden rounded-[28px] border border-white/10 bg-[#0f141b] text-white/90 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.8)]"
                            >
                                <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-5">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.28em] text-white/50">Game details</p>
                                        <h3 id="game-modal-title" className="text-2xl font-semibold">
                                            {selectedGame.name}
                                        </h3>
                                        <p className="mt-1 text-sm text-white/60">
                                            {selectedGame.genre} - max team size {selectedGame.maxTeamSize}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedGame(undefined)}
                                        className="h-9 w-9 rounded-full border border-white/20 text-white/70 transition hover:border-white/50 hover:text-white"
                                        aria-label="Close game details"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="grid max-h-[calc(85vh-86px)] gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-12">
                                    <div className="lg:col-span-5">
                                        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#141b26]">
                                            <div className="h-72 w-full">
                                                {selectedGame.logo ? (
                                                    <img
                                                        src={selectedGame.logo}
                                                        alt={`${selectedGame.name} logo`}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-sky-500/20 via-violet-500/10 to-emerald-500/15">
                                                        <span className="text-6xl font-black uppercase text-white/30">
                                                            {selectedGame.name.slice(0, 1)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                                                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Genre</p>
                                                <p className="mt-1 font-semibold">{selectedGame.genre}</p>
                                            </div>
                                            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                                                <p className="text-xs uppercase tracking-[0.24em] text-white/50">Team size</p>
                                                <p className="mt-1 font-semibold">{selectedGame.maxTeamSize}</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="lg:col-span-7">
                                        <div className="mb-4 flex items-center justify-between gap-4">
                                            <div>
                                                <p className="text-xs uppercase tracking-[0.28em] text-white/50">Active tournaments</p>
                                                <h4 className="mt-1 text-lg font-semibold">{selectedGameTournaments.length} available</h4>
                                            </div>
                                        </div>

                                        {selectedGameTournaments.length > 0 ? (
                                            <div className="space-y-3">
                                                {selectedGameTournaments.map((tournament) => (
                                                    <div
                                                        key={tournament.id}
                                                        className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                                                    >
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div>
                                                                <p className="font-semibold text-white">{tournament.name}</p>
                                                                <p className="mt-1 text-sm text-white/50">{tournament.format}</p>
                                                            </div>
                                                            <span className="rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.16em] text-white/60">
                                                                {tournament.status}
                                                            </span>
                                                        </div>
                                                        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                                                            <div>
                                                                <p className="text-white/40">Prize pool</p>
                                                                <p className="font-semibold">{tournament.prizePool}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-white/40">Max teams</p>
                                                                <p className="font-semibold">{tournament.maxTeams ?? "-"}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="rounded-3xl border border-dashed border-white/10 bg-white/3 px-6 py-12 text-center">
                                                <p className="text-sm text-white/45">No active tournaments for this game right now.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}

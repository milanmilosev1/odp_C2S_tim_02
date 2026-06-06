import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { PageHeader, ErrorBox, SuccessBox } from "../../components/ui/UI";
import { tournametsApi } from "../../api_services/tournaments/TournamentsAPIService";
import { gamesApi } from "../../api_services/games/GamesAPIService";
import { readItem } from "../../helpers/local_storage";
import type { Match } from "../../types/admin/types";
import type { Tournament } from "../../types/landing/types";
import { TournamentFormat, TournamentStatus } from "../../types/landing/types";
import { BracketPanel } from "../../components/admin/matches/BracketPanel";
import { MatchList } from "../../components/admin/matches/MatchList";
import { GenerateBracketModal, ScoreModal } from "../../components/admin/matches/MatchModals";
import { TournamentPicker } from "../../components/admin/matches/TournamentPicker";
import type { TeamMaps } from "../../components/admin/matches/MatchTeamIdentity";

const MATCHES_BASE = import.meta.env.VITE_API_URL + "/matches";
const TEAMS_BASE = import.meta.env.VITE_API_URL + "/teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const emptyTeamMaps = (): TeamMaps => ({ names: {}, logos: {} });

function apiErrorMessage(error: unknown, fallback = "Connection error"): string {
  if (!axios.isAxiosError(error)) return fallback;
  return (error.response?.data as { message?: string })?.message ?? "Server error";
}

function requestErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return String(error);

  const status = error.response?.status;
  const message = (error.response?.data as { message?: string })?.message ?? error.message;
  return `Request failed${status ? ` (${status})` : ""}: ${message}`;
}

function groupMatchesByRound(matches: Match[]): Record<number, Match[]> {
  return matches.reduce<Record<number, Match[]>>((acc, match) => {
    (acc[match.round] = acc[match.round] ?? []).push(match);
    return acc;
  }, {});
}

function buildBracketTeamNames(matches: Match[], teamNames: Record<number, string>): string[] | undefined {
  if (matches.length === 0) return undefined;

  const minRound = Math.min(...matches.map((match) => match.round));
  const firstRoundMatches = matches
    .filter((match) => match.round === minRound)
    .sort((a, b) => a.id - b.id);
  const slots = Array.from({ length: firstRoundMatches.length * 2 }, () => "TBD");

  firstRoundMatches.forEach((match, index) => {
    slots[index * 2] = teamNames[match.team1Id] ?? `Team #${match.team1Id}`;
    slots[index * 2 + 1] = teamNames[match.team2Id] ?? `Team #${match.team2Id}`;
  });

  return slots;
}

export default function AdminMatchesPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [games, setGames] = useState<{ id: number | string; name: string }[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [selectedGameId, setSelectedGameId] = useState<number | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teamMaps, setTeamMaps] = useState<TeamMaps>(emptyTeamMaps());
  const [loadingTournaments, setLoadingTournaments] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [saving, setSaving] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showGenerateConfirm, setShowGenerateConfirm] = useState(false);
  const [pendingTournamentId, setPendingTournamentId] = useState<number | null>(null);
  const [generateContext, setGenerateContext] = useState<"manual" | "select">("manual");

  useEffect(() => {
    tournametsApi.getAll()
      .then((res) => {
        if (res.success) setTournaments(res.data ?? []);
      })
      .finally(() => setLoadingTournaments(false));

    void gamesApi.getAll().then((res) => {
      if (res.success) setGames(res.data ?? []);
    });
  }, []);

  const resolveTeamMaps = useCallback(async (matchList: Match[]) => {
    const ids = [
      ...new Set([
        ...matchList.map((match) => match.team1Id),
        ...matchList.map((match) => match.team2Id)
      ].filter(Boolean))
    ];
    const names: Record<number, string> = {};
    const logos: Record<number, string> = {};

    await Promise.allSettled(
      ids.map(async (id) => {
        const res = await axios.get<{ success: boolean; data: { name: string; logo?: string } }>(
          `${TEAMS_BASE}/${id}`,
          { headers: authHeader() }
        );

        if (res.data.success && res.data.data?.name) {
          names[id] = res.data.data.name;
          if (res.data.data.logo) logos[id] = res.data.data.logo;
        }
      })
    );

    setTeamMaps((prev) => ({
      names: { ...prev.names, ...names },
      logos: { ...prev.logos, ...logos }
    }));
  }, []);

  const loadMatches = useCallback(async (tournamentId: number) => {
    setLoadingMatches(true);
    setError("");

    try {
      const res = await axios.get<{ success: boolean; data: Match[]; message?: string }>(
        `${MATCHES_BASE}/tournament/${tournamentId}`,
        { headers: authHeader() }
      );

      if (!res.data.success) {
        setError(res.data.message || "Failed to load matches");
        return [];
      }

      const list = res.data.data ?? [];
      setMatches(list);
      void resolveTeamMaps(list);
      return list;
    } catch (e) {
      setError(apiErrorMessage(e));
      return [];
    } finally {
      setLoadingMatches(false);
    }
  }, [resolveTeamMaps]);

  const handleSelectTournament = async (id: number) => {
    if (selectedTournamentId === id) {
      setSelectedTournamentId(null);
      setMatches([]);
      setTeamMaps(emptyTeamMaps());
      return;
    }

    setMatches([]);
    setTeamMaps(emptyTeamMaps());
    const list = await loadMatches(id);
    const tournament = tournaments.find((item) => Number(item.id) === Number(id));

    if (list.length === 0 && (tournament?.teamCount ?? 0) > 1) {
      setPendingTournamentId(id);
      setGenerateContext("select");
      setShowGenerateConfirm(true);
      return;
    }

    setSelectedTournamentId(id);
  };

  const handleGenerateBracket = () => {
    if (!selectedTournamentId) return;
    setPendingTournamentId(null);
    setGenerateContext("manual");
    setShowGenerateConfirm(true);
  };

  const closeGenerateModal = () => {
    setShowGenerateConfirm(false);
    setPendingTournamentId(null);
  };

  const handleSelectWithoutGenerating = () => {
    if (pendingTournamentId) {
      setSelectedTournamentId(pendingTournamentId);
      closeGenerateModal();
    }
  };

  const confirmGenerateBracket = async () => {
    const id = pendingTournamentId ?? selectedTournamentId;
    if (!id) return;

    setShowGenerateConfirm(false);
    setPendingTournamentId(null);
    setError("");
    setSuccess("");
    setLoadingMatches(true);

    try {
      const detailsRes = await axios.get(`${import.meta.env.VITE_API_URL}/tournaments/${id}`, { headers: authHeader() });
      const details = detailsRes.data?.data ?? detailsRes.data;
      const tournamentObj = details?.tournament ?? details;
      const registrations = details?.registrations ?? [];
      const existingMatches = details?.matches ?? [];

      if (!tournamentObj) {
        setError("Failed to fetch tournament details");
        return;
      }

      if (existingMatches.length > 0) {
        setError("Tournament already has matches");
        return;
      }

      const fmtVal = (tournamentObj.format ?? "").toString().toUpperCase();
      const statusVal = (tournamentObj.status ?? "").toString().toUpperCase();
      const isSingleElim =
        fmtVal.includes("SINGLE") ||
        fmtVal.includes("SINGLE_ELIM") ||
        fmtVal === TournamentFormat.SINGLE_ELIMINATION;

      if (!isSingleElim) {
        setError(`Bracket generation supported only for single-elimination tournaments (got format: ${fmtVal})`);
        return;
      }

      const isRegistrationClosed =
        statusVal.includes("REGISTRATION_CLOSED") ||
        statusVal.includes("CLOSED") ||
        statusVal === TournamentStatus.REGISTRATION_CLOSED;

      if (!isRegistrationClosed) {
        setError(`Tournament registration must be closed to generate bracket (status: ${statusVal})`);
        return;
      }

      const confirmed = registrations.filter((registration: any) => String(registration.status ?? "").toLowerCase() === "confirmed");
      if (confirmed.length < 2) {
        setError("Not enough confirmed registrations to generate a bracket");
        return;
      }

      if (confirmed.length % 2 !== 0) {
        setError("Number of confirmed teams must be even to generate a single-elimination bracket");
        return;
      }

      const res = await tournametsApi.generateBracket(id);
      if (res.success) {
        setSuccess("Bracket generated!");
        setSelectedTournamentId(id);
        await loadMatches(id);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.message || "Failed to generate bracket");
      }
    } catch (e) {
      setError(requestErrorMessage(e));
    } finally {
      setLoadingMatches(false);
    }
  };

  const handleSaveScore = async (matchId: number, score: string, winnerId: number) => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await axios.patch<{ success: boolean; message?: string }>(
        `${MATCHES_BASE}/${matchId}/result`,
        { score, winnerId },
        { headers: authHeader() }
      );

      if (res.data.success) {
        setSuccess("Score saved successfully!");
        setSelectedMatch(null);
        if (selectedTournamentId) void loadMatches(selectedTournamentId);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.data.message || "Failed to save score");
      }
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const handleAdvanceBracket = async () => {
    if (!selectedTournamentId || matches.length === 0) return;

    setAdvancing(true);
    setError("");
    setSuccess("");

    try {
      const currentMaxRound = Math.max(...matches.map((match) => match.round));
      const currentRoundMatches = matches
        .filter((match) => match.round === currentMaxRound)
        .sort((a, b) => a.id - b.id);
      const nextRound = currentMaxRound + 1;
      const nextRoundAlreadyExists = matches.some((match) => match.round === nextRound);

      if (nextRoundAlreadyExists) {
        setError("Next round already exists.");
        return;
      }

      if (currentRoundMatches.length <= 1) {
        setError("This tournament already has a final winner.");
        return;
      }

      if (!currentRoundMatches.every((match) => match.status?.toLowerCase() === "completed" && match.winnerId > 0)) {
        setError("Complete every match in the latest round before advancing.");
        return;
      }

      const winners = currentRoundMatches.map((match) => match.winnerId);

      if (winners.length % 2 !== 0) {
        setError("Cannot advance an odd number of winners.");
        return;
      }

      for (let i = 0; i < winners.length; i += 2) {
        const res = await axios.post<{ success: boolean; message?: string }>(
          `${MATCHES_BASE}/tournament/${selectedTournamentId}`,
          {
            team1Id: winners[i],
            team2Id: winners[i + 1],
            round: nextRound
          },
          { headers: authHeader() }
        );

        if (!res.data.success) {
          setError(res.data.message || "Failed to create next-round match");
          return;
        }
      }

      setSuccess("Winners advanced to the next round.");
      setSelectedMatch(null);
      await loadMatches(selectedTournamentId);
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      setError(apiErrorMessage(e, "Failed to advance winners"));
    } finally {
      setAdvancing(false);
    }
  };

  const selectedTournament = selectedTournamentId
    ? tournaments.find((tournament) => Number(tournament.id) === Number(selectedTournamentId)) ?? null
    : null;
  const generateTournamentId = pendingTournamentId ?? selectedTournamentId;
  const generateTournament = generateTournamentId
    ? tournaments.find((tournament) => Number(tournament.id) === Number(generateTournamentId)) ?? null
    : null;
  const rounds = groupMatchesByRound(matches);
  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const bracketTeamNames = buildBracketTeamNames(matches, teamMaps.names);
  const latestRound = roundNumbers.length > 0 ? Math.max(...roundNumbers) : 0;
  const canEditMatch = (match: Match) => match.round === latestRound;

  return (
    <div className="space-y-8 relative">
      <div className="flex justify-between items-start gap-3">
        <PageHeader eyebrow="Admin" title="Matches & Schedules" />
        <div className="flex gap-2">
          <button
            onClick={handleAdvanceBracket}
            disabled={!selectedTournamentId || loadingMatches || advancing || matches.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
          >
            {advancing ? "Advancing..." : "Advance"}
          </button>
          <button
            onClick={handleGenerateBracket}
            disabled={!selectedTournamentId || loadingMatches}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
          >
            Generate Bracket
          </button>
        </div>
      </div>

      {error && <ErrorBox message={error} />}
      {success && <SuccessBox message={success} />}

      <TournamentPicker
        tournaments={tournaments}
        games={games}
        selectedTournamentId={selectedTournamentId}
        selectedGameId={selectedGameId}
        loading={loadingTournaments}
        onSelectTournament={handleSelectTournament}
        onSelectGame={setSelectedGameId}
      />

      <BracketPanel
        selectedTournamentId={selectedTournamentId}
        selectedTournament={selectedTournament}
        loading={loadingMatches}
        matches={matches}
        rounds={rounds}
        roundNumbers={roundNumbers}
        bracketTeamNames={bracketTeamNames}
        teamMaps={teamMaps}
        canEditMatch={canEditMatch}
        onSelectMatch={setSelectedMatch}
      />

      <MatchList
        matches={matches}
        teamMaps={teamMaps}
        canEditMatch={canEditMatch}
        onSelectMatch={setSelectedMatch}
      />

      {selectedMatch && (
        <ScoreModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
          onSave={handleSaveScore}
          saving={saving}
          teamMaps={teamMaps}
        />
      )}

      {showGenerateConfirm && (
        <GenerateBracketModal
          tournamentName={generateTournament?.name}
          context={generateContext}
          onCancel={closeGenerateModal}
          onSelectWithoutGenerating={handleSelectWithoutGenerating}
          onGenerate={confirmGenerateBracket}
        />
      )}
    </div>
  );
}

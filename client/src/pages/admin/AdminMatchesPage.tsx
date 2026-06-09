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
import { GenerateBracketModal, ScoreModal, ScheduleModal } from "../../components/admin/matches/MatchModals";
import { TournamentPicker } from "../../components/admin/matches/TournamentPicker";
import type { TeamMaps } from "../../components/admin/matches/MatchTeamIdentity";
import { matchApi } from "../../api_services/matches/MatchesAPIServices";

const MATCHES_BASE = import.meta.env.VITE_API_URL + "/matches";
const TEAMS_BASE = import.meta.env.VITE_API_URL + "/teams";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const emptyTeamMaps = (): TeamMaps => ({ names: {}, tags: {}, logos: {} });

function apiErrorMessage(error: Error, fallback = "Connection error"): string {
  if (!axios.isAxiosError(error)) return fallback;
  return (error.response?.data as { message?: string })?.message ?? "Server error";
}

function requestErrorMessage(error: Error): string {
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

export default function AdminMatchesPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [games, setGames] = useState<{ id: number | string; name: string }[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState<number>();
  const [selectedGameId, setSelectedGameId] = useState<number>();
  const [matches, setMatches] = useState<Match[]>([]);
  const [roundFilter, setRoundFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");
  const [teamMaps, setTeamMaps] = useState<TeamMaps>(emptyTeamMaps());
  const [loadingTournaments, setLoadingTournaments] = useState(true);
  const [loadingMatches, setLoadingMatches] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<Match>();
  const [scheduledMatch, setScheduledMatch] = useState<Match>();
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [saving, setSaving] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showGenerateConfirm, setShowGenerateConfirm] = useState(false);
  const [pendingTournamentId, setPendingTournamentId] = useState<number>();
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
    const tags: Record<number, string> = {};
    const logos: Record<number, string> = {};

    await Promise.allSettled(
      ids.map(async (id) => {
        const res = await axios.get<{ success: boolean; data: { name: string; tag?: string; logo?: string } }>(
          `${TEAMS_BASE}/${id}`,
          { headers: authHeader() }
        );

        if (res.data.success && res.data.data?.name) {
          names[id] = res.data.data.name;
          if (res.data.data.tag) tags[id] = res.data.data.tag;
          if (res.data.data.logo) logos[id] = res.data.data.logo;
        }
      })
    );

    setTeamMaps((prev) => ({
      names: { ...prev.names, ...names },
      tags: { ...prev.tags, ...tags },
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
      setError(apiErrorMessage(e instanceof Error ? e : new Error(String(e))));
      return [];
    } finally {
      setLoadingMatches(false);
    }
  }, [resolveTeamMaps]);

  const handleSelectTournament = async (id: number) => {
    if (selectedTournamentId === id) {
      setSelectedTournamentId(undefined);
      setMatches([]);
      setRoundFilter("");
      setStatusFilter("");
      setTeamFilter("");
      setTeamMaps(emptyTeamMaps());
      return;
    }

    setMatches([]);
    setRoundFilter("");
    setStatusFilter("");
    setTeamFilter("");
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
    setPendingTournamentId(undefined);
    setGenerateContext("manual");
    setShowGenerateConfirm(true);
  };

  const closeGenerateModal = () => {
    setShowGenerateConfirm(false);
    setPendingTournamentId(undefined);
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
    setPendingTournamentId(undefined);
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

      const confirmed = registrations.filter((registration: { status?: string }) => String(registration.status ?? "").toLowerCase() === "confirmed");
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
      setError(requestErrorMessage(e instanceof Error ? e : new Error(String(e))));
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
        setSelectedMatch(undefined);
        if (selectedTournamentId) void loadMatches(selectedTournamentId);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.data.message || "Failed to save score");
      }
    } catch (e) {
      setError(apiErrorMessage(e instanceof Error ? e : new Error(String(e))));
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
      setSelectedMatch(undefined);
      await loadMatches(selectedTournamentId);
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      setError(apiErrorMessage(e instanceof Error ? e : new Error(String(e)), "Failed to advance winners"));
    } finally {
      setAdvancing(false);
    }
  };

  const handleSaveSchedule = async (matchId: number, scheduledAt: string) => {
    setSavingSchedule(true);
    setError("");
    setSuccess("");
    try {
      const res = await matchApi.updateMatchSchedule(matchId, scheduledAt);
      if (res.success) {
        setSuccess("Match schedule updated!");
        setScheduledMatch(undefined);
        if (selectedTournamentId) void loadMatches(selectedTournamentId);
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(res.message || "Failed to update schedule");
      }
    } catch {
      setError("Failed to update schedule");
    } finally {
      setSavingSchedule(false);
    }
  };

  const selectedTournament = selectedTournamentId
    ? tournaments.find((tournament) => Number(tournament.id) === Number(selectedTournamentId)) ?? undefined
    : undefined;
  const generateTournamentId = pendingTournamentId ?? selectedTournamentId;
  const generateTournament = generateTournamentId
    ? tournaments.find((tournament) => Number(tournament.id) === Number(generateTournamentId)) ?? undefined
    : undefined;
  const roundOptions = Array.from(new Set(matches.map((match) => match.round))).sort((a, b) => a - b);
  const statusOptions = Array.from(new Set(matches.map((match) => match.status).filter(Boolean))).sort();
  const teamOptions = Array.from(new Set(matches.flatMap((match) => [match.team1Id, match.team2Id]).filter(Boolean)))
    .sort((a, b) => {
      const aName = teamMaps.names[a] ?? `Team #${a}`;
      const bName = teamMaps.names[b] ?? `Team #${b}`;
      return aName.localeCompare(bName);
    });
  const filteredMatches = matches.filter((match) => {
    if (roundFilter && String(match.round) !== roundFilter) return false;
    if (statusFilter && String(match.status).toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (teamFilter && String(match.team1Id) !== teamFilter && String(match.team2Id) !== teamFilter) return false;
    return true;
  });
  const hasMatchFilters = Boolean(roundFilter || statusFilter || teamFilter);
  const rounds = groupMatchesByRound(filteredMatches);
  const roundNumbers = Object.keys(rounds).map(Number).sort((a, b) => a - b);
  const latestRound = matches.length > 0 ? Math.max(...matches.map((match) => match.round)) : 0;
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

      {selectedTournamentId && matches.length > 0 && (
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs text-white/40 mb-1">Filter matches</p>
              <p className="text-sm text-white/25">
                Showing {filteredMatches.length} of {matches.length} matches.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[620px]">
              <label className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Round</span>
                <select
                  value={roundFilter}
                  onChange={(event) => setRoundFilter(event.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white/80 rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option className="bg-[#080808]" value="">All rounds</option>
                  {roundOptions.map((round) => (
                    <option className="bg-[#080808]" key={round} value={round}>Round {round}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white/80 rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option className="bg-[#080808]" value="">All statuses</option>
                  {statusOptions.map((status) => (
                    <option className="bg-[#080808]" key={status} value={status}>{status}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">Team</span>
                <select
                  value={teamFilter}
                  onChange={(event) => setTeamFilter(event.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white/80 rounded-lg px-3 py-2 text-sm outline-none"
                >
                  <option className="bg-[#080808]" value="">All teams</option>
                  {teamOptions.map((teamId) => (
                    <option className="bg-[#080808]" key={teamId} value={teamId}>
                      {teamMaps.names[teamId] ?? `Team #${teamId}`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {hasMatchFilters && (
              <button
                type="button"
                onClick={() => {
                  setRoundFilter("");
                  setStatusFilter("");
                  setTeamFilter("");
                }}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/50 transition hover:border-white/25 hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      <BracketPanel
        selectedTournamentId={selectedTournamentId}
        selectedTournament={selectedTournament}
        loading={loadingMatches}
        matches={filteredMatches}
        rounds={rounds}
        roundNumbers={roundNumbers}
        teamMaps={teamMaps}
        canEditMatch={canEditMatch}
        onSelectMatch={setSelectedMatch}
        onScheduleMatch={setScheduledMatch}
        emptyMessage={hasMatchFilters ? "No matches match the current filters." : undefined}
      />

      <MatchList
        matches={filteredMatches}
        teamMaps={teamMaps}
        canEditMatch={canEditMatch}
        onSelectMatch={setSelectedMatch}
        onScheduleMatch={setScheduledMatch}
      />

      {selectedMatch && (
        <ScoreModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(undefined)}
          onSave={handleSaveScore}
          saving={saving}
          teamMaps={teamMaps}
        />
      )}

      {scheduledMatch && (
        <ScheduleModal
          match={scheduledMatch}
          onClose={() => setScheduledMatch(undefined)}
          onSave={handleSaveSchedule}
          saving={savingSchedule}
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

CREATE TABLE games (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name         VARCHAR(100) NOT NULL,
    logo         TEXT,
    genre        ENUM('ACTION', 'FPS', 'RPG', 'SPORTS') NOT NULL,
    maxTeamSize  INT UNSIGNED NOT NULL DEFAULT 5,
    createdAt    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_games_name (name)
);

CREATE TABLE users (
    id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    username     VARCHAR(30)  NOT NULL,
    fullName     VARCHAR(50)  NOT NULL,
    email        VARCHAR(255) NOT NULL,
    role         ENUM('user','admin') NOT NULL DEFAULT 'user',
    passwordHash VARCHAR(255) NOT NULL,
    profilePhoto TEXT NOT NULL,
    isActive     BOOLEAN      NOT NULL DEFAULT TRUE,
    createdAt    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_username (username),
    UNIQUE KEY uq_users_email    (email),
    CONSTRAINT chk_username CHECK (
        LENGTH(username) BETWEEN 3 AND 30 AND
        username REGEXP '^[A-Za-z0-9._-]+$'
    )
);

CREATE TABLE teams (
    id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name        VARCHAR(80)  NOT NULL,
    tag         VARCHAR(6)   NOT NULL,
    logo        TEXT,
    description TEXT,
    gameId      INT UNSIGNED,
    createdAt   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_teams_tag (tag),
    CONSTRAINT chk_team_name CHECK (LENGTH(name) BETWEEN 2 AND 80),
    CONSTRAINT chk_team_tag  CHECK (tag REGEXP '^[A-Z0-9]{2,6}$'),
    CONSTRAINT fk_teams_game FOREIGN KEY (gameId)
        REFERENCES games(id) ON DELETE SET NULL
);

CREATE TABLE teamMembers (
    teamId    INT UNSIGNED                 NOT NULL,
    userId    INT UNSIGNED                 NOT NULL,
    role      ENUM('captain','member')      NOT NULL DEFAULT 'member',
    joinedAt  DATETIME                      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (teamId, userId),
    CONSTRAINT fk_tm_team FOREIGN KEY (teamId) REFERENCES teams(id) ON DELETE CASCADE,
    CONSTRAINT fk_tm_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE teamInvitations (
    id          INT UNSIGNED                          NOT NULL AUTO_INCREMENT,
    teamId      INT UNSIGNED                          NOT NULL,
    inviterId   INT UNSIGNED                          NOT NULL,
    inviteeId   INT UNSIGNED                          NOT NULL,
    status      ENUM('pending','accepted','declined') NOT NULL DEFAULT 'pending',
    createdAt   DATETIME                              NOT NULL DEFAULT CURRENT_TIMESTAMP,
    respondedAt DATETIME,
    PRIMARY KEY (id),
    CONSTRAINT fk_inv_team    FOREIGN KEY (teamId)    REFERENCES teams(id) ON DELETE CASCADE,
    CONSTRAINT fk_inv_inviter FOREIGN KEY (inviterId) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_inv_invitee FOREIGN KEY (inviteeId) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tournaments (
    id                   INT UNSIGNED                                                        NOT NULL AUTO_INCREMENT,
    name                 VARCHAR(120)                                                        NOT NULL,
    gameId               INT UNSIGNED                                                        NOT NULL,
    format               ENUM('single_elimination','double_elimination','round_robin')       NOT NULL,
    maxTeams             SMALLINT UNSIGNED                                                   NOT NULL,
    minTeamSize          INT UNSIGNED                                                        NOT NULL DEFAULT 1,
    prizePool            DECIMAL(12,2),
    registrationDeadline DATETIME                                                            NOT NULL,
    startDate            DATETIME                                                            NOT NULL,
    status               ENUM('upcoming','registration_open','registration_closed',
                              'ongoing','completed','cancelled')                             NOT NULL DEFAULT 'upcoming',
    createdAt            DATETIME                                                            NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_tourn_name     CHECK (LENGTH(name) BETWEEN 3 AND 120),
    CONSTRAINT chk_tourn_teams    CHECK (maxTeams BETWEEN 4 AND 256),
    CONSTRAINT chk_tourn_deadline CHECK (registrationDeadline < startDate),
    CONSTRAINT fk_tourn_game FOREIGN KEY (gameId) REFERENCES games(id) ON DELETE RESTRICT
);

CREATE TABLE tournamentRegistrations (
    tournamentId INT UNSIGNED                               NOT NULL,
    teamId       INT UNSIGNED                               NOT NULL,
    registeredAt DATETIME                                   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status       ENUM('pending','confirmed','disqualified') NOT NULL DEFAULT 'pending',
    seed         INT,
    PRIMARY KEY (tournamentId, teamId),
    CONSTRAINT fk_tr_tournament FOREIGN KEY (tournamentId) REFERENCES tournaments(id) ON DELETE CASCADE,
    CONSTRAINT fk_tr_team       FOREIGN KEY (teamId)       REFERENCES teams(id)       ON DELETE CASCADE
);

CREATE TABLE matches (
    id           INT UNSIGNED                         NOT NULL AUTO_INCREMENT,
    tournamentId INT UNSIGNED                         NOT NULL,
    team1Id      INT UNSIGNED                         NOT NULL,
    team2Id      INT UNSIGNED                         NOT NULL,
    winnerId     INT UNSIGNED,
    score        VARCHAR(20),
    round        SMALLINT UNSIGNED                    NOT NULL,
    status       ENUM('scheduled','ongoing','completed') NOT NULL DEFAULT 'scheduled',
    scheduledAt  DATETIME,
    playedAt     DATETIME,
    createdAt    DATETIME                             NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_match_teams     CHECK (team1Id <> team2Id),
    CONSTRAINT fk_match_tournament FOREIGN KEY (tournamentId) REFERENCES tournaments(id) ON DELETE CASCADE,
    CONSTRAINT fk_match_team1      FOREIGN KEY (team1Id)      REFERENCES teams(id)       ON DELETE RESTRICT,
    CONSTRAINT fk_match_team2      FOREIGN KEY (team2Id)      REFERENCES teams(id)       ON DELETE RESTRICT,
    CONSTRAINT fk_match_winner     FOREIGN KEY (winnerId)     REFERENCES teams(id)       ON DELETE SET NULL
);

CREATE TABLE matchPlayers (
    matchId          INT UNSIGNED NOT NULL,
    userId           INT UNSIGNED NOT NULL,
    teamId           INT UNSIGNED NOT NULL,
    performanceNotes TEXT,
    PRIMARY KEY (matchId, userId),
    CONSTRAINT fk_mp_match FOREIGN KEY (matchId) REFERENCES matches(id) ON DELETE CASCADE,
    CONSTRAINT fk_mp_user  FOREIGN KEY (userId)  REFERENCES users(id)   ON DELETE CASCADE,
    CONSTRAINT fk_mp_team  FOREIGN KEY (teamId)  REFERENCES teams(id)   ON DELETE CASCADE
);

CREATE TABLE userWatchlist (
    userId       INT UNSIGNED NOT NULL,
    tournamentId INT UNSIGNED NOT NULL,
    addedAt      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (userId, tournamentId),
    CONSTRAINT fk_wl_user       FOREIGN KEY (userId)       REFERENCES users(id)       ON DELETE CASCADE,
    CONSTRAINT fk_wl_tournament FOREIGN KEY (tournamentId) REFERENCES tournaments(id) ON DELETE CASCADE
);

CREATE TABLE auditLogs (
    id        BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    userId    INT UNSIGNED,
    action    VARCHAR(100)    NOT NULL,
    entity    VARCHAR(50),
    entityId  INT UNSIGNED,
    details   JSON,
    ipAddress VARCHAR(45),
    createdAt DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_audit_user    (userId),
    KEY idx_audit_created (createdAt),
    CONSTRAINT fk_audit_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
);

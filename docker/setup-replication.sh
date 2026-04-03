#!/bin/sh
# Run INSIDE the master container:
#   docker cp docker/setup-replication.sh project_master:/setup.sh
#   docker exec project_master sh /setup.sh
#
# STRATEGY:
#   1. Create schema on Master
#   2. Lock Master, read binlog position, dump schema
#   3. Import schema dump DIRECTLY into each Slave (bypassing replication)
#   4. Configure Slaves to start replication FROM current position
#   => Slaves have the schema already, replication only handles new data

ROOT_PASS="root1234"
REPL_USER="replicator"
REPL_PASS="repl1234"

DB_NAME="odp2_db"

M="mysql  -h127.0.0.1    -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"
S1="mysql -hmysql-slave1 -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"
S2="mysql -hmysql-slave2 -P3306 -uroot -p${ROOT_PASS} --protocol=TCP --connect-timeout=5"

SCHEMA_FILE="/tmp/project_schema.sql"

echo ""
echo "========================================================"
echo "  Project -- MySQL Replication Setup"
echo "========================================================"

# ── 1. Wait for all nodes ─────────────────────────────────────
wait_mysql() {
  HOST=$1; NAME=$2
  printf "  Waiting for %s" "$NAME"
  i=0
  while [ $i -lt 30 ]; do
    mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
      --connect-timeout=3 -e "SELECT 1" > /dev/null 2>&1 \
      && echo " OK" && return 0
    printf "."; sleep 3; i=$((i+1))
  done
  echo " TIMEOUT"; exit 1
}

echo ""
echo "[ 1/5 ] Checking node availability..."
wait_mysql "127.0.0.1"    "Master"
wait_mysql "mysql-slave1" "Slave1"
wait_mysql "mysql-slave2" "Slave2"
sleep 2

# ── 2. Create schema on Master ────────────────────────────────
echo ""
echo "[ 2/5 ] Creating schema on Master..."

$M -e "DROP DATABASE IF EXISTS ${DB_NAME};"
$M -e "CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

$M ${DB_NAME} << 'SQL'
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
SQL

MASTER_TABLES=$($M -s --skip-column-names \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Master tables: ${MASTER_TABLES}"
if [ "${MASTER_TABLES:-0}" -lt "2" ]; then
  echo "  ERROR: Schema creation failed on Master"
  exit 1
fi

# ── 3. Lock Master, get binlog position, dump schema ─────────
echo ""
echo "[ 3/5 ] Locking Master, reading binlog position, dumping schema..."

$M -e "FLUSH TABLES WITH READ LOCK;" > /dev/null 2>&1

STATUS=$($M --skip-column-names -e "SHOW MASTER STATUS;" 2>/dev/null)
BINLOG_FILE=$(echo "$STATUS" | awk '{print $1}')
BINLOG_POS=$(echo  "$STATUS" | awk '{print $2}')

if [ -z "$BINLOG_FILE" ] || [ -z "$BINLOG_POS" ]; then
  echo "  ERROR: Could not read SHOW MASTER STATUS"
  exit 1
fi
echo "  File     : $BINLOG_FILE"
echo "  Position : $BINLOG_POS"

mysqldump -h127.0.0.1 -P3306 -uroot -p"${ROOT_PASS}" --protocol=TCP \
  --no-data --skip-lock-tables --no-tablespaces \
  ${DB_NAME} > "$SCHEMA_FILE" 2>/dev/null

$M -e "UNLOCK TABLES;" > /dev/null 2>&1

DUMP_LINES=$(wc -l < "$SCHEMA_FILE")
echo "  Schema dump: ${DUMP_LINES} lines"

# ── 4. Import schema into Slaves, then configure replication ──
echo ""
echo "[ 4/5 ] Importing schema into Slave1..."
$S1 -e "DROP DATABASE IF EXISTS ${DB_NAME}; CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
$S1 ${DB_NAME} < "$SCHEMA_FILE"

S1_TABLES=$(mysql -hmysql-slave1 -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
  -s --skip-column-names --connect-timeout=5 \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Slave1 tables after import: ${S1_TABLES:-0}"

printf "STOP REPLICA;\nRESET REPLICA ALL;\nCHANGE REPLICATION SOURCE TO SOURCE_HOST='mysql-master', SOURCE_PORT=3306, SOURCE_USER='%s', SOURCE_PASSWORD='%s', SOURCE_LOG_FILE='%s', SOURCE_LOG_POS=%s, GET_SOURCE_PUBLIC_KEY=1;\nSTART REPLICA;\n" \
  "$REPL_USER" "$REPL_PASS" "$BINLOG_FILE" "$BINLOG_POS" | $S1
echo "  Slave1 replication started"

echo "  Importing schema into Slave2..."
$S2 -e "DROP DATABASE IF EXISTS ${DB_NAME}; CREATE DATABASE ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
$S2 ${DB_NAME} < "$SCHEMA_FILE"

S2_TABLES=$(mysql -hmysql-slave2 -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
  -s --skip-column-names --connect-timeout=5 \
  -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" 2>/dev/null)
echo "  Slave2 tables after import: ${S2_TABLES:-0}"

printf "STOP REPLICA;\nRESET REPLICA ALL;\nCHANGE REPLICATION SOURCE TO SOURCE_HOST='mysql-master', SOURCE_PORT=3306, SOURCE_USER='%s', SOURCE_PASSWORD='%s', SOURCE_LOG_FILE='%s', SOURCE_LOG_POS=%s, GET_SOURCE_PUBLIC_KEY=1;\nSTART REPLICA;\n" \
  "$REPL_USER" "$REPL_PASS" "$BINLOG_FILE" "$BINLOG_POS" | $S2
echo "  Slave2 replication started"

sleep 3

# ── 5. Verify ─────────────────────────────────────────────────
echo ""
echo "[ 5/5 ] Verifying replication..."
echo ""

check_slave() {
  HOST=$1; NAME=$2
  STATUS=$(mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" \
    --protocol=TCP --connect-timeout=5 \
    -e "SHOW REPLICA STATUS\G" 2>/dev/null)

  IO=$(echo  "$STATUS" | grep "Replica_IO_Running:"  | awk '{print $2}')
  SQL=$(echo "$STATUS" | grep "Replica_SQL_Running:" | awk '{print $2}')
  ERR=$(echo "$STATUS" | grep "Last_Error:" | sed 's/.*Last_Error: //')
  BEHIND=$(echo "$STATUS" | grep "Seconds_Behind_Source:" | awk '{print $2}')

  TABLES=$(mysql -h"$HOST" -P3306 -uroot -p"$ROOT_PASS" --protocol=TCP \
    --connect-timeout=5 -s --skip-column-names \
    -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='${DB_NAME}';" \
    2>/dev/null)

  echo "  $NAME:"
  echo "    IO_Running     : ${IO:-N/A}"
  echo "    SQL_Running    : ${SQL:-N/A}"
  echo "    Seconds_Behind : ${BEHIND:-N/A}"
  echo "    Tables         : ${TABLES:-0}"

  if [ "$IO" = "Yes" ] && [ "$SQL" = "Yes" ]; then
    echo "    >>> REPLICATION ACTIVE <<<" 
  else
    echo "    >>> CHECK FAILED <<<"
    [ -n "$ERR" ] && [ "$ERR" != "" ] && echo "    Last_Error: $ERR"
  fi
  echo ""
}

check_slave "mysql-slave1" "Slave1"
check_slave "mysql-slave2" "Slave2"

rm -f "$SCHEMA_FILE"

echo "========================================================"
echo "  Done! Start the server: cd server && npm run dev"
echo "========================================================"

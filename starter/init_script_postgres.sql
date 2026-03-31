DROP TABLE IF EXISTS Competes CASCADE;
DROP TABLE IF EXISTS Member CASCADE;
DROP TABLE IF EXISTS EventInfo CASCADE;
DROP TABLE IF EXISTS EventTypes CASCADE;
DROP TABLE IF EXISTS Challenge CASCADE;
DROP TABLE IF EXISTS Participates CASCADE;
DROP TABLE IF EXISTS RunCountsTowards CASCADE;
DROP TABLE IF EXISTS RunLocatedOn CASCADE;
DROP TABLE IF EXISTS Route CASCADE;
DROP TABLE IF EXISTS AchievementUnlocks CASCADE;
DROP TABLE IF EXISTS RunLog CASCADE;
DROP TABLE IF EXISTS RunPace CASCADE;
DROP TABLE IF EXISTS Friendship CASCADE;
DROP TABLE IF EXISTS PersonalBestSetBy CASCADE;
DROP TABLE IF EXISTS Runner CASCADE;
DROP TABLE IF EXISTS ChallengeRoute CASCADE;
DROP TABLE IF EXISTS RunGroup CASCADE;


CREATE TABLE RunGroup (
    group_id INTEGER PRIMARY KEY,
    name VARCHAR(20) UNIQUE,
    group_distance INTEGER
);

CREATE TABLE Runner (
    user_id INTEGER PRIMARY KEY,
    total_distance INTEGER,
    email VARCHAR(30) UNIQUE,
    total_runs INTEGER,
    name VARCHAR(20) UNIQUE
);

CREATE TABLE Member (
    user_id INTEGER,
    group_id INTEGER,
    PRIMARY KEY (user_id, group_id),
    FOREIGN KEY (user_id) REFERENCES Runner(user_id),
    FOREIGN KEY (group_id) REFERENCES RunGroup(group_id)
);

CREATE TABLE EventTypes (
    type VARCHAR(20),
    location VARCHAR(30),
    PRIMARY KEY (type)
);

CREATE TABLE EventInfo (
    event_id INTEGER PRIMARY KEY,
    name VARCHAR(20),
    run_date DATE,
    type VARCHAR(20),
    FOREIGN KEY (type) REFERENCES EventTypes(type)
);

CREATE TABLE Competes (
    user_id INTEGER,
    event_id INTEGER,
    PRIMARY KEY (user_id, event_id),
    FOREIGN KEY (user_id) REFERENCES Runner(user_id),
    FOREIGN KEY (event_id) REFERENCES EventInfo(event_id)
);

CREATE TABLE Challenge (
    challenge_id INTEGER PRIMARY KEY,
    name VARCHAR(20) UNIQUE,
    goal INTEGER,
    start_date DATE,
    end_date DATE,
    distance INTEGER
);

CREATE TABLE Participates (
    user_id INTEGER,
    challenge_id INTEGER,
    PRIMARY KEY (user_id, challenge_id),
    FOREIGN KEY (user_id) REFERENCES Runner(user_id),
    FOREIGN KEY (challenge_id) REFERENCES Challenge(challenge_id) ON DELETE CASCADE
);

CREATE TABLE RunCountsTowards (
    run_id INTEGER PRIMARY KEY,
    run_date DATE,
    distance INTEGER,
    time NUMERIC,
    pace NUMERIC,
    challenge_id INTEGER,
    FOREIGN KEY (challenge_id) REFERENCES Challenge(challenge_id) ON DELETE CASCADE
);

CREATE TABLE Route (
    route_id INTEGER PRIMARY KEY,
    name VARCHAR(20) UNIQUE,
    length INTEGER,
    location VARCHAR(20)
);

CREATE TABLE RunLocatedOn (
    run_id INTEGER PRIMARY KEY,
    run_date DATE,
    distance INTEGER,
    time NUMERIC,
    pace NUMERIC,
    route_id INTEGER,
    FOREIGN KEY (route_id) REFERENCES Route(route_id) ON DELETE SET NULL
);

CREATE TABLE AchievementUnlocks (
    achievement_id INTEGER PRIMARY KEY,
    user_id INTEGER,
    description VARCHAR(255) UNIQUE,
    unlocked_date DATE,
    FOREIGN KEY (user_id) REFERENCES Runner(user_id) ON DELETE CASCADE
);

CREATE TABLE RunPace (
    distance INTEGER,
    time NUMERIC,
    pace NUMERIC,
    PRIMARY KEY (distance, time)
);

CREATE TABLE RunLog (
    run_id INTEGER PRIMARY KEY,
    run_date DATE,
    distance INTEGER,
    time NUMERIC,
    user_id INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Runner(user_id) ON DELETE CASCADE,
    FOREIGN KEY (distance, time) REFERENCES RunPace(distance, time)
);

CREATE TABLE Friendship (
    runner1_id INTEGER NOT NULL,
    runner2_id INTEGER NOT NULL,
    PRIMARY KEY (runner1_id, runner2_id),
    FOREIGN KEY (runner1_id) REFERENCES Runner(user_id) ON DELETE CASCADE,
    FOREIGN KEY (runner2_id) REFERENCES Runner(user_id) ON DELETE CASCADE
);

CREATE TABLE PersonalBestSetBy (
    distance NUMERIC,
    time NUMERIC,
    run_date DATE,
    user_id INTEGER,
    PRIMARY KEY (distance, user_id),
    FOREIGN KEY (user_id) REFERENCES Runner(user_id) ON DELETE CASCADE
);

CREATE TABLE ChallengeRoute (
    route_id INTEGER PRIMARY KEY,
    record NUMERIC,
    record_holder VARCHAR(30),
    FOREIGN KEY (route_id) REFERENCES Route(route_id) ON DELETE CASCADE
);


INSERT INTO RunGroup VALUES (1, 'Raging Runners', 100);
INSERT INTO RunGroup VALUES (2, 'Running Rascals', 500);
INSERT INTO RunGroup VALUES (3, 'High Pace Hooligans', 1000);
INSERT INTO RunGroup VALUES (4, 'Sexy Sprinters', 50);
INSERT INTO RunGroup VALUES (5, 'Cardio Crazies', 300);

INSERT INTO Runner VALUES (1, 0, 'user1@example.com', 0, 'Julian');
INSERT INTO Runner VALUES (2, 0, 'user2@example.com', 0, 'Bob');
INSERT INTO Runner VALUES (3, 0, 'user3@example.com', 0, 'Charlie');
INSERT INTO Runner VALUES (4, 0, 'user4@example.com', 0, 'David');
INSERT INTO Runner VALUES (5, 0, 'user5@example.com', 0, 'Eve');
INSERT INTO Runner VALUES (6, 0, 'user6@example.com', 0, 'Angus');

INSERT INTO Member VALUES (2, 1);
INSERT INTO Member VALUES (2, 2);
INSERT INTO Member VALUES (5, 2);
INSERT INTO Member VALUES (4, 3);
INSERT INTO Member VALUES (1, 4);

INSERT INTO EventTypes VALUES ('10k Road Race', 'City');
INSERT INTO EventTypes VALUES ('Trail Run', 'Trail');
INSERT INTO EventTypes VALUES ('Marathon', 'City');
INSERT INTO EventTypes VALUES ('Half Marathon', 'City');
INSERT INTO EventTypes VALUES ('Beach Run', 'Beach');

INSERT INTO EventInfo VALUES (1, 'Sun Run', '2024-09-01', '10k Road Race');
INSERT INTO EventInfo VALUES (2, 'Grouse Grind', '2024-10-20', 'Trail Run');
INSERT INTO EventInfo VALUES (3, 'BMO', '2024-07-01', 'Marathon');
INSERT INTO EventInfo VALUES (4, 'Great Trek', '2024-06-01', 'Half Marathon');
INSERT INTO EventInfo VALUES (5, 'Sandy Sprint', '2024-09-01', 'Beach Run');

INSERT INTO Competes VALUES (1, 2);
INSERT INTO Competes VALUES (3, 1);
INSERT INTO Competes VALUES (4, 5);
INSERT INTO Competes VALUES (2, 3);
INSERT INTO Competes VALUES (5, 4);
INSERT INTO Competes VALUES (1, 4);
INSERT INTO Competes VALUES (4, 4);
INSERT INTO Competes VALUES (5, 3);
INSERT INTO Competes VALUES (5, 2);
INSERT INTO Competes VALUES (6, 1);
INSERT INTO Competes VALUES (6, 2);

INSERT INTO Challenge VALUES (1, 'Run 100', 100, '2024-10-01', '2024-10-31', 100);
INSERT INTO Challenge VALUES (2, 'Marathon Madness', 42, '2024-11-01', '2024-11-30', 42);
INSERT INTO Challenge VALUES (3, 'Trail Trek', 50, '2024-09-15', '2024-10-15', 50);
INSERT INTO Challenge VALUES (4, 'Half Marathon Hero', 21, '2024-12-01', '2024-12-31', 21);
INSERT INTO Challenge VALUES (5, 'Impossible', 10, '2024-08-01', '2024-08-15', 1000);

INSERT INTO Participates VALUES (1, 1);
INSERT INTO Participates VALUES (1, 2);
INSERT INTO Participates VALUES (1, 3);
INSERT INTO Participates VALUES (1, 5);
INSERT INTO Participates VALUES (2, 4);
INSERT INTO Participates VALUES (3, 1);
INSERT INTO Participates VALUES (4, 5);
INSERT INTO Participates VALUES (5, 3);
INSERT INTO Participates VALUES (6, 1);
INSERT INTO Participates VALUES (6, 2);
INSERT INTO Participates VALUES (6, 3);
INSERT INTO Participates VALUES (6, 4);
INSERT INTO Participates VALUES (6, 5);

INSERT INTO Route VALUES (1, 'Sea Wall', 10, 'Vancouver');
INSERT INTO Route VALUES (2, 'Zombie run', 1, 'Vancouver');
INSERT INTO Route VALUES (3, 'Mountain Trail', 7, 'Surrey');
INSERT INTO Route VALUES (4, 'Seaside Route', 3, 'Kigali');
INSERT INTO Route VALUES (5, 'Forest Run', 12, 'Cape Town');
INSERT INTO Route VALUES (6, 'Guelph Jog', 20, 'Guelph');
INSERT INTO Route VALUES (7, 'Hobbits to Isengard', 100, 'Rohan');
INSERT INTO Route VALUES (8, 'Victoria Village', 42, 'Victoria');
INSERT INTO Route VALUES (9, 'Beach Bananza', 21, 'Vancouver');
INSERT INTO Route VALUES (10, 'Cowboys Peril', 60, 'Calgary');
INSERT INTO Route VALUES (11, 'Red Sea', 50, 'Calgary');
INSERT INTO Route VALUES (12, 'Ride of the Rohirrim', 110, 'Rohan');

INSERT INTO AchievementUnlocks VALUES (1, 4, '5km Run Completed', '2024-09-01');
INSERT INTO AchievementUnlocks VALUES (2, 3, '10km Run Completed', '2024-09-02');
INSERT INTO AchievementUnlocks VALUES (3, 2, 'First Marathon', '2024-09-05');
INSERT INTO AchievementUnlocks VALUES (4, 1, 'Consistent Runner', '2024-09-15');
INSERT INTO AchievementUnlocks VALUES (5, 4, 'Hill Climber', '2024-09-20');

INSERT INTO RunPace VALUES (1, 60, 60);
INSERT INTO RunPace VALUES (10, 50, 5);
INSERT INTO RunPace VALUES (7, 35, 5);
INSERT INTO RunPace VALUES (5, 20, 4);
INSERT INTO RunPace VALUES (12, 60, 5);
INSERT INTO RunPace VALUES (10, 60, 6);
INSERT INTO RunPace VALUES (15, 60, 4);
INSERT INTO RunPace VALUES (20, 120, 6);
INSERT INTO RunPace VALUES (100, 700, 7);
INSERT INTO RunPace VALUES (42, 200, 4.8);
INSERT INTO RunPace VALUES (21, 90, 4.3);
INSERT INTO RunPace VALUES (60, 500, 8.3);

CREATE OR REPLACE FUNCTION update_runner_stats_fn()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE Runner
    SET total_distance = total_distance + NEW.distance,
        total_runs = total_runs + 1
    WHERE user_id = NEW.user_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_runner_stats
AFTER INSERT ON RunLog
FOR EACH ROW
EXECUTE FUNCTION update_runner_stats_fn();

INSERT INTO RunLog VALUES (1, '2024-09-01', 1, 60, 1);
INSERT INTO RunLog VALUES (2, '2024-09-02', 10, 50, 2);
INSERT INTO RunLog VALUES (3, '2024-09-03', 7, 35, 1);
INSERT INTO RunLog VALUES (4, '2024-09-04', 5, 20, 3);
INSERT INTO RunLog VALUES (5, '2024-09-05', 12, 60, 2);
INSERT INTO RunLog VALUES (6, '2024-02-05', 10, 60, 2);
INSERT INTO RunLog VALUES (7, '2024-02-09', 10, 60, 3);
INSERT INTO RunLog VALUES (8, '2024-03-05', 15, 60, 1);
INSERT INTO RunLog VALUES (9, '2024-03-11', 15, 60, 5);
INSERT INTO RunLog VALUES (10, '2024-04-22', 20, 120, 1);
INSERT INTO RunLog VALUES (11, '2024-03-08', 100, 700, 6);
INSERT INTO RunLog VALUES (12, '2024-04-09', 42, 200, 6);
INSERT INTO RunLog VALUES (13, '2024-05-10', 21, 90, 6);
INSERT INTO RunLog VALUES (14, '2024-08-11', 60, 500, 6);
INSERT INTO RunLog VALUES (15, '2024-09-12', 60, 500, 6);

INSERT INTO RunCountsTowards VALUES (1, '2024-09-01', 1, 60, 60, 1);
INSERT INTO RunCountsTowards VALUES (2, '2024-09-02', 10, 50, 5.0, 1);
INSERT INTO RunCountsTowards VALUES (3, '2024-09-03', 7, 35, 5.0, 2);
INSERT INTO RunCountsTowards VALUES (4, '2024-09-04', 3, 15, 5.0, 3);
INSERT INTO RunCountsTowards VALUES (5, '2024-09-05', 12, 60, 5.0, 2);
INSERT INTO RunCountsTowards VALUES (6, '2024-02-05', 10, 60, 6.0, 4);
INSERT INTO RunCountsTowards VALUES (7, '2024-02-09', 10, 60, 6.0, 2);
INSERT INTO RunCountsTowards VALUES (8, '2024-03-05', 15, 60, 4.0, 3);
INSERT INTO RunCountsTowards VALUES (9, '2024-03-11', 15, 60, 4.0, 4);
INSERT INTO RunCountsTowards VALUES (10, '2024-04-22', 20, 120, 6.0, 5);
INSERT INTO RunCountsTowards VALUES (11, '2024-03-08', 100, 700, 7.0, 1);
INSERT INTO RunCountsTowards VALUES (12, '2024-04-09', 42, 200, 4.8, 2);
INSERT INTO RunCountsTowards VALUES (13, '2024-05-10', 21, 90, 4.3, 3);
INSERT INTO RunCountsTowards VALUES (14, '2024-08-11', 60, 500, 8.3, 4);
INSERT INTO RunCountsTowards VALUES (15, '2024-09-12', 60, 500, 8.3, 5);

INSERT INTO RunLocatedOn VALUES (1, '2024-09-01', 1, 60, 0.01, 1);
INSERT INTO RunLocatedOn VALUES (2, '2024-09-02', 10, 50, 5.0, 2);
INSERT INTO RunLocatedOn VALUES (3, '2024-09-03', 7, 35, 5.0, 3);
INSERT INTO RunLocatedOn VALUES (4, '2024-09-04', 3, 15, 5.0, 4);
INSERT INTO RunLocatedOn VALUES (5, '2024-09-05', 12, 60, 5.0, 5);
INSERT INTO RunLocatedOn VALUES (6, '2024-02-05', 10, 60, 6.0, 6);
INSERT INTO RunLocatedOn VALUES (7, '2024-02-09', 10, 60, 6.0, 7);
INSERT INTO RunLocatedOn VALUES (8, '2024-03-05', 15, 60, 4.0, 8);
INSERT INTO RunLocatedOn VALUES (9, '2024-03-11', 15, 60, 4.0, 9);
INSERT INTO RunLocatedOn VALUES (10, '2024-04-22', 20, 120, 6.0, 6);

INSERT INTO Friendship VALUES (2, 5);
INSERT INTO Friendship VALUES (2, 3);
INSERT INTO Friendship VALUES (2, 4);
INSERT INTO Friendship VALUES (3, 5);
INSERT INTO Friendship VALUES (4, 5);

INSERT INTO PersonalBestSetBy VALUES (5, 24, '2024-09-01', 1);
INSERT INTO PersonalBestSetBy VALUES (10, 48, '2024-09-02', 2);
INSERT INTO PersonalBestSetBy VALUES (3, 14, '2024-09-03', 3);
INSERT INTO PersonalBestSetBy VALUES (7, 33, '2024-09-04', 4);
INSERT INTO PersonalBestSetBy VALUES (12, 58, '2024-09-05', 5);

INSERT INTO ChallengeRoute VALUES (1, 55, 'Julian');
INSERT INTO ChallengeRoute VALUES (2, 5, 'Bob');
INSERT INTO ChallengeRoute VALUES (3, 30, 'Charlie');
INSERT INTO ChallengeRoute VALUES (4, 15, 'David');
INSERT INTO ChallengeRoute VALUES (5, 57, 'Eve');
INSERT INTO ChallengeRoute VALUES (6, 120, 'Julian');
INSERT INTO ChallengeRoute VALUES (7, 700, 'Eve');
INSERT INTO ChallengeRoute VALUES (8, 200, 'Eve');
INSERT INTO ChallengeRoute VALUES (9, 90, 'Julian');
INSERT INTO ChallengeRoute VALUES (10, 500, 'Eve');

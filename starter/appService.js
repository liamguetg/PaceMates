const { Pool } = require('pg');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

const pool = new Pool({
    host: envVariables.DB_HOST,
    port: parseInt(envVariables.DB_PORT || '5432', 10),
    database: envVariables.DB_NAME,
    user: envVariables.DB_USER,
    password: envVariables.DB_PASSWORD,
    ssl: { rejectUnauthorized: false }, // required for many RDS setups
    max: 5,
    idleTimeoutMillis: 10000
});

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await pool.end();
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

process.once('SIGTERM', closePoolAndExit).once('SIGINT', closePoolAndExit);

/**
 * Values must stay JSON-serializable for Express res.json (BigInt breaks JSON.stringify).
 * Dates become ISO strings so the frontend always sees plain strings, like Oracle text dates.
 */
function normalizeCellValue(v) {
    if (v === null || v === undefined) {
        return v;
    }
    if (typeof v === 'bigint') {
        return Number.isSafeInteger(Number(v)) ? Number(v) : v.toString();
    }
    if (v instanceof Date) {
        return v.toISOString();
    }
    return v;
}

function normalizeRowsForJson(rows) {
    return rows.map((row) => row.map(normalizeCellValue));
}

async function queryArray(text, values) {
    const res = await pool.query({
        text,
        values: values || [],
        rowMode: 'array'
    });
    return normalizeRowsForJson(res.rows);
}

async function testDbConnection() {
    try {
        await pool.query('SELECT 1');
        return true;
    } catch {
        return false;
    }
}

async function fetchDemotableFromDb() {
    try {
        return await queryArray('SELECT * FROM demotable');
    } catch {
        return [];
    }
}

async function initiateDemotable() {
    try {
        await pool.query('DROP TABLE IF EXISTS demotable');
        await pool.query(
            'CREATE TABLE demotable (id INTEGER PRIMARY KEY, name VARCHAR(20))'
        );
        return true;
    } catch {
        return false;
    }
}

async function insertDemotable(id, name) {
    try {
        const res = await pool.query(
            'INSERT INTO demotable (id, name) VALUES ($1, $2)',
            [id, name]
        );
        return res.rowCount > 0;
    } catch {
        return false;
    }
}

async function updateNameDemotable(oldName, newName) {
    try {
        const res = await pool.query(
            'UPDATE demotable SET name = $1 WHERE name = $2',
            [newName, oldName]
        );
        return res.rowCount > 0;
    } catch {
        return false;
    }
}

async function countDemotable() {
    try {
        const res = await pool.query({
            text: 'SELECT COUNT(*) FROM demotable',
            rowMode: 'array'
        });
        const n = res.rows[0][0];
        return typeof n === 'bigint' ? Number(n) : n;
    } catch {
        return -1;
    }
}

async function fetchEventInfo() {
    try {
        return await queryArray('SELECT * FROM eventinfo');
    } catch (err) {
        console.error('Error fetching EventInfo:', err);
        return [];
    }
}

async function fetchEventTypes() {
    try {
        return await queryArray('SELECT * FROM eventtypes');
    } catch {
        console.error('Error fetching EventTypes');
        return [];
    }
}

async function insertEventInfo(event_id, name, run_date, type, location) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const typeResult = await client.query({
            text: 'SELECT * FROM eventtypes WHERE type = $1',
            values: [type],
            rowMode: 'array'
        });
        if (typeResult.rows.length === 0) {
            await client.query(
                'INSERT INTO eventtypes (type, location) VALUES ($1, $2)',
                [type, location]
            );
        }
        const insertRes = await client.query(
            `INSERT INTO eventinfo (event_id, name, run_date, type)
             VALUES ($1, $2, $3::date, $4)`,
            [event_id, name, run_date, type]
        );
        await client.query('COMMIT');
        return insertRes.rowCount > 0;
    } catch (err) {
        try {
            await client.query('ROLLBACK');
        } catch (_) {
            /* ignore */
        }
        console.error('Error inserting EventInfo:', err);
        return false;
    } finally {
        client.release();
    }
}

async function fetchRunners() {
    try {
        return await queryArray('SELECT * FROM runner');
    } catch (err) {
        console.error('Error fetching runners:', err);
        return [];
    }
}

async function fetchRoutes() {
    try {
        return await queryArray('SELECT * FROM route');
    } catch (err) {
        console.error('Error fetching routes:', err);
        return [];
    }
}

async function updateRunner(user_id, total_distance, total_runs, email) {
    try {
        const res = await pool.query(
            `UPDATE runner
             SET total_distance = $1,
                 total_runs = $2,
                 email = $3
             WHERE user_id = $4`,
            [total_distance, total_runs, email, user_id]
        );
        return res.rowCount > 0;
    } catch (err) {
        console.error('Error updating runner:', err);
        return false;
    }
}

async function fetchChallenges() {
    try {
        return await queryArray('SELECT * FROM challenge');
    } catch {
        return [];
    }
}

async function fetchRunsInChallenge() {
    try {
        return await queryArray('SELECT * FROM runcountstowards');
    } catch {
        return [];
    }
}

async function deleteChallenge(challengeId) {
    try {
        const res = await pool.query(
            'DELETE FROM challenge WHERE challenge_id = $1',
            [challengeId]
        );
        return res.rowCount > 0;
    } catch (err) {
        console.error('Error deleting Challenge:', err);
        return false;
    }
}

async function fetchSelectedData(query, values) {
    try {
        return await queryArray(query, values);
    } catch {
        return [];
    }
}

async function fetchProjectedEvents(projection) {
    const allowedColumns = ['event_id', 'name', 'run_date', 'type'];
    for (const field of projection) {
        if (!allowedColumns.includes(field.toLowerCase())) {
            return [];
        }
    }
    const cols = projection.join(', ');
    try {
        return await queryArray(`SELECT ${cols} FROM eventinfo`);
    } catch {
        return [];
    }
}

async function fetchGroupedData() {
    try {
        return await queryArray(
            `SELECT location, max(length)
             FROM route
             GROUP BY location`
        );
    } catch {
        return [];
    }
}

async function fetchAggHaveData() {
    try {
        return await queryArray(
            'SELECT runner.name AS user_id, COUNT(competes.event_id) AS events__participated FROM runner JOIN competes ON runner.user_id = competes.user_id GROUP BY runner.name HAVING COUNT(competes.event_id) > 0 ORDER BY events__participated DESC'
        );
    } catch {
        return [];
    }
}

async function fetchAggNestedData() {
    try {
        return await queryArray(
            'SELECT location, avg_length_per_location FROM (SELECT location, AVG(length) AS avg_length_per_location FROM route GROUP BY location) location_avg WHERE avg_length_per_location > (SELECT AVG(length) FROM route) ORDER BY avg_length_per_location DESC'
        );
    } catch {
        return [];
    }
}

async function fetchDivData() {
    try {
        return await queryArray(
            'SELECT r.name, COUNT(DISTINCT p.challenge_id) AS num_challenges FROM runner r JOIN participates p ON r.user_id = p.user_id WHERE NOT EXISTS (SELECT c.challenge_id FROM challenge c WHERE NOT EXISTS (SELECT p2.challenge_id FROM participates p2 WHERE p2.user_id = r.user_id AND p2.challenge_id = c.challenge_id)) GROUP BY r.user_id, r.name'
        );
    } catch {
        return [];
    }
}

async function fetchJoinData(join, value) {
    const acceptedJoinVals = ['run_date', 'type', 'name'];
    if (!acceptedJoinVals.includes(join)) {
        return [];
    }
    try {
        return await queryArray(
            `SELECT r.name, r.total_runs, e.name, e.run_date, e.type
             FROM runner r, eventinfo e, competes c
             WHERE r.user_id = c.user_id AND e.event_id = c.event_id AND e.${join} = $1`,
            [value]
        );
    } catch {
        return [];
    }
}

async function fetchJoinNoFilter() {
    try {
        return await queryArray(
            `SELECT r.name, r.total_runs, e.name, e.run_date, e.type
             FROM runner r, eventinfo e, competes c
             WHERE r.user_id = c.user_id AND e.event_id = c.event_id`
        );
    } catch {
        return [];
    }
}

module.exports = {
    testDbConnection,
    testOracleConnection: testDbConnection,
    fetchDemotableFromDb,
    initiateDemotable,
    insertDemotable,
    updateNameDemotable,
    countDemotable,
    fetchEventInfo,
    fetchEventTypes,
    insertEventInfo,
    fetchRunners,
    fetchRoutes,
    updateRunner,
    fetchChallenges,
    fetchRunsInChallenge,
    deleteChallenge,
    fetchSelectedData,
    fetchProjectedEvents,
    fetchGroupedData,
    fetchJoinData,
    fetchJoinNoFilter,
    fetchAggHaveData,
    fetchAggNestedData,
    fetchDivData
};

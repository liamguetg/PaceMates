const oracledb = require('oracledb');
const loadEnvFile = require('./utils/envUtil');

const envVariables = loadEnvFile('./.env');

// Database configuration setup. Ensure your .env file has the required database credentials.
const dbConfig = {
    user: envVariables.ORACLE_USER,
    password: envVariables.ORACLE_PASS,
    connectString: `${envVariables.ORACLE_HOST}:${envVariables.ORACLE_PORT}/${envVariables.ORACLE_DBNAME}`,
    poolMin: 1,
    poolMax: 3,
    poolIncrement: 1,
    poolTimeout: 60
};

// initialize connection pool
async function initializeConnectionPool() {
    try {
        await oracledb.createPool(dbConfig);
        console.log('Connection pool started');
    } catch (err) {
        console.error('Initialization error: ' + err.message);
    }
}

async function closePoolAndExit() {
    console.log('\nTerminating');
    try {
        await oracledb.getPool().close(10); // 10 seconds grace period for connections to finish
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error(err.message);
        process.exit(1);
    }
}

initializeConnectionPool();

process
    .once('SIGTERM', closePoolAndExit)
    .once('SIGINT', closePoolAndExit);


// ----------------------------------------------------------
// Wrapper to manage OracleDB actions, simplifying connection handling.
async function withOracleDB(action) {
    let connection;
    try {
        connection = await oracledb.getConnection(); // Gets a connection from the default pool 
        return await action(connection);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
            }
        }
    }
}


// ----------------------------------------------------------
// Core functions for database operations
// Modify these functions, especially the SQL queries, based on your project's requirements and design.
async function testOracleConnection() {
    return await withOracleDB(async (connection) => {
        return true;
    }).catch(() => {
        return false;
    });
}

async function fetchDemotableFromDb() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM DEMOTABLE');
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function initiateDemotable() {
    return await withOracleDB(async (connection) => {
        try {
            await connection.execute(`DROP TABLE DEMOTABLE`);
        } catch (err) {
            console.log('Table might not exist, proceeding to create...');
        }

        const result = await connection.execute(`
            CREATE TABLE DEMOTABLE (
                id NUMBER PRIMARY KEY,
                name VARCHAR2(20)
            )
        `);
        return true;
    }).catch(() => {
        return false;
    });
}

async function insertDemotable(id, name) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `INSERT INTO DEMOTABLE (id, name) VALUES (:id, :name)`,
            [id, name],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function updateNameDemotable(oldName, newName) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE DEMOTABLE SET name=:newName where name=:oldName`,
            [newName, oldName],
            { autoCommit: true }
        );

        return result.rowsAffected && result.rowsAffected > 0;
    }).catch(() => {
        return false;
    });
}

async function countDemotable() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT Count(*) FROM DEMOTABLE');
        console.log("Correct count")
        return result.rows[0][0];
    }).catch(() => {
        return -1;
    });
}

async function fetchEventInfo() {
    return await withOracleDB(async (connection) => {
        // console.log("Executing query on EventInfo");
        const result = await connection.execute('SELECT * FROM EventInfo');
        // console.log(result)
        // console.log("EventInfo Rows:", result.rows);
        return result.rows;
    }).catch((err) => {
        console.error("Error fetching EventInfo:", err);
        return [];
    });
}

async function fetchEventTypes() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM EventTypes');
        // console.log(result)
        // console.log("EventInfo Rows:", result.rows);
        return result.rows;

    }).catch(() => {
        console.error("Error fetching EventTypes");
        return [];
    });
}

async function insertEventInfo(event_id, name, run_date, type, location) {
    return await withOracleDB(async (connection) => {

        const typeResult = await connection.execute(
            `SELECT * FROM EventTypes WHERE type = :type`, [type]
        );


        if (typeResult.rows.length === 0) {
            await connection.execute(
                `INSERT INTO EventTypes (type, location) VALUES (:type, :location)`,
                [type, location],
                { autoCommit: true }
            );
        }


        const result = await connection.execute(
            `INSERT INTO EventInfo (event_id, name, run_date, type) 
             VALUES (:event_id, :name, TO_DATE(:run_date, 'YYYY-MM-DD'), :type)`,
            { event_id, name, run_date, type },
            { autoCommit: true }
        );

        return result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Error inserting EventInfo:", err);
        return false;
    });
}


async function fetchRunners() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Runner');
        return result.rows;
    }).catch((err) => {
        console.error("Error fetching runners:", err);
        return [];
    });
}


async function fetchRoutes() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Route');
        return result.rows;
    }).catch((err) => {
        console.error("Error fetching routes:", err);
        return [];
    });
}

async function updateRunner(user_id, total_distance, total_runs, email) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `UPDATE Runner 
             SET total_distance = :total_distance, 
                 total_runs = :total_runs, 
                 email = :email 
             WHERE user_id = :user_id`,
            { total_distance, total_runs, email, user_id },
            { autoCommit: true }
        );
        return result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Error updating runner:", err);
        return false;
    });
}

async function fetchChallenges() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM Challenge');
        return result.rows;
    }).catch(() => []);
}

async function fetchRunsInChallenge() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute('SELECT * FROM RunCountsTowards');
        return result.rows;
    }).catch(() => []);
}

async function deleteChallenge(challengeId) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `DELETE FROM Challenge WHERE challenge_id = :challengeId`,
            [challengeId],
            { autoCommit: true }
        );
        return result.rowsAffected > 0;
    }).catch((err) => {
        console.error("Error deleting Challenge:", err);
        return false;
    });
}



async function fetchSelectedData(query, values) {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            query,
            values
        );
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchProjectedEvents(projection) {
    const allowedColumns = ["event_id", "name", "run_date", "type",];
    for (let field of projection) {
        if (!allowedColumns.includes(field.toLowerCase())) {
            return [];
        }
    }
    projection = projection.join(", ");
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT ${projection} from EventInfo`
        );
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchGroupedData(){
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT location, max(length)
             FROM Route
             GROUP BY location`
        );
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchAggHaveData() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT Runner.name as user_id, COUNT(Competes.event_id) AS events__participated FROM Runner JOIN Competes ON Runner.user_id = Competes.user_id GROUP BY Runner.name HAVING COUNT(Competes.event_id) > 0  ORDER BY events__participated DESC'
        );
        console.log(result);
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchAggNestedData() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT location, avg_length_per_location FROM (SELECT location, AVG(length) AS avg_length_per_location FROM Route GROUP BY location) location_avg WHERE avg_length_per_location > (SELECT AVG(length) FROM Route) ORDER BY avg_length_per_location DESC'
        );
        console.log(result);
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchDivData() {
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            'SELECT r.name, COUNT(DISTINCT p.challenge_id) AS num_challenges FROM Runner r JOIN Participates p ON r.user_id = p.user_id WHERE NOT EXISTS (SELECT c.challenge_id FROM Challenge c WHERE NOT EXISTS (SELECT p.challenge_id FROM Participates p WHERE p.user_id = r.user_id AND p.challenge_id = c.challenge_id)) GROUP BY r.user_id, r.name'
        );
        console.log(result);
        return result.rows;
    }).catch(() => {
        return [];
    });
}

// 'SELECT r.name, COUNT(DISTINCT p.challenge_id) AS num_challenges' +
// 'FROM Runner r' +
// 'JOIN Participates p ON r.user_id = p.user_id' +
// 'WHERE NOT EXISTS (' +
//     'SELECT c.challenge_id FROM Challenge c WHERE NOT EXISTS (' +
//         'SELECT p.challenge_id' +
//         'FROM Participates p' +
//         'WHERE p.user_id = r.user_id AND p.challenge_id = c.challenge_id' +
//     ')' +
// ')' + 
// 'GROUP BY r.user_id, r.name'



async function fetchJoinData(join, value){
    let acceptedJoinVals = ["run_date", "type", "name"];
    if (!acceptedJoinVals.includes(join)){
        return [];
    }
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT r.name, r.total_runs, e.name, e.run_date, e.type
             FROM Runner r, EventInfo e, competes c
             WHERE r.user_id = c.user_id and e.event_id = c.event_id and e.${join} = :value`,
             [value]
        );
        return result.rows;
    }).catch(() => {
        return [];
    });
}

async function fetchJoinNoFilter(){
    return await withOracleDB(async (connection) => {
        const result = await connection.execute(
            `SELECT r.name, r.total_runs, e.name, e.run_date, e.type
             FROM Runner r, EventInfo e, competes c
             WHERE r.user_id = c.user_id and e.event_id = c.event_id`
        );
        return result.rows;
    }).catch(() => {
        return [];
    });
}



module.exports = {
    testOracleConnection,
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
    fetchDivData,
    fetchJoinData
};
const express = require('express');
const appService = require('./appService');

const router = express.Router();

const validWhereLen = 4;

// ----------------------------------------------------------
// API endpoints
// Modify or extend these routes based on your project's needs.
router.get('/check-db-connection', async (req, res) => {
    const isConnect = await appService.testOracleConnection();
    if (isConnect) {
        res.send('connected');
    } else {
        res.send('unable to connect');
    }
});

router.get('/demotable', async (req, res) => {
    const tableContent = await appService.fetchDemotableFromDb();
    res.json({ data: tableContent });
});

router.post("/initiate-demotable", async (req, res) => {
    const initiateResult = await appService.initiateDemotable();
    if (initiateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/insert-demotable", async (req, res) => {
    const { id, name } = req.body;
    const insertResult = await appService.insertDemotable(id, name);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.post("/update-name-demotable", async (req, res) => {
    const { oldName, newName } = req.body;
    const updateResult = await appService.updateNameDemotable(oldName, newName);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/count-demotable', async (req, res) => {
    const tableCount = await appService.countDemotable();
    if (tableCount >= 0) {
        res.json({
            success: true,
            count: tableCount
        });
    } else {
        res.status(500).json({
            success: false,
            count: tableCount
        });
    }
});

router.get('/event-info', async (req, res) => {
    const events = await appService.fetchEventInfo();
    // console.log(events);
    res.json({ data: events });
});

router.post('/insert-event-info', async (req, res) => {
    const { event_id, name, run_date, type, location } = req.body;
    const insertResult = await appService.insertEventInfo(event_id, name, run_date, type, location);
    if (insertResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/event-types', async (req, res) => {
    const eventTypes = await appService.fetchEventTypes();
    // console.log(eventTypes);
    res.json({ data: eventTypes });
});


router.get('/runners', async (req, res) => {
    const runners = await appService.fetchRunners();
    res.json({ data: runners });
});

router.get('/routes', async (req, res) => {
    const routes = await appService.fetchRoutes();
    res.json({ data: routes });
});

router.post('/update-runner', async (req, res) => {
    const { user_id, total_distance, total_runs, email } = req.body;
    const updateResult = await appService.updateRunner(user_id, total_distance, total_runs, email);
    if (updateResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});

router.get('/challenges', async (req, res) => {
    const challenges = await appService.fetchChallenges();
    res.json({ data: challenges });
});

router.get('/runs-in-challenge', async (req, res) => {
    const runs = await appService.fetchRunsInChallenge();
    res.json({ data: runs });
});

router.post('/delete-challenge', async (req, res) => {
    const { challenge_id } = req.body;
    const deleteResult = await appService.deleteChallenge(challenge_id);
    if (deleteResult) {
        res.json({ success: true });
    } else {
        res.status(500).json({ success: false });
    }
});



// valid format to be received is a single field in the body called query,
// containing a string in the format "FIELD OPERATOR VALUE" connected with AND or OR
router.post("/route-selection", async (req, res) => {
    const validFields = ["route_id", "name", "length", "location"];
    const validOperators = ["=", ">", "<"];
    const validLogic = ["and", "or"];
    let validatedWhere = `SELECT * FROM route WHERE `;
    let values = [];
    const { query } = req.body;

    // match either string that does not contain whitespace or ", or match everything between quotations that is not equal to "
    const regex = /([^\s"]|"[^"]*")+/g
    let validationList = query.match(regex);

    validationList = validationList.map((queryItem) => {
        return queryItem.replace(/"/gi, '');
    })

    if ((validationList.length - 3) % validWhereLen != 0) {
        return res.status(400).json({ success: false });
    }

    for (let i = 0; i < validationList.length; i++) {
        let elementNum = i % validWhereLen;
        switch (elementNum) {
            case 0:
                if (!validFields.includes(validationList[i].toLowerCase())) {
                    return res.status(400).json({ success: false });
                } else {
                    validatedWhere = validatedWhere.concat(validationList[i], ` `);
                }
                break;
            case 1:
                if (!validOperators.includes(validationList[i])) {
                    return res.status(400).json({ success: false });
                } else {
                    validatedWhere = validatedWhere.concat(validationList[i], ` `);
                }
                break;
            case 2:
                validatedWhere = validatedWhere.concat(`:`, values.length.toString(), ` `);
                values.push(validationList[i]);
                break;
            case 3:
                if (!validLogic.includes(validationList[i].toLowerCase())) {
                    return res.status(400).json({ success: false });
                } else {
                    validatedWhere = validatedWhere.concat(validationList[i], ` `);
                }
                break;
        }
    }

    selectedData = await appService.fetchSelectedData(validatedWhere, values);
    return res.json({ data: selectedData });
});


router.post("/event-projection", async (req, res) => {
    const { projection } = req.body;
    let projectedData = await appService.fetchProjectedEvents(projection);
    res.json({ data: projectedData });
})

router.get("/city-grouping", async (req, res) => {
    let groupedData = await appService.fetchGroupedData();
    res.json({ data: groupedData });
})

router.get("/agg-have", async (req, res) => {
    let aggHaveData = await appService.fetchAggHaveData();
    res.json({ data: aggHaveData });
})

router.get("/agg-nested", async (req, res) => {
    let aggHaveData = await appService.fetchAggNestedData();
    res.json({ data: aggHaveData });
})

router.get("/div-nested", async (req, res) => {
    let divData = await appService.fetchDivData();
    res.json({ data: divData });
})

router.post("/join", async (req, res) => {
    let { join, value } = req.body;
    let joinData;
    if (value === "") {
        joinData = await appService.fetchJoinNoFilter();
    } else {
        joinData = await appService.fetchJoinData(join, value);
    }
    res.json({ data: joinData });
})


module.exports = router;
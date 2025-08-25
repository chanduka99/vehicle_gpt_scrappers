import { setTimeout } from "node:timers/promises";
import { getLatestANCAPCount, storeANCAPsiteCount, storeANCAPvehicleData } from "./util.js";

async function ANCAP() {
    try {

        const url = "https://www.ancap.com.au/api/search?sort_by=published_at&sort_direction=desc";
        const data = await fetchData(url);

        const metaData = data.meta;
        const countFromDb = await getLatestANCAPCount();
        console.log("count from DB :", countFromDb);
        console.log("count from site :", metaData.count);
        const numOfPagesToScrape = getNumOfPagesToScrape(metaData.count, countFromDb);
        console.log("number of pages to scrape : ", numOfPagesToScrape);
        let dataToStore = [];

        for (let i = 0; i < numOfPagesToScrape; i++) {
            console.log("scraping page :", i + 1);
            // to avoid rate limiting
            if (i % 2 == 0) {
                await setTimeout(1000)
            } else {
                await setTimeout(600);
            }
            const tempData = await fetchData(`https://www.ancap.com.au/api/search?page=${i + 1}&sort_by=published_at&sort_direction=desc`);
            const formatedData = formatData(tempData.results);
            dataToStore = dataToStore.concat(formatedData || []);
        }

        // console.log(dataToStore);
        console.log("count to store :", dataToStore.length);
        const storedCount = await storeANCAPvehicleData(dataToStore);
        await storeANCAPsiteCount(countFromDb + storedCount);
    } catch (error) {
        console.log(error);
    }
}

function getNumOfPagesToScrape(countFromSite, countFromDb) {
    if (countFromDb == undefined) {
        return Math.ceil(countFromSite / 50)
    }
    if (countFromDb < countFromSite) {
        const diff = countFromSite - countFromDb;
        return Math.ceil((diff) / 50)
    }

    return 0;
}

async function fetchData(url) {

    // return dummyData;
    const response = await fetch(url, {
        "headers": {
            "accept": "*/*",
            "accept-language": "en-GB,en;q=0.9",
            "content-type": "application/json",
            "if-none-match": "W/\"f9c5-NNcCSNhYwL2zWSPz+7U0MkfC5m0\"",
            "priority": "u=1, i",
            "sec-ch-ua": "\"Not;A=Brand\";v=\"99\", \"Brave\";v=\"139\", \"Chromium\";v=\"139\"",
            "sec-ch-ua-mobile": "?0",
            "sec-ch-ua-platform": "\"Windows\"",
            "sec-fetch-dest": "empty",
            "sec-fetch-mode": "cors",
            "sec-fetch-site": "same-origin",
            "sec-gpc": "1",
            "Referer": "https://www.ancap.com.au/safety-ratings"
        },
        "body": null,
        "method": "GET"
    });
    return await response.json();
}

function formatData(tempData) {
    return tempData.map((elm) => {
        return {
            manufacturerAndModel: elm.manufacturerAndModel,
            manufacturedFrom: elm.manufacturedFrom,
            manufacturedTo: elm.manufacturedTo,
            onSaleFrom: elm.onSaleFrom,
            onSaleTo: elm.onSaleTo,
            ratingYear: elm.ratingYear,
            energySources: elm.energySources,
            adultOccupantProtection: elm.adultOccupantProtection,
            childOccupantProtection: elm.childOccupantProtection,
            pedestrianProtection: elm.pedestrianProtection,
            safetyAssist: elm.safetyAssist,
            safetyRating: elm.safetyRating,
            date: Date.now
        }
    })
}

ANCAP();
import puppeteer from "puppeteer";
import {
    storeVehicleLinks, getNextPendingLink,
    markLinkDone, markLinkError,
    storeVESRvehicleData,
    getScrapeProgress
} from "./util.js";
import { setTimeout } from "node:timers/promises";

export async function scrapeLinks(browser, numOfPagesToScrape) {
    for (let i = 0; i < numOfPagesToScrape; i++) {
        const page = await browser.newPage();
        await page.setDefaultNavigationTimeout(60000);
        await page.goto(`https://www.vesr.gov.au/browse?items_per_page=100&page=${i}`);

        const links = await page.evaluate(() => {
            return Array.from(document.querySelectorAll("span.vehicle-browse-title-group > a"))
                .map(a => "https://www.vesr.gov.au" + a.getAttribute("href"));
        });

        await storeVehicleLinks(links);
        console.log(`Stored ${links.length} links from page ${i}`);
        await page.close();
    }
}



// Scrape one vehicle page
async function scrapeVehicle(browser, url) {
    const page = await browser.newPage();
    await page.setDefaultNavigationTimeout(120000);

    await setTimeout(1000); // polite delay
    await page.goto(url);
    await page.waitForSelector("div.nsw-footer__built");

    const vehicleType = await page.evaluate(() => {
        const typeElement = document.querySelector("p.engine-config");
        const type = typeElement ? typeElement.innerText : ""
        return type;
    })

    const vehicleModel = await page.evaluate(() => {
        const titleElement = document.querySelector("h1.page-title");
        const title = titleElement ? titleElement.innerText : "";
        return title;
    })

    const vesr = await page.evaluate(() => {
        const ratingElement = document.querySelector("p.rating-text");
        const rating = ratingElement ? ratingElement.textContent.replace(/\s+/g, ' ').trim() : "";
        return rating;
    })

    const tailPipeCO2 = await page.evaluate(() => {
        const CO2Element = document.querySelector("div.num-chart.num-chart-fuel > p");
        const CO2 = CO2Element ? CO2Element.innerText : "";
        return CO2;
    })

    const tailPipeCO2AvgByHatchBodyType = await page.evaluate(() => {
        const avgCO2Element = document.querySelector("div.avg.avg-chart.co2-emissions-avg > p > b");
        const avgCO2 = avgCO2Element ? avgCO2Element.innerText : "";
        return avgCO2;
    })


    const tailPipeCO2AvgByAllBodyTypes = await page.evaluate(() => {
        const avgCO2Element = document.querySelector("div.avg.avg-chart.co2-emissions-avg-all > p > b");
        const avgCO2 = avgCO2Element ? avgCO2Element.innerText : "";
        return avgCO2;
    })

    const combined = await page.evaluate(() => {
        const combinedElement = document.querySelector("div.flex-item.flex.flex-content.consumption__combined > b");
        const combined = combinedElement ? combinedElement.textContent : "";
        return combined;
    })

    const urban = await page.evaluate(() => {
        const urbanElement = document.querySelector("div.flex-item.flex.flex-content.consumption__urban > b");
        const urban = urbanElement ? urbanElement.textContent : "";
        return urban;
    })

    const extra = await page.evaluate(() => {
        const extraElement = document.querySelector("div.flex-item.flex.flex-content.consumption__extra > b");
        const extra = extraElement ? extraElement.textContent : "";
        return extra;
    })

    const annualFuelCost = await page.evaluate(() => {
        const fuelCostElement = document.querySelector("div.num-chart.num-chart-energy > p > span");
        const fuelCost = fuelCostElement ? fuelCostElement.innerText : "";
        return fuelCost;
    })

    const avgFuelCostByHatchBodyType = await page.evaluate(() => {
        const avgFuelCostElement = document.querySelector("div.avg.avg-chart.annual-cost-avg > p > b > b");
        const avgFuelCost = avgFuelCostElement ? avgFuelCostElement.innerText : "";
        return avgFuelCost;
    })

    const avgFuelCostByAllBodyTypes = await page.evaluate(() => {
        const avgFuelCostElement = document.querySelector("div.avg.avg-chart.annual-cost-avg-all > p > b > b");
        const avgFuelCost = avgFuelCostElement ? avgFuelCostElement.innerText : "";
        return avgFuelCost;
    })

    const avgFuelCostBasedOnKmPerYear = await page.evaluate(() => {
        const kmPerYearElement = document.querySelector('[data-field="km_year"]');
        const kmPerYear = kmPerYearElement ? kmPerYearElement.innerText : "";
        return kmPerYear;
    })

    const avgFuelCostBasedOnFuelPricePerLitre = await page.evaluate(() => {
        const fuelPricePerLitreElement = document.querySelector('[data-field="fuel_price"]');
        const fuelPricePerLitre = fuelPricePerLitreElement ? fuelPricePerLitreElement.textContent : "";
        return fuelPricePerLitre;
    })

    const fuelConsumptionCombined = await page.evaluate(() => {
        const combinedElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(1) > div.flex > div:nth-child(1) > p > b");
        const combined = combinedElement ? combinedElement.innerText.trim() : "";
        return combined;
    })

    const fuelConsumptionUrban = await page.evaluate(() => {
        const urbanElement = document.querySelector("div.flex > div:nth-child(2) > p > b");
        const urban = urbanElement ? urbanElement.innerText.trim() : "";
        return urban;
    })

    const fuelConsumptionExtra = await page.evaluate(() => {
        const extraElement = document.querySelector("div.flex > div:nth-child(3) > p > b");
        const extra = extraElement ? extraElement.innerText.trim() : "";
        return extra;
    })

    const electricConsumption = await page.evaluate(() => {
        const electricElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(2) > div.flex > div:nth-child(1) > p > b");
        const electric = electricElement ? electricElement.innerText.trim() : "";
        return electric;
    })

    const electricRange = await page.evaluate(() => {
        const rangeElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(2) > div.flex > div:nth-child(1) > p > b");
        const range = rangeElement ? rangeElement.innerText.trim() : "";
        return range;
    })

    const vehicleBody = await page.evaluate(() => {
        const bodyElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(1) > p");
        const body = bodyElement ? bodyElement.innerText.trim() : "";
        return body;
    })

    const vehicleTransmisson = await page.evaluate(() => {
        const transmissonElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(2) > p");
        const transmisson = transmissonElement ? transmissonElement.innerText.trim() : "";
        return transmisson;
    })

    const vehicelEngine = await page.evaluate(() => {
        const engineElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(3) > p");
        const engine = engineElement ? engineElement.innerText.trim() : "";
        return engine;
    })

    const vehicleDriveTrain = await page.evaluate(() => {
        const driveTrainElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(4) > p");
        const driveTrain = driveTrainElement ? driveTrainElement.innerText.trim() : "";
        return driveTrain;
    })


    // Determine the property name based on vehicleType
    let annualCostKey;
    if (vehicleType.includes("ELECTRIC")) {
        annualCostKey = "annualElectricityCost";
    } else if (vehicleType.includes("DIESEL")) {
        annualCostKey = "annualDieselCost";
    } else if (vehicleType.includes("HYBRID") || vehicleType.includes("PHEV")) {
        annualCostKey = "annualEnergyCost";
    } else {
        annualCostKey = "annualPetrolCost";
    }



    // Example: just scraping title + type (use your existing selectors here)
    // const data = await page.evaluate(() => {
    //     const title = document.querySelector("h1.page-title")?.innerText || "";
    //     const type = document.querySelector("p.engine-config")?.innerText || "";
    //     return { title, type };
    // });


    const data = {
        vehicleType: vehicleType,
        manufacturerAndModel: vehicleModel,
        vesr: vesr,
        CO2GramsPerKilometer: {
            tailPipeCO2: tailPipeCO2,
            tailPipeCO2AvgByHatchBodyType: tailPipeCO2AvgByHatchBodyType,
            tailPipeCO2AvgByAllBodyTypes: tailPipeCO2AvgByAllBodyTypes,
            combined: combined,
            urban: urban,
            extra: extra,
        },
        fuelCost: {
            [annualCostKey]: annualFuelCost,
            [`${annualCostKey}AvgByHatchBodyType`]: avgFuelCostByHatchBodyType,
            [`${annualCostKey}AvgByAllBodyTypes`]: avgFuelCostByAllBodyTypes,
            basedOn: {
                kmPerYear: avgFuelCostBasedOnKmPerYear,
                avgPricePerLitre: avgFuelCostBasedOnFuelPricePerLitre,
            }
        },
        fuelConsumption: {
            combined: `${fuelConsumptionCombined} L/100km`,
            urban: `${fuelConsumptionUrban} L/100km`,
            extra: `${fuelConsumptionExtra} L/100km`
        },
        electricityConsumption: `${electricConsumption} kWh/100km`,
        electricRange: `${electricRange} km`,
        otherDetails: {
            body: vehicleBody,
            transmisson: vehicleTransmisson,
            engine: vehicelEngine,
            driveTrain: vehicleDriveTrain,
        }

    }

    await page.close();
    return { url, ...data };
}


async function processVehicles() {
    const browser = await puppeteer.launch({ headless: false, args: ['--window-size=1920,1080'] });

    while (true) {
        const linkDoc = await getNextPendingLink();
        if (!linkDoc) {
            console.log("✅ No more pending links.");
            break;
        }

        const url = linkDoc.url;
        try {
            const vehicleData = await scrapeVehicle(browser, url);
            await storeVESRvehicleData([vehicleData]);
            await markLinkDone(url);
            console.log("Scraped & stored:", url);
        } catch (err) {
            console.error("❌ Error scraping", url, err.message);
            await markLinkError(url, err.message);
        }
    }
    await browser.close();
    const progress = await getScrapeProgress();
    console.log("Scrape Progress:", progress);
}

// await processVehicles();

const progress = await getScrapeProgress();
console.log("Scrape Progress:", progress);
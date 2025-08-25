import puppeteer from "puppeteer";
import { storeVESRsiteCount, storeVESRvehicleData, getLatestVESRcount } from "./util.js";
import { setTimeout } from "node:timers/promises";
import { scrapeLinks } from "./vesr.initial.scraper.js";

async function VESR() {
    try {
        const browser = await puppeteer.launch({
            headless: false,
            args: ['--window-size=1920,1080']
        })

        const page1 = await browser.newPage();
        page1.setDefaultNavigationTimeout(60000);
        await page1.goto("https://www.vesr.gov.au/browse?items_per_page=100&page=0");
        await page1.waitForSelector("#main-content > footer");

        // getting total number of pages
        const totalNumOfPages = await page1.evaluate(() => {
            const lastPageNumberElement = document.querySelector("li.pager__item.pager__item--last > a > span:nth-child(2)")
            const lastPageNumber = lastPageNumberElement ? Number(lastPageNumberElement.innerText) : 0;
            return lastPageNumber;
        });

        // getting total number of vehicles
        const numOfVehiclesFromSite = await page1.evaluate(() => {
            const numOfVehiclesElement = document.querySelector("span.total-formatted-wrapper > strong");
            const numOfVehicles = numOfVehiclesElement ? Number(numOfVehiclesElement.innerText.replace(/,/g, "")) : -1;
            return numOfVehicles;
        });

        if (numOfVehiclesFromSite == -1) {
            throw new Error("Failed to retrive the vehicle count");
        }

        const numOfVehiclesFromDb = await getLatestVESRcount();
        const numOfPagesToScrape = getNumOfPagesToScrape(numOfVehiclesFromSite, numOfVehiclesFromDb, totalNumOfPages);

        let vehicleLinks = [];

        //STEP 1
        // gather all vehicle links
        await scrapeLinks(browser, numOfPagesToScrape);
        // for (let i = 0; i < numOfPagesToScrape; i++) {
        //     const page2 = await browser.newPage();
        //     page2.setDefaultNavigationTimeout(60000);
        //     await page2.goto(`https://www.vesr.gov.au/browse?items_per_page=100&page=${i}`);
        //     const tempLinks = await page2.evaluate(() => {
        //         const tempElements = Array.from(document.querySelectorAll("span.vehicle-browse-title-group"));
        //         let linksArray = [];
        //         for (const tempElement of tempElements) {
        //             const linkElement = tempElement.querySelector("a");
        //             if (linkElement) {
        //                 const href = linkElement.getAttribute("href");
        //                 if (href) {
        //                     linksArray.push("https://www.vesr.gov.au" + href);
        //                 }
        //             }
        //         }
        //         return linksArray;
        //     })
        //     vehicleLinks = vehicleLinks.concat(tempLinks);
        //     await page2.close();
        // }

        //STEP 2
        // go inside each link and gaher vehicle info
        // let vehicleData = [];
        // let i = 1
        // for (const link of vehicleLinks) {
        //     // const link = vehicleLinks[0];
        //     // const link = "https://www.vesr.gov.au/vehicle/toyota-c-hr-hatch-cvt-2024-2025";
        //     const page3 = await browser.newPage();
        //     page3.setDefaultNavigationTimeout(2 * 60000);

        //     if (i % 2 == 0) {
        //         await setTimeout(1000)
        //     } else {
        //         await setTimeout(600);
        //     }

        //     await page3.goto(link);

        //     if (i % 2 == 0) {
        //         await setTimeout(2000)
        //     } else {
        //         await setTimeout(5000);
        //     }

        //     await page3.waitForSelector("div.nsw-footer__built");


        //     const vehicleType = await page3.evaluate(() => {
        //         const typeElement = document.querySelector("p.engine-config");
        //         const type = typeElement ? typeElement.innerText : ""
        //         return type;
        //     })

        //     const vehicleModel = await page3.evaluate(() => {
        //         const titleElement = document.querySelector("h1.page-title");
        //         const title = titleElement ? titleElement.innerText : "";
        //         return title;
        //     })

        //     const vesr = await page3.evaluate(() => {
        //         const ratingElement = document.querySelector("p.rating-text");
        //         const rating = ratingElement ? ratingElement.textContent.replace(/\s+/g, ' ').trim() : "";
        //         return rating;
        //     })

        //     const tailPipeCO2 = await page3.evaluate(() => {
        //         const CO2Element = document.querySelector("div.num-chart.num-chart-fuel > p");
        //         const CO2 = CO2Element ? CO2Element.innerText : "";
        //         return CO2;
        //     })

        //     const tailPipeCO2AvgByHatchBodyType = await page3.evaluate(() => {
        //         const avgCO2Element = document.querySelector("div.avg.avg-chart.co2-emissions-avg > p > b");
        //         const avgCO2 = avgCO2Element ? avgCO2Element.innerText : "";
        //         return avgCO2;
        //     })


        //     const tailPipeCO2AvgByAllBodyTypes = await page3.evaluate(() => {
        //         const avgCO2Element = document.querySelector("div.avg.avg-chart.co2-emissions-avg-all > p > b");
        //         const avgCO2 = avgCO2Element ? avgCO2Element.innerText : "";
        //         return avgCO2;
        //     })

        //     const combined = await page3.evaluate(() => {
        //         const combinedElement = document.querySelector("div.flex-item.flex.flex-content.consumption__combined > b");
        //         const combined = combinedElement ? combinedElement.textContent : "";
        //         return combined;
        //     })

        //     const urban = await page3.evaluate(() => {
        //         const urbanElement = document.querySelector("div.flex-item.flex.flex-content.consumption__urban > b");
        //         const urban = urbanElement ? urbanElement.textContent : "";
        //         return urban;
        //     })

        //     const extra = await page3.evaluate(() => {
        //         const extraElement = document.querySelector("div.flex-item.flex.flex-content.consumption__extra > b");
        //         const extra = extraElement ? extraElement.textContent : "";
        //         return extra;
        //     })

        //     const annualFuelCost = await page3.evaluate(() => {
        //         const fuelCostElement = document.querySelector("div.num-chart.num-chart-energy > p > span");
        //         const fuelCost = fuelCostElement ? fuelCostElement.innerText : "";
        //         return fuelCost;
        //     })

        //     const avgFuelCostByHatchBodyType = await page3.evaluate(() => {
        //         const avgFuelCostElement = document.querySelector("div.avg.avg-chart.annual-cost-avg > p > b > b");
        //         const avgFuelCost = avgFuelCostElement ? avgFuelCostElement.innerText : "";
        //         return avgFuelCost;
        //     })

        //     const avgFuelCostByAllBodyTypes = await page3.evaluate(() => {
        //         const avgFuelCostElement = document.querySelector("div.avg.avg-chart.annual-cost-avg-all > p > b > b");
        //         const avgFuelCost = avgFuelCostElement ? avgFuelCostElement.innerText : "";
        //         return avgFuelCost;
        //     })

        //     const avgFuelCostBasedOnKmPerYear = await page3.evaluate(() => {
        //         const kmPerYearElement = document.querySelector('[data-field="km_year"]');
        //         const kmPerYear = kmPerYearElement ? kmPerYearElement.innerText : "";
        //         return kmPerYear;
        //     })

        //     const avgFuelCostBasedOnFuelPricePerLitre = await page3.evaluate(() => {
        //         const fuelPricePerLitreElement = document.querySelector('[data-field="fuel_price"]');
        //         const fuelPricePerLitre = fuelPricePerLitreElement ? fuelPricePerLitreElement.textContent : "";
        //         return fuelPricePerLitre;
        //     })

        //     const fuelConsumptionCombined = await page3.evaluate(() => {
        //         const combinedElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(1) > div.flex > div:nth-child(1) > p > b");
        //         const combined = combinedElement ? combinedElement.innerText.trim() : "";
        //         return combined;
        //     })

        //     const fuelConsumptionUrban = await page3.evaluate(() => {
        //         const urbanElement = document.querySelector("div.flex > div:nth-child(2) > p > b");
        //         const urban = urbanElement ? urbanElement.innerText.trim() : "";
        //         return urban;
        //     })

        //     const fuelConsumptionExtra = await page3.evaluate(() => {
        //         const extraElement = document.querySelector("div.flex > div:nth-child(3) > p > b");
        //         const extra = extraElement ? extraElement.innerText.trim() : "";
        //         return extra;
        //     })

        //     const electricConsumption = await page3.evaluate(() => {
        //         const electricElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(2) > div.flex > div:nth-child(1) > p > b");
        //         const electric = electricElement ? electricElement.innerText.trim() : "";
        //         return electric;
        //     })

        //     const electricRange = await page3.evaluate(() => {
        //         const rangeElement = document.querySelector("div.data-container__standard.v-details > div > div:nth-child(2) > div.flex > div:nth-child(1) > p > b");
        //         const range = rangeElement ? rangeElement.innerText.trim() : "";
        //         return range;
        //     })

        //     const vehicleBody = await page3.evaluate(() => {
        //         const bodyElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(1) > p");
        //         const body = bodyElement ? bodyElement.innerText.trim() : "";
        //         return body;
        //     })

        //     const vehicleTransmisson = await page3.evaluate(() => {
        //         const transmissonElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(2) > p");
        //         const transmisson = transmissonElement ? transmissonElement.innerText.trim() : "";
        //         return transmisson;
        //     })

        //     const vehicelEngine = await page3.evaluate(() => {
        //         const engineElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(3) > p");
        //         const engine = engineElement ? engineElement.innerText.trim() : "";
        //         return engine;
        //     })

        //     const vehicleDriveTrain = await page3.evaluate(() => {
        //         const driveTrainElement = document.querySelector("div.data-container__vechile-details.v-details > div:nth-child(1) > div > div.nsw-grid.grid-inner > div:nth-child(4) > p");
        //         const driveTrain = driveTrainElement ? driveTrainElement.innerText.trim() : "";
        //         return driveTrain;
        //     })


        //     // Determine the property name based on vehicleType
        //     let annualCostKey;
        //     if (vehicleType.includes("ELECTRIC")) {
        //         annualCostKey = "annualElectricityCost";
        //     } else if (vehicleType.includes("DIESEL")) {
        //         annualCostKey = "annualDieselCost";
        //     } else if (vehicleType.includes("HYBRID") || vehicleType.includes("PHEV")) {
        //         annualCostKey = "annualEnergyCost";
        //     } else {
        //         annualCostKey = "annualPetrolCost";
        //     }

        //     vehicleData.push(
        //         {
        //             vehicleType: vehicleType,
        //             manufacturerAndModel: vehicleModel,
        //             vesr: vesr,
        //             CO2GramsPerKilometer: {
        //                 tailPipeCO2: tailPipeCO2,
        //                 tailPipeCO2AvgByHatchBodyType: tailPipeCO2AvgByHatchBodyType,
        //                 tailPipeCO2AvgByAllBodyTypes: tailPipeCO2AvgByAllBodyTypes,
        //                 combined: combined,
        //                 urban: urban,
        //                 extra: extra,
        //             },
        //             fuelCost: {
        //                 [annualCostKey]: annualFuelCost,
        //                 [`${annualCostKey}AvgByHatchBodyType`]: avgFuelCostByHatchBodyType,
        //                 [`${annualCostKey}AvgByAllBodyTypes`]: avgFuelCostByAllBodyTypes,
        //                 basedOn: {
        //                     kmPerYear: avgFuelCostBasedOnKmPerYear,
        //                     avgPricePerLitre: avgFuelCostBasedOnFuelPricePerLitre,
        //                 }
        //             },
        //             fuelConsumption: {
        //                 combined: `${fuelConsumptionCombined} L/100km`,
        //                 urban: `${fuelConsumptionUrban} L/100km`,
        //                 extra: `${fuelConsumptionExtra} L/100km`
        //             },
        //             electricityConsumption: `${electricConsumption} kWh/100km`,
        //             electricRange: `${electricRange} km`,
        //             otherDetails: {
        //                 body: vehicleBody,
        //                 transmisson: vehicleTransmisson,
        //                 engine: vehicelEngine,
        //                 driveTrain: vehicleDriveTrain,
        //             }

        //         }
        //     )
        //     await page3.close();
        //     console.log("scraping page :", i);
        //     i++;
        // }
        await browser.close()
        // console.log("count to store :", vehicleData.length);
        // const storedCount = await storeVESRvehicleData(vehicleData);
        // await storeVESRsiteCount(storedCount + numOfVehiclesFromDb)
    } catch (error) {
        console.error(error)
    }
}

function getNumOfPagesToScrape(numOfVehiclesFromSite, numOfVehiclesFromDb, totalNumOfPages) {
    if (numOfVehiclesFromDb == 0 || numOfVehiclesFromDb == undefined) {
        return totalNumOfPages;
    }
    if (numOfVehiclesFromDb < numOfVehiclesFromSite) {
        const diff = numOfVehiclesFromSite - numOfVehiclesFromDb;
        return Math.ceil(diff / 100)
    }

    return 0;
}
VESR();
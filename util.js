// const { MongoClient } = require("mongodb");
import { MongoClient } from "mongodb";

const uri = "mongodb+srv://kaveeshaf18:rfZ32IXp7UtUGZz0@cluster0.8bbvgqw.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";



export async function getLatestANCAPCount() {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log('connected to mongoDB'));
        const database = client.db('vehicle_gpt');
        const metaData = database.collection('ancap_metaData');
        const latestDoc = await metaData.find()
            .sort({ date: -1 })
            .limit(1)
            .next();
        return latestDoc.count;
    } catch (error) {
        console.error("getLatestANCAPcountError: ", error);
    } finally {
        await client.close();
    }

}

export async function storeANCAPsiteCount(count) {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log('connected to mongoDB'));
        const database = client.db('vehicle_gpt');
        const metaData = database.collection('ancap_metaData');

        const doc = { count: count, date: Date.now() };
        const result = await metaData.insertOne(doc);
    } catch (error) {
        console.error("storeANCAPcount: ", error);
    } finally {
        await client.close();
    }
}


export async function storeANCAPvehicleData(vehicleData) {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log("connected to mongoDB"));
        const database = client.db("vehicle_gpt");
        const col_vehicleData = database.collection("ancap_vehicleData");


        await col_vehicleData.createIndex(
            { manufacturerAndModel: 1, onSaleFrom: 1 },
            { unique: false }
        );

        if (vehicleData.length === 0) {
            return 0;
        }

        let docsToInsert = [];
        for (const element of vehicleData) {
            const existing = await col_vehicleData.findOne({
                manufacturerAndModel: element.manufacturerAndModel,
                onSaleFrom: element.onSaleFrom,
            });
            if (!existing) {
                docsToInsert.push(element);
            }
        }

        let count = 0;
        if (docsToInsert.length > 0) {
            const result = await col_vehicleData.insertMany(docsToInsert);
            console.log(`Inserted ${result.insertedCount} new documents`);
            count = result.insertedCount;
        }

        return count;
    } catch (error) {
        console.error("storeANCAPVehicleData: ", error);
    } finally {
        await client.close();
    }
}



export async function getLatestVESRcount() {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log('connected to mongoDB'));
        const database = client.db('vehicle_gpt');
        const metaData = database.collection('vesr_metaData');
        const latestDoc = await metaData.find()
            .sort({ date: -1 })
            .limit(1)
            .next();
        return latestDoc.count;
    } catch (error) {
        console.error("getLatestVESRcountError: ", error);
    } finally {
        await client.close();
    }
}


export async function storeVESRsiteCount(count) {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log('connected to mongoDB'));
        const database = client.db('vehicle_gpt');
        const metaData = database.collection('vesr_metaData');

        const doc = { count: count, date: Date.now() };
        const result = await metaData.insertOne(doc);
    } catch (error) {
        console.error("storeVESRcountError: ", error);
    } finally {
        await client.close();
    }
}


export async function storeVESRvehicleData(vehicleData) {
    const client = new MongoClient(uri);
    try {
        await client.connect().then(() => console.log('connected to mongoDB'));
        const database = client.db('vehicle_gpt');
        const col_vehicleData = database.collection('vesr_vehicleData')
        let count = 0;
        if (vehicleData.length == 0) {
            return count;
        }

        await col_vehicleData.createIndex(
            { manufacturerAndModel: 1 },
            { unique: false }
        );

        let docsToInsert = [];

        for (const element of vehicleData) {
            const existing = await col_vehicleData.findOne({ manufacturerAndModel: element.manufacturerAndModel });
            if (!existing) {
                docsToInsert.push(element);
            }
        }

        if (docsToInsert.length > 0) {
            const result = await col_vehicleData.insertMany(docsToInsert);
            console.log(`Inserted ${result.insertedCount} new documents`);
            count += result.insertedCount;
        }
        return count;
    } catch (error) {
        console.error("storeVehicleData: ", error);
    } finally {
        await client.close();
    }
}

export async function storeVehicleLinks(links) {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const col = client.db(dbName).collection(linksCollection);

        // Insert new links with status "pending" (ignore duplicates)
        const bulkOps = links.map(link => ({
            updateOne: {
                filter: { url: link },
                update: { $setOnInsert: { url: link, status: "pending" } },
                upsert: true
            }
        }));
        await col.bulkWrite(bulkOps);
    } finally {
        await client.close();
    }
}

const dbName = "vehicle_gpt";
const linksCollection = "vesr_linksCollection";
export async function getNextPendingLink() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const col = client.db(dbName).collection(linksCollection);

        // Find one pending link and mark it "processing"
        const doc = await col.findOneAndUpdate(
            { status: "pending" },
            { $set: { status: "processing" } },
            { returnDocument: "after" }
        );
        return doc;
    } finally {
        await client.close();
    }
}


export async function markLinkDone(url) {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const col = client.db(dbName).collection(linksCollection);
        await col.updateOne({ url }, { $set: { status: "done" } });
    } finally {
        await client.close();
    }
}

export async function markLinkError(url, error) {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const col = client.db(dbName).collection(linksCollection);
        await col.updateOne({ url }, { $set: { status: "error", error: error.toString() } });
    } finally {
        await client.close();
    }
}


export async function getScrapeProgress() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const col = client.db(dbName).collection(linksCollection);

        const total = await col.countDocuments();
        const done = await col.countDocuments({ status: "done" });
        const pending = await col.countDocuments({ status: "pending" });
        const error = await col.countDocuments({ status: "error" });

        return { total, done, pending, error };
    } finally {
        await client.close();
    }
}
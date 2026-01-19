import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';
import serverless from 'serverless-http';

dotenv.config();

const app = express();
const PORT = 5000;

if (!process.env.DATABASE_URL) {
    console.error('ERROR: DATABASE_URL not found in .env file');
    process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

app.use(cors());
app.use(express.json());

// Initialize Database Tables
const initDb = async () => {
    try {
        await sql`
            CREATE TABLE IF NOT EXISTS vehicles (
                id TEXT PRIMARY KEY,
                brand TEXT,
                model TEXT,
                year INTEGER,
                plate TEXT,
                type TEXT,
                fuel TEXT,
                transmission TEXT,
                price_per_day INTEGER,
                seats INTEGER,
                mileage INTEGER,
                status TEXT,
                last_maintenance TEXT,
                description TEXT,
                features TEXT[],
                image_url TEXT,
                location TEXT
            )
        `;
        await sql`
            CREATE TABLE IF NOT EXISTS clients (
                id TEXT PRIMARY KEY,
                first_name TEXT,
                last_name TEXT,
                email TEXT,
                phone TEXT,
                address TEXT,
                license_number TEXT,
                age INTEGER,
                type TEXT
            )
        `;
        await sql`
            CREATE TABLE IF NOT EXISTS reservations (
                id TEXT PRIMARY KEY,
                client_id TEXT REFERENCES clients(id) ON DELETE CASCADE,
                vehicle_id TEXT REFERENCES vehicles(id) ON DELETE CASCADE,
                start_date TEXT,
                end_date TEXT,
                total_price INTEGER,
                status TEXT,
                pickup_location TEXT,
                destination TEXT,
                created_at TEXT
            )
        `;
        await sql`
            CREATE TABLE IF NOT EXISTS expenses (
                id TEXT PRIMARY KEY,
                description TEXT,
                amount INTEGER,
                date TEXT,
                category TEXT,
                vehicle_id TEXT REFERENCES vehicles(id) ON DELETE CASCADE
            )
        `;
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Error initializing database:', error);
    }
};

initDb();

// Helper to map DB row to camelCase
const mapVehicle = (v) => ({ ...v, pricePerDay: v.price_per_day, lastMaintenance: v.last_maintenance, imageUrl: v.image_url });
const mapClient = (c) => ({ ...c, firstName: c.first_name, lastName: c.last_name, licenseNumber: c.license_number });
const mapReservation = (r) => ({ ...r, clientId: r.client_id, vehicleId: r.vehicle_id, totalPrice: r.total_price, createdAt: r.created_at, pickupLocation: r.pickup_location });
const mapExpense = (e) => ({ ...e, vehicleId: e.vehicle_id });

// API Endpoints
app.get('/api/all', async (req, res) => {
    try {
        const vehicles = await sql`SELECT * FROM vehicles`;
        const clients = await sql`SELECT * FROM clients`;
        const reservations = await sql`SELECT * FROM reservations`;
        const expenses = await sql`SELECT * FROM expenses`;

        res.json({
            vehicles: vehicles.map(mapVehicle),
            clients: clients.map(mapClient),
            reservations: reservations.map(mapReservation),
            expenses: expenses.map(mapExpense)
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Vehicles
app.get('/api/vehicles', async (req, res) => {
    try {
        const result = await sql`SELECT * FROM vehicles`;
        res.json(result.map(mapVehicle));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/vehicles/add', async (req, res) => {
    try {
        const v = req.body;
        await sql`
            INSERT INTO vehicles (id, brand, model, year, plate, type, fuel, transmission, price_per_day, seats, mileage, status, last_maintenance, description, features, image_url, location)
            VALUES (${v.id}, ${v.brand}, ${v.model}, ${v.year}, ${v.plate}, ${v.type}, ${v.fuel}, ${v.transmission}, ${v.pricePerDay}, ${v.seats}, ${v.mileage}, ${v.status}, ${v.lastMaintenance}, ${v.description}, ${v.features}, ${v.imageUrl}, ${v.location})
        `;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/vehicles', async (req, res) => {
    // Bulk update or individual update logic would go here. 
    // Usually frontend sends the full array for saveVehicles, but with SQL it's better to update individual rows.
    // For simplicity, we'll implement update logic for the one that changed if needed, 
    // but the current frontend uses saveVehicles(allVehicles).
    // Let's implement a loop or just overwrite (not ideal for SQL but matches frontend current logic).
    try {
        const vehicles = req.body;
        for (const v of vehicles) {
            await sql`
                INSERT INTO vehicles (id, brand, model, year, plate, type, fuel, transmission, price_per_day, seats, mileage, status, last_maintenance, description, features, image_url, location)
                VALUES (${v.id}, ${v.brand}, ${v.model}, ${v.year}, ${v.plate}, ${v.type}, ${v.fuel}, ${v.transmission}, ${v.pricePerDay}, ${v.seats}, ${v.mileage}, ${v.status}, ${v.lastMaintenance}, ${v.description}, ${v.features}, ${v.imageUrl}, ${v.location})
                ON CONFLICT (id) DO UPDATE SET 
                    status = EXCLUDED.status, 
                    mileage = EXCLUDED.mileage, 
                    last_maintenance = EXCLUDED.last_maintenance,
                    brand = EXCLUDED.brand,
                    model = EXCLUDED.model,
                    year = EXCLUDED.year,
                    plate = EXCLUDED.plate,
                    type = EXCLUDED.type,
                    fuel = EXCLUDED.fuel,
                    transmission = EXCLUDED.transmission,
                    price_per_day = EXCLUDED.price_per_day,
                    seats = EXCLUDED.seats,
                    description = EXCLUDED.description,
                    features = EXCLUDED.features,
                    image_url = EXCLUDED.image_url,
                    location = EXCLUDED.location
            `;
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Clients
app.get('/api/clients', async (req, res) => {
    try {
        const result = await sql`SELECT * FROM clients`;
        res.json(result.map(mapClient));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/clients/add', async (req, res) => {
    try {
        const c = req.body;
        await sql`
            INSERT INTO clients (id, first_name, last_name, email, phone, address, license_number, age, type)
            VALUES (${c.id}, ${c.firstName}, ${c.lastName}, ${c.email}, ${c.phone}, ${c.address}, ${c.licenseNumber}, ${c.age}, ${c.type})
        `;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/clients', async (req, res) => {
    try {
        const clients = req.body;
        for (const c of clients) {
            await sql`
                INSERT INTO clients (id, first_name, last_name, email, phone, address, license_number, age, type)
                VALUES (${c.id}, ${c.firstName}, ${c.lastName}, ${c.email}, ${c.phone}, ${c.address}, ${c.licenseNumber}, ${c.age}, ${c.type})
                ON CONFLICT (id) DO UPDATE SET 
                    first_name = EXCLUDED.first_name,
                    last_name = EXCLUDED.last_name,
                    email = EXCLUDED.email,
                    phone = EXCLUDED.phone,
                    address = EXCLUDED.address,
                    license_number = EXCLUDED.license_number,
                    age = EXCLUDED.age,
                    type = EXCLUDED.type
            `;
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Reservations
app.get('/api/reservations', async (req, res) => {
    try {
        const result = await sql`SELECT * FROM reservations`;
        res.json(result.map(mapReservation));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/reservations/add', async (req, res) => {
    try {
        const r = req.body;
        await sql`
            INSERT INTO reservations (id, client_id, vehicle_id, start_date, end_date, total_price, status, pickup_location, destination, created_at)
            VALUES (${r.id}, ${r.clientId}, ${r.vehicleId}, ${r.startDate}, ${r.endDate}, ${r.totalPrice}, ${r.status}, ${r.pickupLocation}, ${r.destination}, ${r.createdAt})
        `;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/reservations', async (req, res) => {
    try {
        const reservations = req.body;
        for (const r of reservations) {
            await sql`
                INSERT INTO reservations (id, client_id, vehicle_id, start_date, end_date, total_price, status, pickup_location, destination, created_at)
                VALUES (${r.id}, ${r.clientId}, ${r.vehicleId}, ${r.startDate}, ${r.endDate}, ${r.totalPrice}, ${r.status}, ${r.pickupLocation}, ${r.destination}, ${r.createdAt})
                ON CONFLICT (id) DO UPDATE SET 
                    status = EXCLUDED.status,
                    total_price = EXCLUDED.total_price,
                    start_date = EXCLUDED.start_date,
                    end_date = EXCLUDED.end_date,
                    pickup_location = EXCLUDED.pickup_location,
                    destination = EXCLUDED.destination
            `;
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Expenses
app.get('/api/expenses', async (req, res) => {
    try {
        const result = await sql`SELECT * FROM expenses`;
        res.json(result.map(mapExpense));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/expenses/add', async (req, res) => {
    try {
        const e = req.body;
        await sql`
            INSERT INTO expenses (id, description, amount, date, category, vehicle_id)
            VALUES (${e.id}, ${e.description}, ${e.amount}, ${e.date}, ${e.category}, ${e.vehicleId})
        `;
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/expenses', async (req, res) => {
    try {
        const expenses = req.body;
        for (const e of expenses) {
            await sql`
                INSERT INTO expenses (id, description, amount, date, category, vehicle_id)
                VALUES (${e.id}, ${e.description}, ${e.amount}, ${e.date}, ${e.category}, ${e.vehicleId})
                ON CONFLICT (id) DO UPDATE SET 
                    description = EXCLUDED.description,
                    amount = EXCLUDED.amount,
                    date = EXCLUDED.date,
                    category = EXCLUDED.category,
                    vehicle_id = EXCLUDED.vehicle_id
            `;
        }
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

const serverlessHandler = serverless(app);

if (process.env.NODE_ENV !== 'production' && !process.env.NETLIFY) {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
}

export { app, serverlessHandler };

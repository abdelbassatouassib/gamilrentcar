import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'data.json');

if (!process.env.DATABASE_URL) {
    console.error('ERROR: DATABASE_URL not found in .env file');
    process.exit(1);
}

if (!fs.existsSync(DATA_FILE)) {
    console.error('ERROR: data.json not found');
    process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

const migrate = async () => {
    try {
        console.log('Reading data.json...');
        const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

        console.log('Migrating vehicles...');
        for (const v of data.vehicles) {
            await sql`
                INSERT INTO vehicles (id, brand, model, year, plate, type, fuel, transmission, price_per_day, seats, mileage, status, last_maintenance, description, features, image_url, location)
                VALUES (${v.id}, ${v.brand}, ${v.model}, ${v.year}, ${v.plate}, ${v.type}, ${v.fuel}, ${v.transmission}, ${v.pricePerDay}, ${v.seats}, ${v.mileage}, ${v.status}, ${v.lastMaintenance}, ${v.description}, ${v.features}, ${v.imageUrl}, ${v.location})
                ON CONFLICT (id) DO NOTHING
            `;
        }

        console.log('Migrating clients...');
        for (const c of data.clients) {
            await sql`
                INSERT INTO clients (id, first_name, last_name, email, phone, address, license_number, age, type)
                VALUES (${c.id}, ${c.firstName}, ${c.lastName}, ${c.email}, ${c.phone}, ${c.address}, ${c.licenseNumber}, ${c.age}, ${c.type})
                ON CONFLICT (id) DO NOTHING
            `;
        }

        console.log('Migrating reservations...');
        for (const r of data.reservations) {
            await sql`
                INSERT INTO reservations (id, client_id, vehicle_id, start_date, end_date, total_price, status, pickup_location, destination, created_at)
                VALUES (${r.id}, ${r.clientId}, ${r.vehicleId}, ${r.startDate}, ${r.endDate}, ${r.totalPrice}, ${r.status}, ${r.pickupLocation}, ${r.destination}, ${r.createdAt})
                ON CONFLICT (id) DO NOTHING
            `;
        }

        console.log('Migrating expenses...');
        for (const e of data.expenses) {
            await sql`
                INSERT INTO expenses (id, description, amount, date, category, vehicle_id)
                VALUES (${e.id}, ${e.description}, ${e.amount}, ${e.date}, ${e.category}, ${e.vehicleId})
                ON CONFLICT (id) DO NOTHING
            `;
        }

        console.log('Migration completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
    }
};

migrate();

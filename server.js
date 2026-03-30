const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const db = new sqlite3.Database('./vrms.db');

app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');

// Initialize Database Table
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS Vehicles (
        vehicle_id INTEGER PRIMARY KEY AUTOINCREMENT,
        license_plate TEXT UNIQUE NOT NULL,
        make TEXT NOT NULL,
        model TEXT NOT NULL,
        year INTEGER NOT NULL,
        color TEXT,
        daily_rate REAL NOT NULL,
        current_mileage INTEGER NOT NULL,
        vehicle_type TEXT NOT NULL,
        branch_id INTEGER NOT NULL
    )`);
});

// Routes
app.get('/', (req, res) => {
    res.render('index', { message: null, type: null });
});

// Insert Vehicle Logic
app.post('/insert-vehicle', (req, res) => {
    const { plate, make, model, year, color, rate, mileage, v_type, branch } = req.body;

    // Validation
    if (parseInt(year) < 1990) {
        return res.render('index', { message: "Error: Year must be 1990 or later.", type: "danger" });
    }

    const sql = `INSERT INTO Vehicles (license_plate, make, model, year, color, daily_rate, current_mileage, vehicle_type, branch_id) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [plate, make, model, year, color, rate, mileage, v_type, branch], function(err) {
        if (err) {
            res.render('index', { message: "Database Error: " + err.message, type: "danger" });
        } else {
            res.render('index', { message: "Vehicle added successfully!", type: "success" });
        }
    });
});

// Display Rental Agreements by Customer ID
app.get('/agreements', (req, res) => {
    const customerId = req.query.customerId;
    let agreements = [];

    if (customerId) {
        db.all("SELECT * FROM RentalAgreements WHERE customer_id = ?", [customerId], (err, rows) => {
            if (err) console.error(err.message);
            res.render('agreements', { agreements: rows, searchId: customerId });
        });
    } else {
        res.render('agreements', { agreements: [], searchId: null });
    }
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
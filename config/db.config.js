const mysql = require("mysql2")

// First connection: without database to create it
const initialDb = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Pratiksha@2001"
})

initialDb.connect((err) => {
    if (err) {
        console.error("Error connecting to MySQL:", err);
        return;
    }
    
    console.log("Connected to MySQL Server");
    
    // Create database if it doesn't exist
    initialDb.query("CREATE DATABASE IF NOT EXISTS outh_system", (err) => {
        if (err) {
            console.error("Error creating database:", err);
            return;
        }
        console.log("Database 'outh_system' created or already exists");
        
        // Close initial connection
        initialDb.end(() => {
            // Now connect to the actual database
            const db = mysql.createConnection({
                host: "localhost",
                user: "root",
                password: "Pratiksha@2001",
                database: "outh_system"
            });
            
            db.connect((err) => {
                if (err) {
                    console.error("Error connecting to outh_system database:", err);
                    return;
                }
                console.log("Connected to MySQL database 'outh_system'");
            });
            
            module.exports = db;
        });
    });
});

module.exports = initialDb;
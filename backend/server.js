const express = require("express");
const cors = require("cors");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Path to Excel file
const FILE = path.join(__dirname, "users.xlsx");

// ✅ CREATE FILE IF NOT EXISTS
if (!fs.existsSync(FILE)) {
  console.log("Creating users.xlsx file...");
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet([]); // start with empty data
  XLSX.utils.book_append_sheet(wb, ws, "Users");
  XLSX.writeFile(wb, FILE);
}

// POST /register endpoint
app.post("/register", (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.json({ success: false, message: "Username and password required" });
    }

    // Read Excel file
    const wb = XLSX.readFile(FILE);
    const ws = wb.Sheets["Users"];
    const data = XLSX.utils.sheet_to_json(ws);

    // Check if user exists
    const exists = data.find(u => u.username === username);
    if (exists) {
      return res.json({ success: false, message: "User already exists" });
    }

    // Add new user
    data.push({ username, password });

    // Write back to Excel
    const newWs = XLSX.utils.json_to_sheet(data);
    wb.Sheets["Users"] = newWs;
    XLSX.writeFile(wb, FILE);

    res.json({ success: true, message: "Registered successfully" });
  } catch (err) {
    console.error("Error handling registration:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// OPTIONAL: API to download users.xlsx
app.get("/download-users", (req, res) => {
  if (fs.existsSync(FILE)) {
    res.download(FILE, "users.xlsx");
  } else {
    res.status(404).send("File not found");
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

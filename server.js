const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(bodyParser.json());
app.use(cors());

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/medibuddy", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.log(err));

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  mobile: String,
  gender: String,
  dob: String,
  address: String,
  password: String,
});
const User = mongoose.model("User", userSchema);

// Appointment Schema
const appointmentSchema = new mongoose.Schema({
  patientName: String,
  age: Number,
  dob: String,
  address: String,
  appointmentDate: String,  // YYYY-MM-DD
  appointmentTime: String,  // HH:MM:SS
  appointment: [String],
});
const Appointment = mongoose.model("Appointment", appointmentSchema);

// Registration
app.post("/register", async (req, res) => {
  try {
    const newUser = new User(req.body);
    await newUser.save();
    res.json({ message: "User registered successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Appointment Booking
app.post("/appointment", async (req, res) => {
  try {
    let { patientName, age, dob, address, appointment, appointmentDate, appointmentTime } = req.body;

    console.log(req.body);  // 

    if (appointmentTime && appointmentTime.length === 5) {
      appointmentTime = appointmentTime + ":00";
    }

    const newAppointment = new Appointment({
      patientName, age, dob, address, appointment, appointmentDate, appointmentTime
    });

    await newAppointment.save();
    res.json({ message: "Appointment booked successfully!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Admin Schema
const adminSchema = new mongoose.Schema({
  username: String,
  password: String
});
const Admin = mongoose.model("Admin", adminSchema);

// Admin Login
app.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const admin = await Admin.findOne({ username, password });
    if(admin){ res.json({ success: true }); }
    else { res.json({ success: false }); }
  } catch(err){
    res.status(500).json({ error: err.message });
  }
});

// Fetch Appointments
app.get("/admin/appointments", async (req, res) => {
  try {
    const appointments = await Appointment.find({});
    res.json(appointments);
  } catch(err){
    res.status(500).json({ error: err.message });
  }
});

// Start Server
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});

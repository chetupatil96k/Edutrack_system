const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes")
const teacherRoutes = require("./routes/teacherRoutes")

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes


app.get("/", (req, res) => {
  res.send("EduTrack Backend is running 🚀");
});

app.use("/api/admin", adminRoutes);

app.use("/api/auth",authRoutes);
app.use("/api/teacher", teacherRoutes); // Teacher login

// backend/server.js
const studentRoutes = require("./routes/studentRoutes");

app.use("/api/student", studentRoutes);





const notificationRoutes = require("./routes/notificationRoutes");
app.use("/api/notifications", notificationRoutes);




const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));



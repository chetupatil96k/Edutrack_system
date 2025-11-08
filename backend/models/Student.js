const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  // ✅ Add password field
  password: {
    type: String,
    required: true,
  },

  personalInfo: {
    firstName: String,
    middleName: String,
    lastName: String,
    gender: String,
    dob: Date,
    nationality: String,
    category: String,
    religion: String,
  },

  contactInfo: {
    studentMobile: String,
    parentMobile: String,
    email: String,
    currentAddress: String,
    permanentAddress: String,
    emergencyContact: String,
  },

  admissionInfo: {
    admissionNumber: String,
    admissionDate: Date,
    academicYear: String,
    program: String,
    branch: String,
    yearOrSemester: String,
    admissionType: String,
    admissionQuota: String,
  },

 

 

  hostelInfo: {
    hostelRequired: Boolean,
    hostelRoomNumber: String,
    transportRequired: Boolean,
    busRoute: String,
  },

  feeInfo: {
    feeCategory: String,
    paymentMode: String,
    receiptNumber: String,
    amountPaid: Number,
    balanceDue: Number,
  },

 

  
});

// ✅ Correct export
module.exports = mongoose.model("Student", studentSchema);

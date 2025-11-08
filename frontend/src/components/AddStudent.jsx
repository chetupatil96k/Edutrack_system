import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { GraduationCap } from "lucide-react";

export default function AddStudent() {
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    // Personal Info
    firstName: "",
    middleName: "",
    lastName: "",
    gender: "",
    dob: "",
    nationality: "",
    category: "",
    religion: "",

    // Contact Info
    studentMobile: "",
    parentMobile: "",
    email: "",
    currentAddress: "",
    permanentAddress: "",
    emergencyContact: "",

    // Admission Info
    admissionNumber: "",
    admissionDate: "",
    academicYear: "",
    program: "",
    branch: "",
    yearOrSemester: "",
    admissionType: "",
    admissionQuota: "",

    // Parent Info
    fatherName: "",
    fatherOccupation: "",
    motherName: "",
    motherOccupation: "",
    guardianName: "",
    guardianMobile: "",
    parentEmail: "",
    annualIncome: "",

    // Hostel Info
    hostelRequired: false,
    hostelRoomNumber: "",
    transportRequired: false,
    busRoute: "",

    // Fee Info
    feeCategory: "",
    paymentMode: "",
    receiptNumber: "",
    amountPaid: "",
    balanceDue: "",

    // System Info
    rollNumber: "",
    registrationNumber: "",
    portalEmail: "",

    electiveSubjects: "",
    extracurricularPreferences: "",
  });

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.firstName || !formData.email || !formData.branch) {
      toast.error("⚠️ Please fill all required fields.");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      toast.error("⚠️ Invalid email address.");
      return;
    }

    const payload = {
      personalInfo: {
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        gender: formData.gender,
        dob: formData.dob,
        nationality: formData.nationality,
        category: formData.category,
        religion: formData.religion,
      },
      contactInfo: {
        studentMobile: formData.studentMobile,
        parentMobile: formData.parentMobile,
        email: formData.email,
        currentAddress: formData.currentAddress,
        permanentAddress: formData.permanentAddress,
        emergencyContact: formData.emergencyContact,
      },
      admissionInfo: {
        admissionNumber: formData.admissionNumber,
        admissionDate: formData.admissionDate,
        academicYear: formData.academicYear,
        program: formData.program,
        branch: formData.branch,
        yearOrSemester: formData.yearOrSemester,
        admissionType: formData.admissionType,
        admissionQuota: formData.admissionQuota,
      },
      parentInfo: {
        fatherName: formData.fatherName,
        fatherOccupation: formData.fatherOccupation,
        motherName: formData.motherName,
        motherOccupation: formData.motherOccupation,
        guardianName: formData.guardianName,
        guardianMobile: formData.guardianMobile,
        parentEmail: formData.parentEmail,
        annualIncome: formData.annualIncome,
      },
      hostelInfo: {
        hostelRequired: formData.hostelRequired,
        hostelRoomNumber: formData.hostelRoomNumber,
        transportRequired: formData.transportRequired,
        busRoute: formData.busRoute,
      },
      feeInfo: {
        feeCategory: formData.feeCategory,
        paymentMode: formData.paymentMode,
        receiptNumber: formData.receiptNumber,
        amountPaid: Number(formData.amountPaid),
        balanceDue: Number(formData.balanceDue),
      },
      systemInfo: {
        rollNumber: formData.rollNumber,
        registrationNumber: formData.registrationNumber,
        portalEmail: formData.portalEmail,
      },
      electiveSubjects: formData.electiveSubjects
        ? formData.electiveSubjects.split(",").map((s) => s.trim())
        : [],
      extracurricularPreferences: formData.extracurricularPreferences
        ? formData.extracurricularPreferences.split(",").map((s) => s.trim())
        : [],
    };

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      await axios.post(`${API_URL}/api/admin/students`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("✅ Student added successfully! Credentials sent to email.");

      setFormData({
        ...formData,
        firstName: "",
        middleName: "",
        lastName: "",
        gender: "",
        dob: "",
        nationality: "",
        category: "",
        religion: "",
        studentMobile: "",
        parentMobile: "",
        email: "",
        currentAddress: "",
        permanentAddress: "",
        emergencyContact: "",
        admissionNumber: "",
        admissionDate: "",
        academicYear: "",
        program: "",
        branch: "",
        yearOrSemester: "",
        admissionType: "",
        admissionQuota: "",
        fatherName: "",
        fatherOccupation: "",
        motherName: "",
        motherOccupation: "",
        guardianName: "",
        guardianMobile: "",
        parentEmail: "",
        annualIncome: "",
        hostelRequired: false,
        hostelRoomNumber: "",
        transportRequired: false,
        busRoute: "",
        feeCategory: "",
        paymentMode: "",
        receiptNumber: "",
        amountPaid: "",
        balanceDue: "",
        rollNumber: "",
        registrationNumber: "",
        portalEmail: "",
        electiveSubjects: "",
        extracurricularPreferences: "",
      });
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "❌ Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-br from-blue-50 to-indigo-100 p-8 rounded-2xl shadow-xl max-w-5xl mx-auto mt-10 border border-blue-100"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <div className="bg-blue-600 text-white p-3 rounded-full inline-block">
          <GraduationCap size={28} />
        </div>
        <h2 className="text-2xl font-extrabold text-blue-700 mt-3">
          Add New Student
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Fill details to register student — login credentials will be emailed automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Section title="Personal Information">
          <Grid>
            <InputField name="firstName" label="First Name" value={formData.firstName} onChange={handleChange} />
            <InputField name="middleName" label="Middle Name" value={formData.middleName} onChange={handleChange} />
            <InputField name="lastName" label="Last Name" value={formData.lastName} onChange={handleChange} />
            <SelectField name="gender" label="Gender" value={formData.gender} options={["Male","Female","Other"]} onChange={handleChange} />
            <InputField name="dob" label="Date of Birth" type="date" value={formData.dob} onChange={handleChange} />
            <SelectField name="nationality" label="Nationality" value={formData.nationality} options={["Indian","NRI","Other"]} onChange={handleChange} />
            <SelectField name="category" label="Category" value={formData.category} options={["Open","OBC","SC","ST","NT","EWS","Other"]} onChange={handleChange} />
            <InputField name="religion" label="Religion" value={formData.religion} onChange={handleChange} />
          </Grid>
        </Section>

        <Section title="Contact Information">
          <Grid>
            <InputField name="studentMobile" label="Student Mobile" value={formData.studentMobile} onChange={handleChange} />
            <InputField name="parentMobile" label="Parent Mobile" value={formData.parentMobile} onChange={handleChange} />
            <InputField name="email" label="Email" type="email" value={formData.email} onChange={handleChange} />
            <InputField name="currentAddress" label="Current Address" value={formData.currentAddress} onChange={handleChange} />
            <InputField name="permanentAddress" label="Permanent Address" value={formData.permanentAddress} onChange={handleChange} />
            <InputField name="emergencyContact" label="Emergency Contact" value={formData.emergencyContact} onChange={handleChange} />
          </Grid>
        </Section>

        <Section title="Admission Information">
          <Grid>
            <InputField name="admissionNumber" label="Admission Number" value={formData.admissionNumber} onChange={handleChange} />
            <InputField name="admissionDate" label="Admission Date" type="date" value={formData.admissionDate} onChange={handleChange} />
            <InputField name="academicYear" label="Academic Year" value={formData.academicYear} onChange={handleChange} />
            <SelectField name="program" label="Program" value={formData.program} options={["B.E","B.Tech","M.Tech","Diploma","PhD"]} onChange={handleChange} />
            <SelectField
              name="branch"
              label="Branch"
              value={formData.branch}
              options={[
                "Computer Engineering",
                "Information Technology",
                "Electronics & Telecommunication",
                "Mechanical Engineering",
                "Civil Engineering",
                "Electrical Engineering",
                "AIDS (AI & Data Science)",
                "AIML (AI & Machine Learning)",
                "Instrumentation Engineering",
              ]}
              onChange={handleChange}
            />
            <SelectField
              name="yearOrSemester"
              label="Year / Semester"
              value={formData.yearOrSemester}
              options={[
                "FE - Sem 1",
                "FE - Sem 2",
                "SE - Sem 3",
                "SE - Sem 4",
                "TE - Sem 5",
                "TE - Sem 6",
                "BE - Sem 7",
                "BE - Sem 8",
              ]}
              onChange={handleChange}
            />
            <SelectField name="admissionType" label="Admission Type" value={formData.admissionType} options={["Regular","Lateral Entry","Transfer"]} onChange={handleChange} />
            <InputField name="admissionQuota" label="Admission Quota" value={formData.admissionQuota} onChange={handleChange} />
          </Grid>
        </Section>

        <Section title="Fee Information">
          <Grid>
            <SelectField name="feeCategory" label="Fee Category" value={formData.feeCategory} options={["General","SC/ST","OBC","TFWS","Management","EWS"]} onChange={handleChange} />
            <SelectField name="paymentMode" label="Payment Mode" value={formData.paymentMode} options={["Cash","Online","Cheque","DD","UPI","Bank Transfer"]} onChange={handleChange} />
            <InputField name="receiptNumber" label="Receipt Number" value={formData.receiptNumber} onChange={handleChange} />
            <InputField name="amountPaid" label="Amount Paid" type="number" value={formData.amountPaid} onChange={handleChange} />
            <InputField name="balanceDue" label="Balance Due" type="number" value={formData.balanceDue} onChange={handleChange} />
          </Grid>
        </Section>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className={`w-full ${loading ? "bg-blue-400" : "bg-blue-600 hover:bg-blue-700"} text-white py-3 rounded-xl font-semibold shadow-lg transition`}
        >
          {loading ? "Saving..." : "Save Student"}
        </motion.button>
      </form>
    </motion.div>
  );
}

/* ---------- Subcomponents ---------- */
function Section({ title, children }) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-blue-700 mb-3 border-b pb-1">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Grid({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-3 gap-5">{children}</div>;
}

function InputField({ label, name, type = "text", value, onChange }) {
  return (
    <div>
      <label className="block text-gray-700 font-semibold mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={`Enter ${label.toLowerCase()}`}
        className="w-full border-2 border-blue-200 rounded-xl px-3 py-2 outline-none bg-white focus:ring-2 focus:ring-blue-300 transition"
      />
    </div>
  );
}

function SelectField({ label, name, value, options, onChange }) {
  return (
    <div>
      <label className="block text-gray-700 font-semibold mb-1">{label}</label>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full border-2 border-blue-200 rounded-xl px-3 py-2 outline-none bg-white focus:ring-2 focus:ring-blue-300 transition"
      >
        <option value="">Select</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}

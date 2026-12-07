const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
    PatientID: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    PatientName: {
        type: String,
        required: true,
        trim: true
    },
    Age: {
        type: Number,
        required: true,
        min: 0,
        max: 120
    },
    Gender: {
        type: String,
        required: true,
        enum: ["Male", "Female"]
    },
    City: {
        type: String,
        required: true
    },
    Department: {
        type: String,
        required: true
    },
    AdmissionDate: {
        type: Date,
        required: true
    },
    Diagnosis: {
        type: String,
        required: true
    },
    DoctorAssigned: {
        type: String,
        required: true
    },
    Status: {
        type: String,
        required: true,
        enum: [
            "Admitted",
            "Discharged",
            "Under Treatment"
        ]
    },
    LengthOfStay: {
        type: Number,
        required: true,
        min: 0
    },
    TreatmentCost: {
        type: Number,
        required: true,
        min: 0
    }
}, {
    collection: "hospital"
});

module.exports = mongoose.model(
    "Patient", patientSchema
);
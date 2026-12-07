
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const Patient = require("./Patient");
const connectDB = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Home endpoint
app.get("/", (req, res) => {
    res.send("Hospital REST API is running");
});

// Retrieve first 10 patient records
app.get("/api/patients", async (req, res, next) => {
    try {
        const patients = await Patient.find().limit(10);
        res.json(patients);
    } catch (error) {
        next(error);
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    if (err.code === 11000) {
        return res.status(409).json({
            message: "Patient ID already exists"
        });
    }

    if (err.name === "ValidationError" ||
        err.name === "CastError") {
        return res.status(400).json({
            message: err.message
        });
    }

    console.error(err);

    res.status(500).json({
        message: "Internal server error"
    });
});

// Task 1.5 - Add a new patient
app.post("/api/patients/add", async (req, res, next) => {
    try {
        const patient = await Patient.create(req.body);

        res.status(201).json({
            message: "Patient added successfully",
            patient: patient
        });

    } catch (error) {
        next(error);
    }
});

// Task 1.6 - Update patient by PatientID

app.post("/api/patients/update/:id", async (req, res, next) => {
    try {
        const fields = [
            "PatientName",
            "Age",
            "Gender",
            "City",
            "Department",
            "AdmissionDate",
            "Diagnosis",
            "DoctorAssigned",
            "Status",
            "LengthOfStay",
            "TreatmentCost"
        ];

        const updates = {};

        fields.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const patient = await Patient.findOneAndUpdate(
            { PatientID: req.params.id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!patient) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        res.status(200).json({
            message: "Patient updated successfully",
            patient: patient
        });

    } catch (error) {
        next(error);
    }
});

// Task 1.7 - Delete patient by City and Status

app.post("/api/patients/delete", async (req, res, next) => {
    try {
        const { City, Status } = req.body;

        if (typeof City !== "string" ||
            !City.trim() ||
            !["Admitted", "Discharged",
              "Under Treatment"].includes(Status)) {
            return res.status(400).json({
                message: "Valid City and Status are required"
            });
        }

        const result = await Patient.deleteOne({
            City: City.trim(),
            Status: Status
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "No matching patient found"
            });
        }

        res.status(200).json({
            message: "Patient deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (error) {
        next(error);
    }
});

// Task 1.8 - Department statistics

app.get("/api/departments/stats", async (req, res, next) => {
    try {
        const { department } = req.query;

        if (typeof department !== "string" ||
            !department.trim()) {
            return res.status(400).json({
                message: "Department is required"
            });
        }

        const result = await Patient.aggregate([
            {
                $match: {
                    Department: department.trim()
                }
            },
            {
                $group: {
                    _id: "$Department",
                    TotalTreatmentCost: {
                        $sum: "$TreatmentCost"
                    },
                    AverageLengthOfStay: {
                        $avg: "$LengthOfStay"
                    }
                }
            }
        ]);

        res.status(200).json(result);

    } catch (error) {
        next(error);
    }
});

// Task 1.9 - Patients by Length of Stay

app.get("/api/patients/lengthofstay", async (req, res, next) => {
    try {
        const { department, days } = req.query;
        const minDays = Number(days);

        if (
            typeof department !== "string" ||
            !department.trim() ||
            typeof days !== "string" ||
            !days.trim() ||
            !Number.isFinite(minDays) ||
            minDays < 0
        ) {
            return res.status(400).json({
                message: "Valid department and days are required"
            });
        }

        const patients = await Patient.find({
            Department: department.trim(),
            LengthOfStay: { $gt: minDays }
        })
        .sort({ _id: 1 })
        .limit(10);

        res.status(200).json(patients);

    } catch (error) {
        next(error);
    }
});

// Task 1.10 - Average Treatment Cost

app.get("/api/patients/averagecost", async (req, res, next) => {
    try {
        const { department, cost } = req.query;
        const minCost = Number(cost);

        if (
            typeof department !== "string" ||
            !department.trim() ||
            typeof cost !== "string" ||
            !cost.trim() ||
            !Number.isFinite(minCost) ||
            minCost < 0
        ) {
            return res.status(400).json({
                message: "Valid department and cost are required"
            });
        }

        const result = await Patient.aggregate([
            {
                $match: {
                    Department: department.trim()
                }
            },
            {
                $group: {
                    _id: "$Department",
                    AverageTreatmentCost: {
                        $avg: "$TreatmentCost"
                    },
                    patients: {
                        $push: "$$ROOT"
                    }
                }
            },
            {
                $match: {
                    AverageTreatmentCost: {
                        $gt: minCost
                    }
                }
            },
            {
                $unwind: "$patients"
            },
            {
                $replaceRoot: {
                    newRoot: "$patients"
                }
            }
        ]);

        res.status(200).json(result);

    } catch (error) {
        next(error);
    }
});

// Task 1.11 - Department Summary

app.get("/api/departments/summary", async (req, res, next) => {
    try {
        const result = await Patient.aggregate([
            {
                $group: {
                    _id: "$Department",
                    NumberOfPatients: {
                        $sum: 1
                    },
                    AverageLengthOfStay: {
                        $avg: "$LengthOfStay"
                    },
                    TotalTreatmentCost: {
                        $sum: "$TreatmentCost"
                    }
                }
            },
            {
                $sort: {
                    _id: 1
                }
            }
        ]);

        res.status(200).json(result);

    } catch (error) {
        next(error);
    }
});
// Retrieve all unique department names

app.get("/api/departments", async (req, res, next) => {
    try {
        const departments = await Patient.distinct("Department");
        res.json(departments.sort());
    } catch (error) {
        next(error);
    }
});


// Start server
const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error(error);
        process.exit(1);
    });

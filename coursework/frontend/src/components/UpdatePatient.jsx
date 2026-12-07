
import { useState } from 'react';
import axios from 'axios';

// Task 2.2 - Update Patient Form

const initialState = {
    PatientID: '',
    PatientName: '',
    Age: '',
    Gender: '',
    City: '',
    Department: '',
    AdmissionDate: '',
    Diagnosis: '',
    DoctorAssigned: '',
    Status: '',
    LengthOfStay: '',
    TreatmentCost: ''
};

function UpdatePatient() {
    const [patient, setPatient] = useState(initialState);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setPatient({
            ...patient,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        try {
            const response = await axios.post(
    `/api/patients/update/${encodeURIComponent(patient.PatientID)}`,
                {
                    ...patient,
                    Age: Number(patient.Age),
                    LengthOfStay: Number(patient.LengthOfStay),
                    TreatmentCost: Number(patient.TreatmentCost)
                }
            );

            setMessage(
                response.data.message ||
                'Patient updated successfully'
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update patient'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Update Patient</h2>

            <p>Enter the PatientID and updated patient details.</p>

            <form onSubmit={handleSubmit}>
                {Object.keys(initialState).map((field) => (
                    <div className="form-group" key={field}>
                        <label htmlFor={`update-${field}`}>
                            {field}
                        </label>

                        {field === 'Gender' || field === 'Status' ? (
                            <select
                                id={`update-${field}`}
                                name={field}
                                value={patient[field]}
                                onChange={handleChange}
                                required
                            >
                                <option value="">
                                    Select {field}
                                </option>

                                {(field === 'Gender'
                                    ? ['Male', 'Female']
                                    : ['Admitted', 'Discharged', 'Under Treatment']
                                ).map(option => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                id={`update-${field}`}
                                name={field}
                                type={
                                    field === 'AdmissionDate'
                                        ? 'date'
                                        : ['Age', 'LengthOfStay', 'TreatmentCost']
                                            .includes(field)
                                            ? 'number'
                                            : 'text'
                                }
                                value={patient[field]}
                                onChange={handleChange}
                                min={['Age', 'LengthOfStay', 'TreatmentCost']
                                    .includes(field) ? 0 : undefined}
                                step={field === 'TreatmentCost' ? '0.01' : undefined}
                                required
                            />
                        )}
                    </div>
                ))}

                <button type="submit" disabled={loading}>
                    {loading ? 'Updating Patient...' : 'Update Patient'}
                </button>
            </form>

            {message && (
                <p className="success" role="status">{message}</p>
            )}

            {error && (
                <p className="error" role="alert">{error}</p>
            )}
        </div>
    );
}

export default UpdatePatient;

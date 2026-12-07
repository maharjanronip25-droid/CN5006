
import { useState, useEffect } from 'react';
import axios from 'axios';

// Task 2.5 - Length of Stay Query

function LengthOfStay() {
    const [departments, setDepartments] = useState([]);
    const [department, setDepartment] = useState('');
    const [days, setDays] = useState('');
    const [patients, setPatients] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const fields = [
        'PatientID',
        'PatientName',
        'Age',
        'Gender',
        'City',
        'Department',
        'AdmissionDate',
        'Diagnosis',
        'DoctorAssigned',
        'Status',
        'LengthOfStay',
        'TreatmentCost'
    ];

    // Retrieve all departments from MongoDB

    useEffect(() => {
        axios.get('/api/departments')
            .then(response => {
                setDepartments(response.data);
            })
            .catch(() => {
                setError('Unable to load departments');
            });
    }, []);

    // Search patient records

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setPatients([]);
        setSearched(false);

        if (
            !department ||
            days === '' ||
            !Number.isInteger(Number(days)) ||
            Number(days) < 0
        ) {
            setError('Enter a department and valid number of days');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.get(
                '/api/patients/lengthofstay',
                {
                    params: {
                        department: department,
                        days: Number(days)
                    }
                }
            );

            setPatients(response.data);
            setSearched(true);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to retrieve patient records'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Length of Stay Query</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="stay-department">
                        Department
                    </label>

                    <select
                        id="stay-department"
                        value={department}
                        onChange={(e) =>
                            setDepartment(e.target.value)
                        }
                        required
                    >
                        <option value="">
                            Select Department
                        </option>

                        {departments.map(name => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="stay-days">
                        Length of Stay Greater Than (Days)
                    </label>

                    <input
                        id="stay-days"
                        type="number"
                        min="0"
                        step="1"
                        value={days}
                        onChange={(e) =>
                            setDays(e.target.value)
                        }
                        placeholder="Enter number of days"
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Searching...' : 'Search Patients'}
                </button>
            </form>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {searched && (
                <div className="stats-result">
                    <h3>Search Results</h3>

                    <p>Total records: {patients.length}</p>

                    {patients.length === 0 ? (
                        <p>No matching patients found.</p>
                    ) : (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    {fields.map(field => (
                                        <th key={field}>
                                            {field}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {patients.map(patient => (
                                    <tr key={patient._id}>
                                        {fields.map(field => (
                                            <td key={field}>
                                                {field === 'TreatmentCost'
                                                    ? Number(patient[field])
                                                        .toLocaleString('en-GB', {
                                                            style: 'currency',
                                                            currency: 'GBP'
                                                        })
                                                    : patient[field]}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

export default LengthOfStay;

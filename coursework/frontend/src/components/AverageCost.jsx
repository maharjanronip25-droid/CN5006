
import { useState, useEffect } from 'react';
import axios from 'axios';

// Task 2.6 - Average Treatment Cost Query

function AverageCost() {
    const [departments, setDepartments] = useState([]);
    const [department, setDepartment] = useState('');
    const [cost, setCost] = useState('');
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

    // Load all department names

    useEffect(() => {
        axios.get('/api/departments')
            .then(response => {
                setDepartments(response.data);
            })
            .catch(() => {
                setError('Unable to load departments');
            });
    }, []);

    // Retrieve patient records

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setPatients([]);
        setSearched(false);

        if (
            !department ||
            cost.trim() === '' ||
            !Number.isFinite(Number(cost)) ||
            Number(cost) < 0
        ) {
            setError('Enter a valid department and treatment cost');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.get(
                '/api/patients/averagecost',
                {
                    params: {
                        department: department,
                        cost: Number(cost)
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

    const averageCost = patients.length > 0
        ? patients.reduce(
            (total, patient) =>
                total + Number(patient.TreatmentCost), 0
          ) / patients.length
        : 0;

    const formatCurrency = (value) =>
        Number(value).toLocaleString('en-GB', {
            style: 'currency',
            currency: 'GBP'
        });

    return (
        <div className="form-container">
            <h2>Average Treatment Cost Query</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="cost-department">
                        Department
                    </label>

                    <select
                        id="cost-department"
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
                    <label htmlFor="average-cost">
                        Average Treatment Cost Greater Than (£)
                    </label>

                    <input
                        id="average-cost"
                        type="number"
                        min="0"
                        step="0.01"
                        value={cost}
                        onChange={(e) =>
                            setCost(e.target.value)
                        }
                        placeholder="Enter treatment cost"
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
                        <p>
                            No matching patients found.
                        </p>
                    ) : (
                        <>
                            <p>
                                Average Treatment Cost:
                                {' '}
                                {formatCurrency(averageCost)}
                            </p>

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
                                                        ? formatCurrency(
                                                            patient[field]
                                                          )
                                                        : patient[field]}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

export default AverageCost;

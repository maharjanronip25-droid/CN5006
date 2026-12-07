
import { useState } from 'react';
import axios from 'axios';

// Task 2.7 - Department Summary Table

function DepartmentSummary() {
    const [departments, setDepartments] = useState([]);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    // Retrieve department summary from the REST API

    const getSummary = async () => {
        setError('');
        setLoading(true);
        setSearched(false);
        setDepartments([]);

        try {
            const response = await axios.get(
                '/api/departments/summary'
            );

            setDepartments(response.data);
            setSearched(true);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to retrieve department summary'
            );
        } finally {
            setLoading(false);
        }
    };

    // Calculate total number of patients

    const totalPatients = departments.reduce(
        (total, department) =>
            total + department.NumberOfPatients, 0
    );

    // Format treatment cost in British pounds

    const formatCurrency = (value) =>
        Number(value).toLocaleString('en-GB', {
            style: 'currency',
            currency: 'GBP'
        });

    return (
        <div className="form-container">
            <h2>Department Summary</h2>

            <button
                type="button"
                onClick={getSummary}
                disabled={loading}
            >
                {loading
                    ? 'Loading...'
                    : 'Get Department Summary'}
            </button>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {searched && (
                <div className="stats-result">
                    <h3>Department Summary Results</h3>

                    <p>
                        Total departments: {departments.length}
                    </p>

                    <p>
                        Total patients: {totalPatients}
                    </p>

                    {departments.length === 0 ? (
                        <p>No department records found.</p>
                    ) : (
                        <table className="stats-table">
                            <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Number of Patients</th>
                                    <th>Average Length of Stay</th>
                                    <th>Total Treatment Cost</th>
                                </tr>
                            </thead>

                            <tbody>
                                {departments.map(department => (
                                    <tr key={department._id}>
                                        <td>
                                            {department._id}
                                        </td>

                                        <td>
                                            {department.NumberOfPatients}
                                        </td>

                                        <td>
                                            {Number(
                                                department.AverageLengthOfStay
                                            ).toFixed(2)} days
                                        </td>

                                        <td>
                                            {formatCurrency(
                                                department.TotalTreatmentCost
                                            )}
                                        </td>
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

export default DepartmentSummary;

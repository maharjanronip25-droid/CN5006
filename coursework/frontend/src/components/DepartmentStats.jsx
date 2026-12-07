
import { useState } from 'react';
import axios from 'axios';

// Task 2.3 - Department Statistics

function DepartmentStats() {
    const [department, setDepartment] = useState('');
    const [stats, setStats] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setStats(null);

        if (!department.trim()) {
            setError('Please enter a department');
            return;
        }

        setLoading(true);

        try {
            const response = await axios.get(
                '/api/departments/stats',
                {
                    params: {
                        department: department.trim()
                    }
                }
            );

            if (response.data.length > 0) {
                setStats(response.data[0]);
            } else {
                setError('No records found for this department');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to retrieve department statistics'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Department Statistics</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="stats-department">
                        Department
                    </label>

                    <input
                        id="stats-department"
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="Enter department name"
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? 'Loading...' : 'Get Statistics'}
                </button>
            </form>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {stats && (
                <div className="stats-result" role="status">
                    <h3>Results for {stats._id}</h3>

                    <table className="stats-table">
                        <thead>
                            <tr>
                                <th>Department</th>
                                <th>Total Treatment Cost</th>
                                <th>Average Length of Stay</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>{stats._id}</td>
                                <td>
                                    {Number(stats.TotalTreatmentCost)
                                        .toLocaleString('en-GB', {
                                            style: 'currency',
                                            currency: 'GBP'
                                        })}
                                </td>
                                <td>
                                    {Number(stats.AverageLengthOfStay)
                                        .toFixed(2)} days
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default DepartmentStats;


import { useState } from 'react';
import axios from 'axios';

// Task 2.4 - Delete Patient by City and Status

function DeletePatient() {
    const [city, setCity] = useState('');
    const [status, setStatus] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (!city.trim() || !status) {
            setError('City and Status are required');
            return;
        }

        const confirmed = window.confirm(
            `Delete a patient from ${city} with status ${status}?`
        );

        if (!confirmed) {
            return;
        }

        setLoading(true);

        try {
            const response = await axios.post(
                '/api/patients/delete',
                {
                    City: city.trim(),
                    Status: status
                }
            );

            setMessage(
                response.data.message ||
                'Delete request completed'
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to delete patient'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-container">
            <h2>Delete Patient</h2>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="delete-city">
                        City
                    </label>

                    <input
                        id="delete-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Enter city"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="delete-status">
                        Status
                    </label>

                    <select
                        id="delete-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        required
                    >
                        <option value="">Select Status</option>
                        <option value="Admitted">Admitted</option>
                        <option value="Discharged">Discharged</option>
                        <option value="Under Treatment">
                            Under Treatment
                        </option>
                    </select>
                </div>

                <button
                    type="submit"
                    className="delete-button"
                    disabled={loading}
                >
                    {loading ? 'Deleting...' : 'Delete Patient'}
                </button>
            </form>

            {message && (
                <p className="success" role="status">
                    {message}
                </p>
            )}

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

export default DeletePatient;

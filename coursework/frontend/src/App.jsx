
import {
    BrowserRouter,
    Routes,
    Route,
    NavLink,
    Navigate
} from 'react-router-dom';

import AddPatient from './components/AddPatient';
import UpdatePatient from './components/UpdatePatient';
import DepartmentStats from './components/DepartmentStats';
import DeletePatient from './components/DeletePatient';
import LengthOfStay from './components/LengthOfStay';
import AverageCost from './components/AverageCost';
import DepartmentSummary from './components/DepartmentSummary';

import './App.css';

// Task 2.8 - React Router Application

function App() {
    return (
        <BrowserRouter>
            <div className="app">

                <header>
                    <h1>Hospital Management System</h1>
                    <p>
                        UEL CN5006 - Web and Mobile Application Development
                    </p>
                </header>

                <nav className="navigation">
                    <NavLink to="/add">Add Patient</NavLink>

                    <NavLink to="/update">Update Patient</NavLink>

                    <NavLink to="/statistics">
                        Department Statistics
                    </NavLink>

                    <NavLink to="/delete">Delete Patient</NavLink>

                    <NavLink to="/lengthofstay">
                        Length of Stay
                    </NavLink>

                    <NavLink to="/averagecost">
                        Average Treatment Cost
                    </NavLink>

                    <NavLink to="/summary">
                        Department Summary
                    </NavLink>
                </nav>

                <main>
                    <Routes>
                        <Route path="/" element={<Navigate to="/add" replace />} />

                        <Route path="/add" element={<AddPatient />} />

                        <Route path="/update" element={<UpdatePatient />} />

                        <Route path="/statistics" element={<DepartmentStats />} />

                        <Route path="/delete" element={<DeletePatient />} />

                        <Route path="/lengthofstay" element={<LengthOfStay />} />

                        <Route path="/averagecost" element={<AverageCost />} />

                        <Route path="/summary" element={<DepartmentSummary />} />

                        <Route path="*" element={<h2>Page not found</h2>} />
                    </Routes>
                </main>

                <footer className="footer">
                    <p>
                        Hospital Management System | UEL CN5006 Coursework
                    </p>
                </footer>

            </div>
        </BrowserRouter>
    );
}

export default App;

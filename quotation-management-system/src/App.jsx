import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateQuotation from './pages/CreateQuotation';
import ViewQuotations from './pages/ViewQuotations';
import QuotationDetails from './pages/QuotationDetails';
import EditQuotation from './pages/EditQuotation';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* Create Quotation */}
        <Route
          path="/create-quotation"
          element={<CreateQuotation />}
        />

        {/* View Quotations */}
        <Route
          path="/quotations"
          element={<ViewQuotations />}
        />

        {/* Quotation Details */}
        <Route
          path="/quotations/:id"
          element={<QuotationDetails />}
        />

        {/* Edit Quotation */}
        <Route
          path="/quotations/:id/edit"
          element={<EditQuotation />}
        />

        {/* Default */}
        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

        {/* Unknown URL */}
        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
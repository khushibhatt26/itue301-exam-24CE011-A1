import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AgentPanel = () => {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="container">
      <div className="card">
        <h2>Agent Panel – Parcel Status Updates</h2>
        <p>Placeholder for agent parcel status update controls.</p>
      </div>
    </div>
  );
};

export default AgentPanel;

import React from 'react';
import MasterCrudPage from '../components/MasterCrudPage';

const ConsultationServicesPage = () => {
  const columns = [
    { key: 'name', label: 'Service Name', required: true, placeholder: 'e.g. Initial Consultation' },
    { key: 'default_price', label: 'Price (₹)', type: 'number', required: true, defaultValue: 0, placeholder: 'e.g. 500' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'e.g. Standard first-time visit' }
  ];

  return (
    <MasterCrudPage 
      entity="consultation-services" 
      title="Consultation Services" 
      columns={columns} 
    />
  );
};

export default ConsultationServicesPage;

import React from 'react';
import MasterCrudPage from '../components/MasterCrudPage';

const LabTestsPage = () => {
  const columns = [
    { key: 'name', label: 'Test Name', required: true, placeholder: 'e.g. Complete Blood Count' },
    { key: 'code', label: 'Code', required: true, placeholder: 'e.g. CBC' },
    { key: 'default_price', label: 'Price (₹)', type: 'number', required: true, defaultValue: 0, placeholder: 'e.g. 500' },
    { key: 'sample_type', label: 'Sample Type', placeholder: 'e.g. Blood, Urine' },
    { key: 'turnaround_time', label: 'Turnaround Time', placeholder: 'e.g. 24 Hours' }
  ];

  return (
    <MasterCrudPage 
      entity="lab-tests" 
      title="Lab Tests" 
      columns={columns} 
    />
  );
};

export default LabTestsPage;

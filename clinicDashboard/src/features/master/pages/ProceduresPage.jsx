import React from 'react';
import MasterCrudPage from '../components/MasterCrudPage';

const ProceduresPage = () => {
  const columns = [
    { key: 'name', label: 'Procedure Name', required: true, placeholder: 'e.g. ECG' },
    { key: 'default_price', label: 'Price (₹)', type: 'number', required: true, defaultValue: 0, placeholder: 'e.g. 1000' },
    { key: 'description', label: 'Description', type: 'textarea', placeholder: 'e.g. Electrocardiogram test' }
  ];

  return (
    <MasterCrudPage 
      entity="procedures" 
      title="Procedures" 
      columns={columns} 
    />
  );
};

export default ProceduresPage;

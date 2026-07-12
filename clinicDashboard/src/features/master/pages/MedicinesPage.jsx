import React from 'react';
import MasterCrudPage from '../components/MasterCrudPage';

const MedicinesPage = () => {
  const columns = [
    { key: 'name', label: 'Medicine Name', required: true },
    { key: 'generic_name', label: 'Generic Name' },
    { key: 'strength', label: 'Strength' },
    { key: 'manufacturer_name', label: 'Manufacturer' },
    { key: 'default_price', label: 'Price (₹)', type: 'number', required: true, defaultValue: 0 },
    { key: 'stock', label: 'Stock', type: 'number', defaultValue: 0 }
  ];

  return (
    <MasterCrudPage 
      entity="medicines" 
      title="Medicines" 
      columns={columns} 
    />
  );
};

export default MedicinesPage;

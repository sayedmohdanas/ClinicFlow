import React, { useState } from 'react';
import { PatientSearch } from './PatientSearch';
import { QuickCreatePatientForm } from './QuickCreatePatientForm';

/**
 * A unified context-agnostic component for selecting or creating a patient.
 * Replaces separate logic across Walk-in, Appointment, and Billing.
 *
 * @param {function} onSelect - Callback when a patient is selected or created: (patient) => void
 * @param {string} placeholder - Custom placeholder for the search input
 */
export const PatientSearchOrCreate = ({ onSelect, placeholder = "Search patient to continue..." }) => {
  const [isCreating, setIsCreating] = useState(false);

  if (isCreating) {
    return (
      <QuickCreatePatientForm
        onSuccess={(newPatient) => {
          setIsCreating(false);
          onSelect(newPatient);
        }}
        onCancel={() => setIsCreating(false)}
      />
    );
  }

  return (
    <PatientSearch
      placeholder={placeholder}
      onSelect={(patient) => onSelect(patient)}
      onAddNew={() => setIsCreating(true)}
    />
  );
};

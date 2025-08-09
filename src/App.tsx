import React, { useState, createContext, useContext, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
} from '@mui/material';
import { v4 as uuidv4 } from 'uuid';
import FormBuilder from './components/FormBuilder';
import FormPreview from './components/FormPreview';
import MyForms from './components/MyForms';
import type { FormConfig, FormContextType, Field } from './types';


export const FormContext = createContext<FormContextType | undefined>(undefined);

export const useFormContext = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
};


const FormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentForm, setCurrentForm] = useState<FormConfig>({ id: uuidv4(), name: '', fields: [] });
  const [savedForms, setSavedForms] = useState<FormConfig[]>([]);

  // Load saved forms from localStorage on initial render
  useEffect(() => {
    try {
      const storedForms = localStorage.getItem('forms');
      if (storedForms) {
        setSavedForms(JSON.parse(storedForms));
      }
    } catch (error) {
      console.error('Failed to load forms from localStorage', error);
    }
  }, []);

 // localstorage
  useEffect(() => {
    try {
      localStorage.setItem('forms', JSON.stringify(savedForms));
    } catch (error) {
      console.error('Failed to save forms to localStorage', error);
    }
  }, [savedForms]);

  const updateField = (fieldId: string, newField: Field) => {
    setCurrentForm((prevForm) => ({
      ...prevForm,
      fields: prevForm.fields.map((field) => (field.id === fieldId ? newField : field)),
    }));
  };

  const deleteField = (fieldId: string) => {
    setCurrentForm((prevForm) => ({
      ...prevForm,
      fields: prevForm.fields.filter((field) => field.id !== fieldId),
    }));
  };

  const addField = (type: Field['type']) => {
    const newField: Field = {
      id: uuidv4(),
      type,
      label: `New ${type} field`,
      name: `field_${uuidv4().split('-')[0]}`,
      required: false,
    };
    setCurrentForm((prevForm) => ({
      ...prevForm,
      fields: [...prevForm.fields, newField],
    }));
  };

  return (
    <FormContext.Provider value={{
      currentForm,
      savedForms,
      setCurrentForm,
      setSavedForms,
      updateField,
      deleteField,
      addField,
    }}>
      {children}
    </FormContext.Provider>
  );
};

export default function App() {
  const navigate = useNavigate();

  return (
    <FormProvider>
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Dynamic Form Builder
            </Typography>
            <Button color="inherit" onClick={() => navigate('/')}>
              Create Form
            </Button>
            <Button color="inherit" onClick={() => navigate('/myforms')}>
              My Forms
            </Button>
          </Toolbar>
        </AppBar>
        <Routes>
          <Route path="/" element={<FormBuilder />} />
          <Route path="/preview" element={<FormPreview />} />
          <Route path="/myforms" element={<MyForms />} />
        </Routes>
      </Box>
    </FormProvider>
  );
}

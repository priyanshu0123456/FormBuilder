import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Button,
  Typography,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  Alert,
} from '@mui/material';
import type { Field } from '../types';
import { useFormContext } from '../App';

const FormPreview: React.FC = () => {
  const { currentForm } = useFormContext();
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // Function to safely evaluate derived field logic
  const evaluateDerivedField = (derivationLogic: string, values: Record<string, any>, fields: Field[]): any => {
    // A simple, safe-ish parser for this example
    const sanitizedLogic = derivationLogic.replace(/[a-zA-Z0-9_]+/g, (match) => {
      const field = fields.find(f => f.name === match);
      if (field && values[field.id] !== undefined) {
        return `(${JSON.stringify(values[field.id])})`;
      }
      return 'null';
    });

    try {
      // Use new Function() for safer evaluation than eval()
      return new Function('return ' + sanitizedLogic)();
    } catch (e) {
      console.error('Error evaluating derivation logic:', e);
      return 'Error';
    }
  };

  // Calculate initial derived field values on mount
  useEffect(() => {
    const newValues = { ...formValues };
    currentForm.fields.forEach(field => {
      if (field.isDerived && field.derivationLogic && field.parentFields) {
        newValues[field.id] = evaluateDerivedField(field.derivationLogic, formValues, currentForm.fields);
      }
    });
    setFormValues(newValues);
  }, []);

  const handleInputChange = (fieldId: string, value: any) => {
    const newValues = { ...formValues, [fieldId]: value };

    // Update derived fields
    const updatedDerivedValues: Record<string, any> = {};
    currentForm.fields.forEach(field => {
      if (field.isDerived && field.derivationLogic && field.parentFields) {
        updatedDerivedValues[field.id] = evaluateDerivedField(field.derivationLogic, newValues, currentForm.fields);
      }
    });

    setFormValues({ ...newValues, ...updatedDerivedValues });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    let isValid = true;
  
    currentForm.fields.forEach((field) => {
      if (field.isDerived) return;
  
      const value = formValues[field.id];
  
      if (field.required && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) {
        newErrors[field.id] = `${field.label} is required.`;
        isValid = false;
      }
  
      if (field.validation?.notEmpty && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) {
        newErrors[field.id] = `${field.label} cannot be empty.`;
        isValid = false;
      }
  
      if (field.validation?.minLength && typeof value === 'string' && value.length < field.validation.minLength) {
        newErrors[field.id] = `${field.label} must be at least ${field.validation.minLength} characters long.`;
        isValid = false;
      }
  
      if (field.validation?.maxLength && typeof value === 'string' && value.length > field.validation.maxLength) {
        newErrors[field.id] = `${field.label} cannot exceed ${field.validation.maxLength} characters.`;
        isValid = false;
      }
  
      if (field.validation?.emailFormat && typeof value === 'string' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        newErrors[field.id] = `${field.label} must be a valid email address.`;
        isValid = false;
      }
  
      if (field.validation?.passwordRule && typeof value === 'string') {
        const hasMinLength = value.length >= 8;
        const hasNumber = /[0-9]/.test(value);
        if (!hasMinLength || !hasNumber) {
          newErrors[field.id] = `${field.label} must be at least 8 characters and contain at least one number.`;
          isValid = false;
        }
      }
    });
  
    setFormErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setSubmissionSuccess(true);
      console.log('Form Submission Successful:', formValues);
    }
  };

  const renderField = (field: Field) => {
    const value = formValues[field.id] !== undefined ? formValues[field.id] : (field.defaultValue || '');
    const error = formErrors[field.id];
    
    if (field.isDerived) {
        return (
            <TextField
                key={field.id}
                fullWidth
                label={field.label}
                value={value}
                InputProps={{ readOnly: true }}
                sx={{ mb: 2 }}
            />
        );
    }
    
    switch (field.type) {
      case 'text':
      case 'number':
      case 'email':
      case 'password':
      case 'date':
        return (
          <TextField
            key={field.id}
            fullWidth
            label={field.label}
            type={field.type}
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            required={field.required}
            error={!!error}
            helperText={error}
            sx={{ mb: 2 }}
          />
        );
      case 'textarea':
        return (
          <TextField
            key={field.id}
            fullWidth
            label={field.label}
            multiline
            rows={4}
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            required={field.required}
            error={!!error}
            helperText={error}
            sx={{ mb: 2 }}
          />
        );
      case 'select':
        return (
          <FormControl key={field.id} fullWidth required={field.required} error={!!error} sx={{ mb: 2 }}>
            <InputLabel>{field.label}</InputLabel>
            <Select
              value={value}
              onChange={(e) => handleInputChange(field.id, e.target.value)}
              label={field.label}
            >
              {field.options?.map((option) => (
                <MenuItem key={option} value={option}>{option}</MenuItem>
              ))}
            </Select>
            <FormHelperText>{error}</FormHelperText>
          </FormControl>
        );
      case 'radio':
        return (
          <FormControl key={field.id} component="fieldset" required={field.required} error={!!error} sx={{ mb: 2 }}>
            <Typography variant="subtitle1">{field.label}</Typography>
            <RadioGroup
              value={value}
              onChange={(e) => handleInputChange(field.id, e.target.value)}
            >
              {field.options?.map((option) => (
                <FormControlLabel
                  key={option}
                  value={option}
                  control={<Radio />}
                  label={option}
                />
              ))}
            </RadioGroup>
            <FormHelperText>{error}</FormHelperText>
          </FormControl>
        );
      case 'checkbox':
        return (
          <FormControlLabel
            key={field.id}
            control={
              <Checkbox
                checked={value as boolean}
                onChange={(e) => handleInputChange(field.id, e.target.checked)}
              />
            }
            label={field.label}
            required={field.required}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Form Preview
      </Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        {currentForm.fields.map(renderField)}
        
        {submissionSuccess && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Form submitted successfully!
          </Alert>
        )}
        
        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/')}>
            Back to Builder
          </Button>
          <Button type="submit" variant="contained">
            Submit
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default FormPreview;

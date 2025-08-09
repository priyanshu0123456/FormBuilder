import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Button,
  TextField,
  FormControlLabel,
  Switch,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Paper,
  IconButton,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Checkbox,
  Alert,
  Chip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import type { Field } from '../types';
import { useFormContext } from '../App';
import { v4 as uuidv4 } from 'uuid';

const FormBuilder: React.FC = () => {
  const { currentForm, savedForms, setCurrentForm, updateField, deleteField, addField, setSavedForms } = useFormContext();
  const navigate = useNavigate();
  const [openSaveDialog, setOpenSaveDialog] = useState(false);
  const [formNameInput, setFormNameInput] = useState('');
  const [optionInput, setOptionInput] = useState('');

  const handleSaveForm = () => {
    if (!formNameInput.trim()) {
      return;
    }
    const formToSave = { ...currentForm, name: formNameInput, id: uuidv4() };
    const updatedForms = [...savedForms, formToSave];
    setSavedForms(updatedForms);
    setCurrentForm({ id: uuidv4(), name: '', fields: [] });
    setOpenSaveDialog(false);
    navigate('/myforms');
  };

  const handlePreview = () => {
    navigate('/preview');
  };

  const handleReorder = (fieldId: string, direction: 'up' | 'down') => {
    const fields = [...currentForm.fields];
    const index = fields.findIndex(f => f.id === fieldId);
    if (index === -1) return;

    if (direction === 'up' && index > 0) {
      const newFields = [...fields];
      [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
      setCurrentForm({ ...currentForm, fields: newFields });
    } else if (direction === 'down' && index < fields.length - 1) {
      const newFields = [...fields];
      [newFields[index + 1], newFields[index]] = [newFields[index], newFields[index + 1]];
      setCurrentForm({ ...currentForm, fields: newFields });
    }
  };
  
  const handleAddOption = (field: Field) => {
    if (optionInput.trim() === '') return;
    const updatedField = {
      ...field,
      options: field.options ? [...field.options, optionInput.trim()] : [optionInput.trim()],
    };
    updateField(field.id, updatedField);
    setOptionInput('');
  };

  const handleRemoveOption = (field: Field, optionToRemove: string) => {
    const updatedField = {
      ...field,
      options: field.options?.filter(option => option !== optionToRemove),
    };
    updateField(field.id, updatedField);
  };

  const renderFieldConfig = (field: Field, index: number) => (
    <Paper key={field.id} elevation={2} sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="h6">{field.label}</Typography>
        <TextField
          fullWidth
          label="Field Label"
          value={field.label}
          onChange={(e) => updateField(field.id, { ...field, label: e.target.value })}
        />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: 'center' }}>
          <TextField
            fullWidth
            label="Field Name (unique)"
            value={field.name}
            onChange={(e) => updateField(field.id, { ...field, name: e.target.value })}
          />
          <FormControlLabel
            control={
              <Switch
                checked={field.required}
                onChange={(e) => updateField(field.id, { ...field, required: e.target.checked })}
              />
            }
            label="Required"
          />
        </Box>
        
        {/* Options for Select and Radio */}
        {(field.type === 'select' || field.type === 'radio') && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="subtitle1" gutterBottom>Options</Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField
                fullWidth
                label="Add new option"
                value={optionInput}
                onChange={(e) => setOptionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOption(field);
                  }
                }}
              />
              <IconButton color="primary" onClick={() => handleAddOption(field)}>
                <AddIcon />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 1 }}>
              {field.options?.map((option) => (
                <Chip
                  key={option}
                  label={option}
                  onDelete={() => handleRemoveOption(field, option)}
                />
              ))}
            </Box>
          </Box>
        )}
        
        {/* Validation Rules */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography variant="subtitle1" gutterBottom>Validation Rules</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={field.validation?.notEmpty || false}
                  onChange={(e) => updateField(field.id, { ...field, validation: { ...field.validation, notEmpty: e.target.checked } })}
                />
              }
              label="Not Empty"
            />
            {(field.type === 'text' || field.type === 'textarea') && (
              <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1 }}>
                <TextField
                  label="Min Length"
                  type="number"
                  value={field.validation?.minLength || ''}
                  onChange={(e) => updateField(field.id, { ...field, validation: { ...field.validation, minLength: Number(e.target.value) } })}
                  sx={{ width: '100px' }}
                />
                <TextField
                  label="Max Length"
                  type="number"
                  value={field.validation?.maxLength || ''}
                  onChange={(e) => updateField(field.id, { ...field, validation: { ...field.validation, maxLength: Number(e.target.value) } })}
                  sx={{ width: '100px' }}
                />
              </Box>
            )}
            {field.type === 'email' && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.validation?.emailFormat || false}
                    onChange={(e) => updateField(field.id, { ...field, validation: { ...field.validation, emailFormat: e.target.checked } })}
                  />
                }
                label="Email Format"
              />
            )}
            {field.type === 'password' && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={field.validation?.passwordRule || false}
                    onChange={(e) => updateField(field.id, { ...field, validation: { ...field.validation, passwordRule: e.target.checked } })}
                  />
                }
                label="Custom Password Rule (min 8 chars, 1 number)"
              />
            )}
          </Box>
        </Box>
        
        {/* Derived Field Logic */}
        <Box>
          <FormControlLabel
            control={
              <Switch
                checked={field.isDerived || false}
                onChange={(e) => updateField(field.id, { ...field, isDerived: e.target.checked })}
              />
            }
            label="Is a Derived Field?"
          />
        </Box>
        {field.isDerived && (
          <Box>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Parent Fields</InputLabel>
              <Select
                multiple
                value={field.parentFields || []}
                onChange={(e) => {
                  const value = e.target.value as string[];
                  updateField(field.id, { ...field, parentFields: value });
                }}
                renderValue={(selected) => selected.map(id => currentForm.fields.find(f => f.id === id)?.label || id).join(', ')}
              >
                {currentForm.fields
                  .filter(f => f.id !== field.id)
                  .map((parentField) => (
                    <MenuItem key={parentField.id} value={parentField.id}>
                      {parentField.label}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Derivation Logic (e.g., parentField1 + parentField2)"
              value={field.derivationLogic || ''}
              onChange={(e) => updateField(field.id, { ...field, derivationLogic: e.target.value })}
            />
          </Box>
        )}
        
        {/* Action Buttons */}
        <Box display="flex" justifyContent="flex-end" alignItems="center" gap={1} mt={2}>
          <IconButton onClick={() => handleReorder(field.id, 'up')} disabled={index === 0}>
            <Typography>⬆️</Typography>
          </IconButton>
          <IconButton onClick={() => handleReorder(field.id, 'down')} disabled={index === currentForm.fields.length - 1}>
            <Typography>⬇️</Typography>
          </IconButton>
          <IconButton onClick={() => deleteField(field.id)} color="error">
            <DeleteIcon />
          </IconButton>
        </Box>
      </Box>
    </Paper>
  );

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Form Builder
      </Typography>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6">Add New Field</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          {[
            { type: 'text', label: 'Text' },
            { type: 'number', label: 'Number' },
            { type: 'textarea', label: 'Textarea' },
            { type: 'email', label: 'Email' },
            { type: 'password', label: 'Password' },
            { type: 'select', label: 'Select' },
            { type: 'radio', label: 'Radio' },
            { type: 'checkbox', label: 'Checkbox' },
            { type: 'date', label: 'Date' },
          ].map((field) => (
            <Button
              key={field.type}
              variant="outlined"
              onClick={() => addField(field.type as Field['type'])}
            >
              {field.label}
            </Button>
          ))}
        </Box>
      </Box>

      <Typography variant="h5" sx={{ mb: 2 }}>
        Form Fields
      </Typography>
      {currentForm.fields.length > 0 ? (
        currentForm.fields.map((field, index) => renderFieldConfig(field, index))
      ) : (
        <Alert severity="info">Add a field to get started!</Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
        <Button
          variant="contained"
          startIcon={<VisibilityIcon />}
          onClick={handlePreview}
          disabled={currentForm.fields.length === 0}
        >
          Preview Form
        </Button>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={() => setOpenSaveDialog(true)}
          disabled={currentForm.fields.length === 0}
        >
          Save Form
        </Button>
      </Box>

      {/* Save Form Dialog */}
      <Dialog open={openSaveDialog} onClose={() => setOpenSaveDialog(false)}>
        <DialogTitle>Save Form</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Form Name"
            fullWidth
            variant="outlined"
            value={formNameInput}
            onChange={(e) => setFormNameInput(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenSaveDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveForm} disabled={!formNameInput.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default FormBuilder;

// src/components/MyForms.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  Paper,
  Box,
  IconButton,
  Button,
  Alert,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import type { FormConfig } from '../types';
import { useFormContext } from '../App';

const MyForms: React.FC = () => {
  const { savedForms, setSavedForms, setCurrentForm } = useFormContext();
  const navigate = useNavigate();

  const handleDeleteForm = (formId: string) => {
    const updatedForms = savedForms.filter((form) => form.id !== formId);
    setSavedForms(updatedForms);
  };

  const handleEditForm = (form: FormConfig) => {
    setCurrentForm(form);
    navigate('/');
  };

  const handlePreviewForm = (form: FormConfig) => {
    setCurrentForm(form);
    navigate('/preview');
  };

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Saved Forms
      </Typography>
      <List>
        {savedForms.length > 0 ? (
          savedForms.map((form) => (
            <Paper key={form.id} sx={{ mb: 2, p: 1 }}>
              <ListItem
                secondaryAction={
                  <Box display="flex" gap={1}>
                    <IconButton edge="end" onClick={() => handlePreviewForm(form)}>
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton edge="end" onClick={() => handleEditForm(form)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton edge="end" onClick={() => handleDeleteForm(form.id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                }
              >
                <ListItemText primary={form.name || 'Untitled Form'} />
              </ListItem>
            </Paper>
          ))
        ) : (
          <Alert severity="info">You haven't saved any forms yet. Go to the "Create Form" page to build one!</Alert>
        )}
      </List>
      <Box sx={{ mt: 4 }}>
        <Button variant="contained" onClick={() => navigate('/')}>
          Go to Builder
        </Button>
      </Box>
    </Container>
  );
};

export default MyForms;
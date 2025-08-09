export interface Field {
  id: string;
  type: 'text' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date' | 'email' | 'password';
  label: string;
  name: string;
  required: boolean;
  defaultValue?: string | number | boolean;
  options?: string[];
  validation?: {
    notEmpty?: boolean;
    minLength?: number;
    maxLength?: number;
    emailFormat?: boolean;
    passwordRule?: boolean;
  };
  isDerived?: boolean;
  parentFields?: string[];
  derivationLogic?: string;
}

export interface FormConfig {
  id: string;
  name: string;
  fields: Field[];
}

export interface FormContextType {
  currentForm: FormConfig;
  savedForms: FormConfig[];
  setCurrentForm: (form: FormConfig) => void;
  setSavedForms: (forms: FormConfig[]) => void;
  updateField: (fieldId: string, newField: Field) => void;
  deleteField: (fieldId: string) => void;
  addField: (type: Field['type']) => void;
}
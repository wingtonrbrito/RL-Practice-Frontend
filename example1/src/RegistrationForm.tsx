import { useState } from 'react';

/**
 * CODING CHALLENGE - User Registration Form
 *
 * Requirements:
 * 1. Fields: name, email, password, confirmPassword, age, country
 * 2. Validation:
 *    - All fields required
 *    - Email must be valid format
 *    - Password min 8 characters
 *    - Passwords must match
 *    - Age must be 18-100
 * 3. Show error messages below each field
 * 4. Submit button disabled until form is valid
 * 5. Show success message on submit
 *
 * Use only functional components with useState.
 *
 * TODO: Implement the complete solution below
 */

interface FormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  age: string;
  country: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  age?: string;
  country?: string;
}

function RegistrationForm() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    country: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<keyof FormData, boolean>>({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
    age: false,
    country: false,
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Validation functions
  const validateField = (name: keyof FormData, value: string): string => {
    switch (name) {
      case 'name':
        return value.trim() === '' ? 'Name is required' : '';

      case 'email':
        if (value.trim() === '') return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value) ? '' : 'Invalid email format';

      case 'password':
        if (value === '') return 'Password is required';
        return value.length >= 8 ? '' : 'Password must be at least 8 characters';

      case 'confirmPassword':
        if (value === '') return 'Please confirm your password';
        return value === formData.password ? '' : 'Passwords do not match';

      case 'age':
        if (value === '') return 'Age is required';
        const ageNum = parseInt(value, 10);
        if (isNaN(ageNum)) return 'Age must be a number';
        if (ageNum < 18 || ageNum > 100) return 'Age must be between 18 and 100';
        return '';

      case 'country':
        return value.trim() === '' ? 'Country is required' : '';

      default:
        return '';
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;

    (Object.keys(formData) as Array<keyof FormData>).forEach((key) => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof FormData;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Validate on change if field has been touched
    if (touched[fieldName]) {
      const error = validateField(fieldName, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error,
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof FormData;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    const error = validateField(fieldName, value);
    setErrors((prev) => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key as keyof FormData] = true;
      return acc;
    }, {} as Record<keyof FormData, boolean>);
    setTouched(allTouched);

    if (validateForm()) {
      setIsSubmitted(true);
      console.log('Form submitted successfully:', formData);
    }
  };

  const isFormValid = (): boolean => {
    return (
      Object.values(formData).every((value) => value.trim() !== '') &&
      Object.keys(formData).every((key) => validateField(key as keyof FormData, formData[key as keyof FormData]) === '')
    );
  };

  if (isSubmitted) {
    return (
      <div style={styles.container}>
        <div style={styles.successMessage}>
          <h2>Registration Successful!</h2>
          <p>Welcome, {formData.name}!</p>
          <button onClick={() => setIsSubmitted(false)} style={styles.button}>
            Register Another User
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>User Registration</h1>
      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Name Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="name" style={styles.label}>
            Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.name && errors.name ? styles.inputError : {}),
            }}
          />
          {touched.name && errors.name && (
            <span style={styles.errorMessage}>{errors.name}</span>
          )}
        </div>

        {/* Email Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="email" style={styles.label}>
            Email *
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.email && errors.email ? styles.inputError : {}),
            }}
          />
          {touched.email && errors.email && (
            <span style={styles.errorMessage}>{errors.email}</span>
          )}
        </div>

        {/* Password Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="password" style={styles.label}>
            Password *
          </label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.password && errors.password ? styles.inputError : {}),
            }}
          />
          {touched.password && errors.password && (
            <span style={styles.errorMessage}>{errors.password}</span>
          )}
        </div>

        {/* Confirm Password Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="confirmPassword" style={styles.label}>
            Confirm Password *
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.confirmPassword && errors.confirmPassword ? styles.inputError : {}),
            }}
          />
          {touched.confirmPassword && errors.confirmPassword && (
            <span style={styles.errorMessage}>{errors.confirmPassword}</span>
          )}
        </div>

        {/* Age Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="age" style={styles.label}>
            Age *
          </label>
          <input
            type="number"
            id="age"
            name="age"
            value={formData.age}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.age && errors.age ? styles.inputError : {}),
            }}
          />
          {touched.age && errors.age && (
            <span style={styles.errorMessage}>{errors.age}</span>
          )}
        </div>

        {/* Country Field */}
        <div style={styles.fieldGroup}>
          <label htmlFor="country" style={styles.label}>
            Country *
          </label>
          <select
            id="country"
            name="country"
            value={formData.country}
            onChange={handleChange}
            onBlur={handleBlur}
            style={{
              ...styles.input,
              ...(touched.country && errors.country ? styles.inputError : {}),
            }}
          >
            <option value="">Select a country</option>
            <option value="United States">United States</option>
            <option value="Canada">Canada</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Australia">Australia</option>
            <option value="Germany">Germany</option>
            <option value="France">France</option>
            <option value="Japan">Japan</option>
            <option value="Other">Other</option>
          </select>
          {touched.country && errors.country && (
            <span style={styles.errorMessage}>{errors.country}</span>
          )}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isFormValid()}
          style={{
            ...styles.button,
            ...(isFormValid() ? styles.buttonEnabled : styles.buttonDisabled),
          }}
        >
          Register
        </button>
      </form>
    </div>
  );
}

const styles = {
  container: {
    backgroundColor: '#fff',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    marginTop: '2rem',
  } as React.CSSProperties,
  title: {
    fontSize: '1.75rem',
    marginBottom: '1.5rem',
    color: '#333',
    textAlign: 'center' as const,
  } as React.CSSProperties,
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1.25rem',
  } as React.CSSProperties,
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.5rem',
  } as React.CSSProperties,
  label: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#555',
  } as React.CSSProperties,
  input: {
    padding: '0.625rem',
    fontSize: '1rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    transition: 'border-color 0.2s',
    outline: 'none',
  } as React.CSSProperties,
  inputError: {
    borderColor: '#e74c3c',
  } as React.CSSProperties,
  errorMessage: {
    fontSize: '0.75rem',
    color: '#e74c3c',
    marginTop: '0.25rem',
  } as React.CSSProperties,
  button: {
    padding: '0.75rem',
    fontSize: '1rem',
    fontWeight: 600,
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: '0.5rem',
  } as React.CSSProperties,
  buttonEnabled: {
    backgroundColor: '#3498db',
    color: '#fff',
  } as React.CSSProperties,
  buttonDisabled: {
    backgroundColor: '#bdc3c7',
    color: '#7f8c8d',
    cursor: 'not-allowed',
  } as React.CSSProperties,
  successMessage: {
    textAlign: 'center' as const,
    padding: '2rem',
  } as React.CSSProperties,
};

export default RegistrationForm;

import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Analia Pasteleria navbar brand', () => {
  render(<App />);
  const brandElements = screen.getAllByText(/Analia/i);
  expect(brandElements.length).toBeGreaterThan(0);
});

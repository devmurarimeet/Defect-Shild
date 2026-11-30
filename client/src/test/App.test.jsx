import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';

describe('Defect Shield Frontend (Aurora Purple 3D)', () => {
  it('renders the Landing Page hero headline and CTAs', () => {
    render(<App />);
    expect(screen.getByText('Find Bugs. Fix Faster. Build Better.')).toBeInTheDocument();
    expect(screen.getAllByText('Get Started Free').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Explore Features')).toBeInTheDocument();
  });
});

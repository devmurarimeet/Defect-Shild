import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App.jsx';

describe('Defect Shield Frontend', () => {
  it('renders the Landing Page hero headline and CTAs', () => {
    render(<App />);
    expect(screen.getByText('Debug Smarter. Build Better. Ship with Confidence.')).toBeInTheDocument();
    expect(screen.getAllByText('Start Debugging').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Explore Features')).toBeInTheDocument();
  });
});

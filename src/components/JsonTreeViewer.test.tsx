import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { JsonTreeViewer } from './JsonTreeViewer.tsx';

const data: import('./JsonTreeViewer.tsx').JsonValue = { user: { name: 'Asha', profile: { city: 'Pune' } }, active: true, tags: ['demo'], empty: {} };

describe('JsonTreeViewer', () => {
  it('renders root values and expands nested objects', () => {
    render(<JsonTreeViewer data={data} />);
    expect(screen.getByText('user')).toBeInTheDocument();
    expect(screen.queryByText('city')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand user' }));
    expect(screen.getByText('name')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand profile' }));
    expect(screen.getByText('Pune')).toBeInTheDocument();
  });
  it('searches keys case-insensitively and reveals matching nested keys', () => {
    render(<JsonTreeViewer data={data} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search keys' }), { target: { value: 'CITY' } });
    expect(screen.getByText('city')).toBeInTheDocument();
    expect(screen.getByText('Pune')).toBeInTheDocument();
    expect(screen.queryByText('active')).not.toBeInTheDocument();
  });
  it('shows a no-results message for unmatched keys', () => {
    render(<JsonTreeViewer data={data} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'missing' } });
    expect(screen.getByRole('status')).toHaveTextContent('No keys match');
  });
  it('supports expand all, collapse all and empty objects', () => {
    render(<JsonTreeViewer data={data} initialExpandedDepth={0} />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByText('city')).toBeInTheDocument();
    expect(screen.getByText('Empty object')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse all' }));
    expect(screen.queryByText('city')).not.toBeInTheDocument();
  });
  it('renders loading and error states', () => {
    const { rerender } = render(<JsonTreeViewer data={data} loading />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading JSON data');
    rerender(<JsonTreeViewer data={data} error="Bad payload" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Bad payload');
  });
  it('handles empty arrays and rejects non-container root values', () => {
    const { rerender } = render(<JsonTreeViewer data={[]} initialExpandedDepth={0} />);
    expect(screen.getByText('Empty array')).toBeInTheDocument();
    rerender(<JsonTreeViewer data={'not-json' as never} />);
    expect(screen.getByRole('alert')).toHaveTextContent('root value must be an object or array');
  });
});

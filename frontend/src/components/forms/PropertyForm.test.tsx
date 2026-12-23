import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PropertyForm } from './PropertyForm';

describe('PropertyForm conditional rendering', () => {
  it('shows apartment fields by default and switches to plot and rental fields dynamically', async () => {
    const user = userEvent.setup();
    render(
      <PropertyForm
        submitLabel="Save Listing"
        submitting={false}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Bedrooms \(BHK\)/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Survey Number/i)).not.toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText(/Property Category/i),
      'RESIDENTIAL_PLOT'
    );
    expect(screen.queryByLabelText(/Bedrooms \(BHK\)/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Survey Number/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/Transaction Type/i), 'RENT');
    expect(screen.getByLabelText(/Monthly Rent \(INR\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Security Deposit \(INR\)/i)).toBeInTheDocument();
  });
});

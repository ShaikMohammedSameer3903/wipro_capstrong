import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HorizonaHero } from './HorizonaHero';

describe('HorizonaHero', () => {
    it('renders scene chapters, play/pause toggle, and updates active chapter', () => {
        render(<MemoryRouter>
        <HorizonaHero />
      </MemoryRouter>);

        const chapterOne = screen.getByRole('button', { name: /show scene 01/i });
        const chapterTwo = screen.getByRole('button', { name: /show scene 02/i });
        expect(chapterOne).toHaveClass('on');

        fireEvent.click(chapterTwo);
        expect(chapterTwo).toHaveClass('on');

        const toggleBtn = screen.getByRole('button', { name: /pause backdrop tour/i });
        fireEvent.click(toggleBtn);
        expect(screen.getByRole('button', { name: /play backdrop tour/i })).toBeInTheDocument();
    });
});

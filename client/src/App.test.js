import { render, screen } from '@testing-library/react';
import App from './App';

// Pre-existing CRA boilerplate test — it asserted on the default
// create-react-app "learn react" link, which this app never had. Updated to
// smoke-test the actual splash screen so `npm test` reflects the real app
// instead of failing on stale boilerplate.
test('renders the SpendWise splash screen on load', () => {
  render(<App />);
  const heading = screen.getByText(/spendwise/i);
  expect(heading).toBeInTheDocument();
});

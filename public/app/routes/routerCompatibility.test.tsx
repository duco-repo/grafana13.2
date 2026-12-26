import { render, screen } from '@testing-library/react';
import { Link, MemoryRouter, matchPath, matchRoutes, resolvePath } from 'react-router-dom-v5-compat';

describe('shared plugin router', () => {
  it('preserves the root, route base and wildcard capture when trimming slashes', () => {
    expect(matchPath('/', '///')?.pathnameBase).toBe('/');
    const match = matchPath('/dashboards/*', '/dashboards/team/folder///');
    expect(match?.pathnameBase).toBe('/dashboards');
    expect(match?.params['*']).toBe('team/folder///');
    expect(matchRoutes([{ path: '/d/:uid' }], '/d/example///')?.[0].params.uid).toBe('example');
    expect(resolvePath('../other', '/d/example///').pathname).toBe('/d/other');
  });

  it('normalizes browser separators in paths without altering parameters or fragments', () => {
    expect(resolvePath({ pathname: '/d\\example/\t/view', search: '?team=a%2Fb', hash: '#chart' })).toEqual({
      pathname: '/d/example/view',
      search: '?team=a%2Fb',
      hash: '#chart',
    });
  });

  it('supports subpaths and deliberate external links', () => {
    render(
      <MemoryRouter
        basename="/monitor"
        initialEntries={['/monitor/home']}
        future={{ v7_startTransition: false, v7_relativeSplatPath: false }}
      >
        <Link to="/dashboards/team">Team</Link>
        <Link to="https://docs.example.org/guide">Documentation</Link>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute('href', '/monitor/dashboards/team');
    expect(screen.getByRole('link', { name: 'Documentation' })).toHaveAttribute(
      'href',
      'https://docs.example.org/guide'
    );
  });
});

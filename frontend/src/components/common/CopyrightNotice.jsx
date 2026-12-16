/**
 * Shared global copyright and authorship attribution component for Licentra.
 * Dynamically maintains the current year and renders consistently across
 * Public, Authentication, Citizen Portal, and Admin Dashboard layouts.
 */
const AUTHOR_NAME = 'Noura Maher';
const GITHUB_URL = 'https://github.com/nouramaherelamin';
const LINKEDIN_URL = 'https://www.linkedin.com/in/nouramaherelamin/';

function AuthorIdentity({ compact = false }) {
  return (
    <span className="d-inline-flex flex-wrap align-items-center gap-2">
      <span>
        Designed &amp; Developed by{' '}
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="licentra-author-link fw-bold text-decoration-none"
          title="Noura Maher on GitHub"
        >
          {AUTHOR_NAME}
        </a>
      </span>
      {!compact && (
        <span className="d-inline-flex align-items-center gap-2 ms-1">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="licentra-copyright-social"
            aria-label="Noura Maher GitHub Profile"
            title="GitHub — nouramaherelamin"
          >
            <i className="bi bi-github" />
          </a>
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="licentra-copyright-social"
            aria-label="Noura Maher LinkedIn Profile"
            title="LinkedIn — nouramaherelamin"
          >
            <i className="bi bi-linkedin" />
          </a>
        </span>
      )}
    </span>
  );
}

export default function CopyrightNotice({ variant = 'footer', className = '' }) {
  const year = new Date().getFullYear();

  if (variant === 'dashboard') {
    return (
      <footer
        className={`licentra-copyright-bar border-top bg-surface px-4 py-3 mt-auto d-flex flex-wrap justify-content-between align-items-center gap-2 small text-muted ${className}`}
      >
        <span>
          &copy; {year} <strong className="text-navy">{AUTHOR_NAME}</strong>. All Rights Reserved.
        </span>
        <AuthorIdentity />
      </footer>
    );
  }

  if (variant === 'auth') {
    return (
      <footer
        className={`licentra-copyright-auth text-center small text-muted mt-4 pb-2 d-flex flex-column align-items-center gap-1 ${className}`}
      >
        <div>
          &copy; {year} <strong className="text-navy">{AUTHOR_NAME}</strong>. All Rights Reserved.
        </div>
        <AuthorIdentity />
      </footer>
    );
  }

  return (
    <div className={`d-flex flex-wrap align-items-center gap-2 gap-md-3 ${className}`}>
      <span>
        &copy; {year} <strong className="text-white">{AUTHOR_NAME}</strong>. All Rights Reserved.
      </span>
      <span className="opacity-50 d-none d-md-inline">|</span>
      <AuthorIdentity />
    </div>
  );
}

# Security Policy — DockPoint

## Overview

DockPoint is a delivery slot booking system designed to help carriers
reserve delivery time slots and warehouse staff manage delivery schedules.

Security is an important part of the development and maintenance process.

## Supported Versions

Security updates are applied to the latest version of the application
maintained in the `main` branch.

Development branches are subject to automated security checks before
integration into the main branch.

## Security Measures

The project implements the following security measures:

- Automated dependency vulnerability scanning using npm audit.
- GitHub Dependabot vulnerability alerts.
- CodeQL static security analysis for JavaScript and TypeScript.
- Automated CI checks through GitHub Actions.
- Production smoke testing every six hours.
- Secure password hashing.
- Authentication and role-based access control.
- Backend input validation.
- HTTP request rate limiting.
- Protection against regular expression denial-of-service vulnerabilities.
- Security-related automated backend tests.
- HTTP security headers using Helmet.

## Reporting a Vulnerability

If you discover a security vulnerability, please contact the project
maintainers privately.

Do not publish sensitive vulnerability details in public GitHub issues
or pull requests before the issue has been investigated.

Please include:

- A description of the vulnerability.
- The affected component or endpoint.
- Steps to reproduce the issue.
- Potential security impact.
- Relevant screenshots or logs, if available.

Do not include passwords, authentication tokens, database credentials,
or other confidential information.

## Vulnerability Management

Reported vulnerabilities should be handled through the following process:

1. Review and verify the reported vulnerability.
2. Assess its severity and potential impact.
3. Implement a fix in a separate development branch.
4. Add or update automated security tests.
5. Verify the fix using CI and security scanning workflows.
6. Merge the verified changes into the main branch.
7. Confirm that the security alert has been resolved.

## Secrets and Credentials

Sensitive information must not be committed to the repository.

Database credentials, authentication secrets, and deployment credentials
must be managed through environment variables or secure hosting
configuration.

## Production Security

The production environment is monitored using automated smoke tests.

Production monitoring verifies basic application availability but does
not replace comprehensive functional and security testing.

Security checks are maintained as part of the project's continuous
integration and development process.

## Responsible Disclosure

The DockPoint development team encourages responsible disclosure
and cooperation when identifying and resolving security issues.
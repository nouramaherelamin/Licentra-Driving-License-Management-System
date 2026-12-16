import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  parseEgyptianNID,
  validateEgyptianNID,
  validateEgyptianPhone,
  validateEmail,
  validatePassword,
} from '../src/utils/validation.js';
import {
  formatEgpFromPiasters,
  formatPersonName,
  getClassImage,
  getLocalized,
  getStatusBadgeClass,
} from '../src/utils/formatters.js';

describe('Licentra Frontend Validation & Formatting', () => {
  it('validates and parses 14-digit Egyptian National IDs', () => {
    expect(validateEgyptianNID('30106150101215')).toBe(true);
    expect(validateEgyptianNID('29001010100011')).toBe(true);
    expect(validateEgyptianNID('12345')).toBe(false);
    expect(validateEgyptianNID('30113400101215')).toBe(false);

    const parsed = parseEgyptianNID('30106150101215');
    expect(parsed).toEqual({
      normalized: '30106150101215',
      dateOfBirth: '2001-06-15',
      governorateCode: '01',
      gender: 'male',
    });
  });

  it('validates passwords, emails, and Egyptian mobile phones', () => {
    expect(validatePassword('DvldCitizen#2026').valid).toBe(true);
    expect(validatePassword('short').valid).toBe(false);
    expect(validateEmail('citizen.demo@dvld.gov.eg')).toBe(true);
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateEgyptianPhone('01012345678')).toBe(true);
    expect(validateEgyptianPhone('+201112345678')).toBe(true);
    expect(validateEgyptianPhone('09912345678')).toBe(false);
  });

  it('formats EGP piasters, names, classes, and status badges', () => {
    expect(formatEgpFromPiasters(60000)).toBe('EGP 600');
    expect(formatEgpFromPiasters(51550, { showDecimals: true })).toBe('EGP 515.50');
    expect(getLocalized({ en: 'Private Car', ar: 'ملاكي' })).toBe('Private Car');
    expect(formatPersonName({ name: { first: 'Ahmed', second: 'Ali', third: 'Hassan', last: 'Omar' } })).toBe(
      'Ahmed Ali Hassan Omar'
    );
    expect(getClassImage('CLASS_3')).toBe('/assets/images/classes/class3_private_car.png');
    expect(getClassImage(1)).toBe('/assets/images/classes/class1_motorcycle.png');
    expect(getClassImage(7)).toBe('/assets/images/classes/class7_truck.png');
    expect(formatPersonName({ fullName: { ar: 'أحمد', en: 'Ahmed Hassan' } })).toBe('Ahmed Hassan');
    expect(getStatusBadgeClass('approved')).toContain('success');
    expect(getStatusBadgeClass('rejected')).toContain('danger');
  });

  it('preserves all 193 original Licentra image assets, CSS tokens, and reduced-motion rules', () => {
    const root = path.resolve(import.meta.dirname, '..');
    const imagesDir = path.join(root, 'public', 'assets', 'images');
    const walkCount = (dir) => {
      let total = 0;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        total += entry.isDirectory() ? walkCount(full) : 1;
      }
      return total;
    };
    expect(walkCount(imagesDir)).toBe(193);

    const css = fs.readFileSync(path.join(root, 'src', 'styles', 'licentra.css'), 'utf8');
    expect(css).toContain('--licentra-red');
    expect(css).toContain('--licentra-navy');

    const motionCss = fs.readFileSync(path.join(root, 'src', 'styles', 'motion.css'), 'utf8');
    expect(motionCss).toContain('prefers-reduced-motion: reduce');
  });

  it('contains all 19 recovered pages plus 404 and ErrorBoundary', () => {
    const root = path.resolve(import.meta.dirname, '..', 'src');
    const requiredFiles = [
      'pages/public/Home.jsx',
      'pages/public/About.jsx',
      'pages/public/Services.jsx',
      'pages/public/ServiceDetails.jsx',
      'pages/public/LicenseClasses.jsx',
      'pages/public/LicenseClassDetails.jsx',
      'pages/public/DrivingTests.jsx',
      'pages/public/News.jsx',
      'pages/public/NewsDetails.jsx',
      'pages/public/Contact.jsx',
      'pages/public/NotFound.jsx',
      'pages/auth/Login.jsx',
      'pages/auth/Register.jsx',
      'pages/user/UserApply.jsx',
      'pages/user/UserOverview.jsx',
      'pages/user/UserApplications.jsx',
      'pages/user/UserLicensesAppointments.jsx',
      'pages/admin/AdminOverview.jsx',
      'pages/admin/AdminPeopleApplications.jsx',
      'pages/admin/AdminOperations.jsx',
      'components/common/ErrorBoundary.jsx',
    ];
    for (const rel of requiredFiles) {
      expect(fs.existsSync(path.join(root, rel)), `Missing ${rel}`).toBe(true);
    }
  });
});

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { modelFraming } from './modelFraming';
import { models, type ModelId } from './models';
import { portfolioData, shortYears } from './portfolioData';

const publicFile = (path: string) => fileURLToPath(new URL(`../../public${path}`, import.meta.url));
const { roles, projects, results, education, certifications, personal } = portfolioData;
const roleIds = new Set(roles.map((role) => role.id));

describe('portfolio data', () => {
  it('gives every role a unique id and a model that exists', () => {
    expect(roleIds.size).toBe(roles.length);
    for (const role of roles) expect(models[role.model], role.id).toBeDefined();
  });

  it('shows each model for one role only', () => {
    const used = roles.map((role) => role.model);
    expect(new Set(used).size).toBe(used.length);
  });

  it('links every project and result to a real role', () => {
    for (const project of projects) expect(roleIds.has(project.roleId), project.id).toBe(true);
    for (const result of results) expect(roleIds.has(result.roleId), result.id).toBe(true);
  });

  it('gives before/after results both values or neither', () => {
    for (const result of results) {
      expect(result.before === undefined, result.id).toBe(result.after === undefined);
    }
  });

  it('points at files that exist in public/', () => {
    const paths = [
      personal.resume,
      personal.photo,
      personal.photoSmall,
      ...roles.flatMap((role) => [role.logo, role.certificate]),
      ...education.map((item) => item.logo),
      ...certifications.map((cert) => cert.link).filter((link) => link?.startsWith('/')),
    ].filter((path): path is string => Boolean(path));
    for (const path of paths) expect(existsSync(publicFile(path)), path).toBe(true);
  });

  it('formats year ranges for the stage progress bar', () => {
    expect(shortYears('Aug 2024 - Jan 2026')).toBe('2024–26');
    expect(shortYears('Jan 2018 - Apr 2018')).toBe('2018');
    expect(shortYears('2017')).toBe('2017');
  });

  it('has up-to-date framing for every model (run `npm run models` if not)', () => {
    for (const id of Object.keys(models) as ModelId[]) {
      const framing = modelFraming[id];
      expect(framing, id).toBeDefined();
      expect(framing.pose, id).toEqual(models[id].view.pose);
      for (const value of [framing.scale, framing.height, ...framing.center]) {
        expect(Number.isFinite(value), id).toBe(true);
      }
    }
  });

  it('keeps every role skimmable: a headline, at most three results, a lead on each achievement', () => {
    for (const role of roles) {
      expect(role.headline.length, role.id).toBeGreaterThan(0);
      expect(role.impact?.length ?? 0, role.id).toBeLessThanOrEqual(3);
      for (const highlight of role.highlights) expect(highlight.lead.length, role.id).toBeGreaterThan(0);
    }
  });

  it('gives every certification a seal mark short enough to fit the seal', () => {
    for (const cert of certifications) expect(cert.mark.length, cert.name).toBeLessThanOrEqual(6);
  });

  it('features two to four certifications under the name, with labels short enough for one line', () => {
    const featured = certifications.filter((cert) => cert.featured);
    expect(featured.length).toBeGreaterThanOrEqual(2);
    expect(featured.length).toBeLessThanOrEqual(4);
    for (const cert of featured) expect((cert.short ?? cert.name).length, cert.name).toBeLessThanOrEqual(22);
  });
});

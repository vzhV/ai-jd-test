import { parseJobDescription } from '../fallback-parser';

describe('Fallback Parser', () => {
  const jobDescription = `
Senior React Developer

We are looking for a Senior React Developer with 5+ years of experience.

Required Skills:
- React, TypeScript, Next.js
- Node.js, Express
- Docker, AWS
- Solidity, Web3

Salary: $80k-120k

Must Have:
- 5+ years of full-stack development experience
- Strong understanding of React and TypeScript
- Experience with smart contract development
- Proven track record of building scalable applications

Nice to Have:
- Experience with DeFi protocols
- Knowledge of Merkle trees and cryptographic proofs
- Team lead or mentoring experience
- Open source contributions
  `;

  let result: ReturnType<typeof parseJobDescription>;

  beforeAll(() => {
    result = parseJobDescription(jobDescription);
  });

  describe('Basic Information', () => {
    it('should extract the correct title', () => {
      expect(result.title).toBe('Senior React Developer');
    });

    it('should determine seniority level', () => {
      expect(result.seniority).toBe('senior');
    });

    it('should generate a summary within word limit', () => {
      expect(result.summary.split(' ').length).toBeLessThanOrEqual(60);
    });
  });

  describe('Salary Extraction', () => {
    it('should extract salary information correctly', () => {
      expect(result.salary?.currency).toBe('USD');
      expect(result.salary?.min).toBe(80000);
      expect(result.salary?.max).toBe(120000);
    });
  });

  describe('Skill Categorization', () => {
    it('should categorize frontend skills', () => {
      expect(result.skills.frontend).toContain('react');
      expect(result.skills.frontend).toContain('typescript');
      expect(result.skills.frontend.some(s => s.includes('next'))).toBe(true);
    });

    it('should categorize backend skills', () => {
      expect(result.skills.backend.some(s => s.includes('node'))).toBe(true);
      expect(result.skills.backend).toContain('express');
    });

    it('should categorize devops skills', () => {
      expect(result.skills.devops).toContain('docker');
      expect(result.skills.devops).toContain('aws');
    });

    it('should categorize web3 skills', () => {
      expect(result.skills.web3).toContain('solidity');
      expect(result.skills.web3).toContain('web3');
    });
  });

  describe('Requirements Extraction', () => {
    it('should extract must-have requirements', () => {
      expect(result.mustHave).toHaveLength(4);
      expect(result.mustHave).toContain('5+ years of full-stack development experience');
      expect(result.mustHave).toContain('Strong understanding of React and TypeScript');
      expect(result.mustHave).toContain('Experience with smart contract development');
      expect(result.mustHave).toContain('Proven track record of building scalable applications');
    });

    it('should extract nice-to-have requirements', () => {
      expect(result.niceToHave).toHaveLength(4);
      expect(result.niceToHave).toContain('Experience with DeFi protocols');
      expect(result.niceToHave).toContain('Knowledge of Merkle trees and cryptographic proofs');
      expect(result.niceToHave).toContain('Team lead or mentoring experience');
      expect(result.niceToHave).toContain('Open source contributions');
    });
  });

  describe('Schema Validation', () => {
    it('should return a valid skill matrix object', () => {
      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('seniority');
      expect(result).toHaveProperty('skills');
      expect(result).toHaveProperty('mustHave');
      expect(result).toHaveProperty('niceToHave');
      expect(result).toHaveProperty('summary');
      expect(result.skills).toHaveProperty('frontend');
      expect(result.skills).toHaveProperty('backend');
      expect(result.skills).toHaveProperty('devops');
      expect(result.skills).toHaveProperty('web3');
      expect(result.skills).toHaveProperty('other');
    });
  });
});
import { SkillMatrix, SkillMatrixSchema } from './schema';

const FRONTEND_SKILLS = [
  'react', 'vue', 'angular', 'svelte', 'nextjs', 'next.js', 'nuxt', 'gatsby',
  'html', 'css', 'scss', 'sass', 'less', 'stylus', 'tailwind', 'bootstrap',
  'javascript', 'typescript', 'jsx', 'tsx', 'webpack', 'vite', 'parcel',
  'redux', 'mobx', 'zustand', 'jotai', 'recoil', 'context api',
  'jest', 'vitest', 'cypress', 'playwright', 'testing library',
  'figma', 'sketch', 'adobe xd', 'ui/ux', 'responsive design'
];

const BACKEND_SKILLS = [
  'nodejs', 'node.js', 'express', 'fastify', 'koa', 'hapi',
  'python', 'django', 'flask', 'fastapi', 'tornado',
  'java', 'spring', 'spring boot', 'maven', 'gradle',
  'c#', '.net', 'asp.net', 'entity framework',
  'php', 'laravel', 'symfony', 'codeigniter',
  'ruby', 'rails', 'sinatra', 'grape',
  'go', 'golang', 'gin', 'echo', 'fiber',
  'rust', 'actix', 'rocket', 'axum',
  'sql', 'postgresql', 'mysql', 'sqlite', 'mongodb', 'redis',
  'graphql', 'rest api', 'microservices', 'serverless'
];

const DEVOPS_SKILLS = [
  'docker', 'kubernetes', 'k8s', 'helm', 'terraform', 'ansible',
  'aws', 'azure', 'gcp', 'google cloud', 'digital ocean',
  'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis',
  'nginx', 'apache', 'load balancer', 'cdn', 'cloudflare',
  'monitoring', 'prometheus', 'grafana', 'datadog', 'new relic',
  'linux', 'ubuntu', 'centos', 'debian', 'bash', 'shell scripting',
  'ci/cd', 'deployment', 'infrastructure', 'scaling'
];

const WEB3_SKILLS = [
  'solidity', 'ethereum', 'smart contracts', 'web3', 'blockchain',
  'wagmi', 'viem', 'ethers', 'web3.js', 'hardhat', 'truffle',
  'remix', 'foundry', 'forge', 'openzeppelin', 'defi', 'nft',
  'ipfs', 'merkle', 'merkle tree', 'staking', 'yield farming',
  'layer 2', 'polygon', 'arbitrum', 'optimism', 'base',
  'wallet', 'metamask', 'walletconnect', 'dapp', 'dapps'
];

const SENIORITY_KEYWORDS = {
  junior: ['junior', 'entry', 'graduate', 'intern', 'trainee', '0-2 years', '1-2 years'],
  mid: ['mid', 'middle', 'intermediate', '2-4 years', '3-5 years', 'mid-level'],
  senior: ['senior', 'sr', '5+ years', '6+ years', 'experienced', 'expert'],
  lead: ['lead', 'principal', 'staff', 'architect', 'tech lead', 'team lead', 'head of']
};

const CURRENCY_SYMBOLS = {
  '$': 'USD',
  '€': 'EUR',
  '£': 'GBP',
  'zł': 'PLN',
  'PLN': 'PLN'
};

export function parseJobDescription(jd: string): SkillMatrix {
  const text = jd.toLowerCase();
  
  const lines = jd.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const title = lines[0] || 'Software Developer';
  
  const seniority = determineSeniority(text);
  
  const skills = {
    frontend: extractSkills(text, FRONTEND_SKILLS),
    backend: extractSkills(text, BACKEND_SKILLS),
    devops: extractSkills(text, DEVOPS_SKILLS),
    web3: extractSkills(text, WEB3_SKILLS),
    other: []
  };
  
  const { mustHave, niceToHave } = extractRequirements(jd);
  
  const salary = extractSalary(text);
  
  const summary = generateSummary(title, seniority, skills, mustHave);
  
  const result = {
    title,
    seniority,
    skills,
    mustHave,
    niceToHave,
    salary,
    summary
  };
  
  return SkillMatrixSchema.parse(result);
}

function determineSeniority(text: string): 'junior' | 'mid' | 'senior' | 'lead' | 'unknown' {
  for (const [level, keywords] of Object.entries(SENIORITY_KEYWORDS)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return level as 'junior' | 'mid' | 'senior' | 'lead';
    }
  }
  return 'unknown';
}

function extractSkills(text: string, skillList: string[]): string[] {
  const foundSkills: string[] = [];
  
  for (const skill of skillList) {
    if (text.includes(skill)) {
      foundSkills.push(skill);
    }
  }
  
  return [...new Set(foundSkills)];
}

function extractRequirements(jd: string): { mustHave: string[]; niceToHave: string[] } {
  const mustHave: string[] = [];
  const niceToHave: string[] = [];
  
  const lines = jd.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  let currentSection: 'mustHave' | 'niceToHave' | null = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lowerLine = line.toLowerCase();
    
    if ((lowerLine.includes('must have') && !lowerLine.includes('skills')) || 
        (lowerLine.includes('required') && !lowerLine.includes('skills')) ||
        lowerLine.includes('essential') || lowerLine.includes('mandatory') ||
        (lowerLine.includes('requirements:') && !lowerLine.includes('skills'))) {
      currentSection = 'mustHave';
      continue;
    }
    
    if (lowerLine.includes('nice to have') || lowerLine.includes('preferred') || 
        lowerLine.includes('bonus') || lowerLine.includes('plus') ||
        lowerLine.includes('optional') || lowerLine.includes('desired')) {
      currentSection = 'niceToHave';
      continue;
    }
    
    if (currentSection && (line.startsWith('-') || line.startsWith('•') || line.startsWith('*'))) {
      const cleanLine = line.replace(/^[-•*]\s*/, '').trim();
      if (cleanLine.length > 0) {
        if (currentSection === 'mustHave') {
          mustHave.push(cleanLine);
        } else {
          niceToHave.push(cleanLine);
        }
      }
    }
    else if (currentSection && line.length > 10 && !line.includes(':')) {
      if (!lowerLine.includes('skills') && !lowerLine.includes('experience') && 
          !lowerLine.includes('salary') && !lowerLine.includes('compensation')) {
        if (currentSection === 'mustHave') {
          mustHave.push(line);
        } else {
          niceToHave.push(line);
        }
      }
    }
    else if (lowerLine.includes('skills:') || lowerLine.includes('experience:') || 
             lowerLine.includes('salary') || lowerLine.includes('compensation') ||
             lowerLine.includes('about') || lowerLine.includes('description') ||
             lowerLine.includes('benefits') || lowerLine.includes('responsibilities')) {
      currentSection = null;
    }
  }
  
  if (mustHave.length === 0 && niceToHave.length === 0) {
    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      if (lowerLine.includes('required') || lowerLine.includes('must have') || 
          lowerLine.includes('essential') || lowerLine.includes('mandatory')) {
        mustHave.push(line.trim());
      }
      else if (lowerLine.includes('preferred') || lowerLine.includes('nice to have') || 
               lowerLine.includes('bonus') || lowerLine.includes('plus') ||
               lowerLine.includes('optional')) {
        niceToHave.push(line.trim());
      }
    }
  }
  
  return { mustHave, niceToHave };
}

function extractSalary(text: string): { currency: 'USD' | 'EUR' | 'PLN' | 'GBP'; min?: number; max?: number } | undefined {
  const salaryRegex = /([$€£]|zł|PLN)\s*(\d+)(?:k|000)?\s*[-–—]\s*(\d+)(?:k|000)?/i;
  const match = text.match(salaryRegex);
  
  if (match) {
    const currencySymbol = match[1];
    let min = parseInt(match[2]);
    let max = parseInt(match[3]);
    
    const originalMatch = match[0];
    if (originalMatch.toLowerCase().includes('k')) {
      min = min * 1000;
      max = max * 1000;
    }
    
    const currency = CURRENCY_SYMBOLS[currencySymbol as keyof typeof CURRENCY_SYMBOLS] || 'USD';
    
    return {
      currency: currency as 'USD' | 'EUR' | 'PLN' | 'GBP',
      min,
      max
    };
  }
  
  return undefined;
}

function generateSummary(
  title: string, 
  seniority: string, 
  skills: { frontend: string[]; backend: string[]; devops: string[]; web3: string[]; other: string[] },
  mustHave: string[]
): string {
  const allSkills = [...skills.frontend, ...skills.backend, ...skills.devops, ...skills.web3];
  const skillCount = allSkills.length;
  const requirementCount = mustHave.length;
  const domainCount = Object.keys(skills).filter(k => skills[k as keyof typeof skills].length > 0).length;
  
  let summary = `${title} for ${seniority} developer. Requires ${skillCount} technical skills across ${domainCount} domains. ${requirementCount} key requirements identified.`;
  
  const words = summary.split(' ');
  if (words.length > 60) {
    summary = `${title} for ${seniority} developer. ${skillCount} skills across ${domainCount} domains. ${requirementCount} requirements.`;
  }
  
  const finalWords = summary.split(' ');
  if (finalWords.length > 60) {
    summary = `${title} - ${seniority} developer with ${skillCount} skills and ${requirementCount} requirements.`;
  }
  
  const finalSummaryWords = summary.split(' ');
  if (finalSummaryWords.length > 60) {
    summary = finalSummaryWords.slice(0, 60).join(' ');
  }
  
  return summary;
}

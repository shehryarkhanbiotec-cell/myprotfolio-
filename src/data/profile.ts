export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  highlights: string;
}

export const PROFILE = {
  name: 'Shehryar Khan',
  fatherName: 'Sabeer',
  role: 'Full Stack Developer',
  location: 'Pakistan · Remote Worldwide',
  phone: '03319981174',
  email: 'shehryarkhancs@gmail.com',
  githubUrl: 'https://github.com/shehryarkhanbiotec-cell',
  linkedinUrl: 'https://www.linkedin.com/in/shehryar-khan-647322422/',
  headline: 'Engineering clean, resilient web applications from schema to interface.',
  subheadline:
    'Full Stack Developer specializing in React, TypeScript, Node.js, Express, and MongoDB. I design structured editorial interfaces backed by validated, production-ready APIs.',
  aboutParagraphs: [
    'I am Shehryar Khan (son of Sabeer), a Full Stack Developer focused on building reliable web platforms where frontend clarity and backend rigor work in tandem. My engineering approach pairs calm, accessible interfaces with well-structured REST APIs and clean database schemas.',
    'Across the stack, I work comfortably with React, Vite, and Tailwind CSS on the client alongside Node.js, Express, Mongoose, and MongoDB on the server—enforcing input validation, security headers, and predictable state management at every layer.',
  ],
  metrics: [
    { label: 'Core Stack', value: 'MERN + TS' },
    { label: 'Production Projects', value: '12+ Shipped' },
    { label: 'API Architecture', value: 'REST & Validation' },
    { label: 'Availability', value: 'Open to Roles' },
  ],
  heroImage: '/assets/aistudio/WhatsApp_Image_2026-10-03_at_3.57.17_PM_be2a3aba.jpeg',
};

export const EDUCATION: EducationItem[] = [
  {
    id: 'edu-1',
    degree: 'BS in Computer Science (Semester 5)',
    institution: 'Department of Computer Science',
    period: '2024 – Present',
    location: 'Pakistan',
    highlights:
      'Currently in Semester 5, studying Data Structures & Algorithms, Database Systems, Software Engineering, and Full-Stack Web Development.',
  },
  {
    id: 'edu-2',
    degree: 'FSc in Pre-Engineering',
    institution: 'Pakistan International Public School and College',
    period: '2021 – 2023',
    location: 'Pakistan',
    highlights:
      'Completed Higher Secondary School Certificate in Pre-Engineering with focus on Mathematics, Physics, and analytical problem solving.',
  },
  {
    id: 'edu-3',
    degree: 'Matriculation (Science)',
    institution: 'Pakistan International Public School and College',
    period: '2019 – 2021',
    location: 'Pakistan',
    highlights:
      'Completed Secondary School Certificate in Science with strong academic grounding in Mathematics and Computing fundamentals.',
  },
];

export function downloadPortfolioCv(): void {
  const cvHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Shehryar Khan - Curriculum Vitae</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #111827; max-width: 780px; margin: 40px auto; padding: 0 24px; line-height: 1.55; }
  h1 { margin: 0 0 4px; font-size: 28px; }
  .role { font-size: 16px; color: #2563EB; font-weight: 600; margin-bottom: 12px; }
  .meta { font-size: 13px; color: #4B5563; margin-bottom: 24px; border-bottom: 1px solid #E5E7EB; padding-bottom: 16px; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: 0.06em; color: #374151; border-bottom: 1px solid #E5E7EB; padding-bottom: 4px; margin-top: 24px; }
  ul { padding-left: 18px; }
  li { margin-bottom: 6px; }
</style>
</head>
<body>
  <h1>${PROFILE.name}</h1>
  <div class="role">${PROFILE.role}</div>
  <div class="meta">
    Father's Name: ${PROFILE.fatherName} &middot; Phone: ${PROFILE.phone} &middot; Email: ${PROFILE.email}<br/>
    GitHub: ${PROFILE.githubUrl} &middot; LinkedIn: ${PROFILE.linkedinUrl}
  </div>

  <h2>Profile Summary</h2>
  <p>${PROFILE.aboutParagraphs[0]}</p>

  <h2>Technical Skills</h2>
  <ul>
    <li><strong>Frontend:</strong> React.js, TypeScript, Tailwind CSS, HTML5, CSS3, Responsive UI</li>
    <li><strong>Backend:</strong> Node.js, Express.js, REST APIs, express-validator, Helmet, Rate Limiting</li>
    <li><strong>Database:</strong> MongoDB, Mongoose ODM, PostgreSQL</li>
    <li><strong>Tooling:</strong> Git, GitHub, Vite, Docker Basics</li>
  </ul>

  <h2>Selected Projects</h2>
  <ul>
    <li><strong>Personal Portfolio Website</strong> (React, Node.js, Express, MongoDB, Tailwind CSS) — Full-stack portfolio with contact form and project management.</li>
    <li><strong>CartCraft Commerce Suite</strong> (React, TypeScript, Node.js, Express, MongoDB) — Full-stack e-commerce storefront with inventory control and order analytics.</li>
    <li><strong>StudyNotes</strong> (React, Tailwind CSS, Node.js, Express, MongoDB) — Higher-education study hub organizing lecture notes and book materials across semesters.</li>
  </ul>

  <h2>Education</h2>
  <ul>
    ${EDUCATION.map(
      (edu) =>
        `<li><strong>${edu.degree}</strong> — ${edu.institution} (${edu.period})<br/>${edu.highlights}</li>`
    ).join('\n    ')}
  </ul>
</body>
</html>`;

  const blob = new Blob([cvHtml], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Shehryar-Khan-Full-Stack-Developer-CV.html';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

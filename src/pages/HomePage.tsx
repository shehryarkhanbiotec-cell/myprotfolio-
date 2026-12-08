import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import SkillsSection from '../components/SkillsSection';
import EducationSection from '../components/EducationSection';
import ProjectsSection from '../components/ProjectsSection';
import ContactSection from '../components/ContactSection';
import Footer from '../components/Footer';
import AdminModal from '../components/AdminModal';
import {
  fetchProjects,
  fetchSkills,
  type Project,
  type Skill,
} from '../services/api';

interface HomePageProps {
  theme: 'light' | 'dark';
  onToggleTheme: (next: 'light' | 'dark') => void;
}

export default function HomePage({ theme, onToggleTheme }: HomePageProps) {
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [skillsError, setSkillsError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const data = await fetchProjects();
      setProjects(data);
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const loadSkills = useCallback(async () => {
    setSkillsLoading(true);
    setSkillsError(null);
    try {
      const data = await fetchSkills();
      setSkills(data);
    } catch (err) {
      setSkillsError(err instanceof Error ? err.message : 'Unable to load skills.');
    } finally {
      setSkillsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
    void loadSkills();
  }, [loadProjects, loadSkills]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAFAF9] text-[#09090B] transition-colors duration-200 dark:bg-[#09090B] dark:text-[#FAFAFA]">
      <Navbar />
      <main>
        <Hero theme={theme} onToggleTheme={onToggleTheme} />
        <AboutSection />
        <SkillsSection
          skills={skills}
          loading={skillsLoading}
          error={skillsError}
          onRetry={loadSkills}
          isAdmin={Boolean(adminToken)}
          onOpenAdmin={() => setAdminModalOpen(true)}
        />
        <EducationSection />
        <ProjectsSection
          projects={projects}
          loading={projectsLoading}
          error={projectsError}
          onRetry={loadProjects}
          isAdmin={Boolean(adminToken)}
          onOpenAdmin={() => setAdminModalOpen(true)}
        />
        <ContactSection />
      </main>
      <Footer
        theme={theme}
        onToggleTheme={onToggleTheme}
        isAdmin={Boolean(adminToken)}
        onOpenAdmin={() => setAdminModalOpen(true)}
      />
      <AdminModal
        open={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
        projects={projects}
        skills={skills}
        onRefreshProjects={loadProjects}
        onRefreshSkills={loadSkills}
      />
    </div>
  );
}

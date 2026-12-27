"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import ScrollFloat from './ScrollFloat';
import ProjectModal from './ProjectModal';
import SpotlightCard from './SpotlightCard';
import './Projects.css';

export interface Project {
  title: string;
  badge: string;
  tags: string[];
  description: string;
  fullDescription?: string;
  role?: string;
  images?: string[];
  accent: string;
  bgAccent: string;
  textAccent: string;
  link: string;
}

const projects: Project[] = [
  {
    title: "AI-Enabled Smart Medical Kit",
    badge: "Patent Filed 🏅",
    tags: ["ML", "NLP", "Computer Vision", "Healthcare"],
    description: "AI-powered portable diagnostic device with ML diagnostics, NLP symptom checker, and computer vision medicine identification. Designed for rural environments.",
    fullDescription: "An end-to-end portable AI diagnostic device tailored for rural areas lacking immediate medical infrastructure. It integrates Machine Learning models for preliminary diagnostics, a Natural Language Processing module to act as a symptom checker, and Computer Vision to accurately identify medicines from images. This project aims to bridge the healthcare gap using accessible AI technology.",
    role: "Lead Developer & ML Engineer",
    images: ["/medical-kit-1.png", "/medical-kit-2.png", "/medical-kit-3.png"],
    accent: "accent-violet",
    bgAccent: "",
    textAccent: "text-violet",
    link: "#" // Add your GitHub or project link here
  },
  {
    title: "IoT-Enabled Automated Irrigation",
    badge: "35% Water Saved 💧",
    tags: ["Arduino", "IoT", "Sensors"],
    description: "Smart agriculture system using Arduino & soil moisture sensors. Automated irrigation via sensor fusion, reducing estimated water usage by ~35%.",
    fullDescription: "A smart agriculture framework built with Arduino and an array of IoT sensors (soil moisture, temperature, humidity). The system employs sensor fusion to intelligently automate irrigation cycles, ensuring crops receive precise watering. This approach not only optimized plant growth but also demonstrated a significant 35% reduction in overall water usage.",
    role: "Hardware & IoT Developer",
    images: ["/irrigation.jpg"],
    accent: "accent-cyan",
    bgAccent: "",
    textAccent: "text-cyan",
    link: "#" // Add your GitHub or project link here
  },
  {
    title: "Fingerprint-Based Voting System",
    badge: "NBA Presented 🏆",
    tags: ["Biometrics", "Hardware", "Security"],
    description: "Biometric authentication voting system eliminating impersonation. Selected and presented at NBA (National Board of Accreditation) college evaluation.",
    fullDescription: "A highly secure electronic voting system relying on biometric fingerprint authentication to completely eliminate voter impersonation and fraud. The system was designed with robust hardware integration and secure data logging. Its effectiveness and innovation led to it being selected for presentation during the prestigious National Board of Accreditation (NBA) college evaluation.",
    role: "Security Systems Engineer",
    images: ["/voting-group.jpg", "/voting-1.png", "/voting-2.png", "/voting-3.png", "/voting-4.png"],
    accent: "accent-emerald",
    bgAccent: "",
    textAccent: "text-emerald",
    link: "#" // Add your GitHub or project link here
  },
  {
    title: "Interactive Web Portfolio",
    badge: "Premium Design ✨",
    tags: ["Next.js", "React", "Three.js", "Framer Motion"],
    description: "High-end interactive personal portfolio featuring 3D elements, advanced animations, and premium glassmorphic UI design.",
    fullDescription: "A premium web portfolio developed to showcase work in a highly interactive environment. The project heavily utilizes Three.js for 3D elements, GSAP and Framer Motion for scroll-driven animations, and features stunning modern UI trends like glassmorphism to create a lasting impression.",
    role: "Frontend Developer & UI/UX Designer",
    images: [],
    accent: "accent-pink",
    bgAccent: "",
    textAccent: "text-pink",
    link: "https://achukatulu-kaif.vercel.app/"
  },
  {
    title: "SkillOrbit – Student Skill Analytics",
    badge: "EdTech 🎓",
    tags: ["React", "Three.js", "FastAPI", "scikit-learn"],
    description: "Maps each student's skills, finds the gaps for their target career and builds a personal learning path.",
    fullDescription: "A learning analytics platform for students and faculty. It scores skills from tests, projects and courses, compares them with career roles, and orders the next topics to study. It includes an interactive 3D skill map, an adaptive AI tutor, a what-if simulator, a weekly study planner and PDF skill reports.",
    images: ["/skillorbit-1.png", "/skillorbit-2.png"],
    accent: "accent-violet",
    bgAccent: "",
    textAccent: "text-violet",
    link: "#"
  },
  {
    title: "KrishiGate – Farming Assistant",
    badge: "Multilingual 🌾",
    tags: ["React", "FastAPI", "Gemini", "RAG"],
    description: "Farming chatbot in English, Tamil, Telugu and Tanglish that names the crop guide page behind its answers.",
    fullDescription: "A farming assistant prototype for Tamil Nadu. Crop answers come from agricultural university guides and name the page used. Pesticide questions are checked by fixed rules against the official approved and banned lists, never decided by the AI model. It also includes voice support and a human review area.",
    images: [],
    accent: "accent-emerald",
    bgAccent: "",
    textAccent: "text-emerald",
    link: "#"
  },
  {
    title: "NeuroScreen – Autism Screening Support",
    badge: "Healthcare AI 🧠",
    tags: ["React", "FastAPI", "Explainable AI", "Computer Vision"],
    description: "Screening support tool with an adaptive questionnaire that holds back when it is not certain.",
    fullDescription: "A research project that supports early autism screening. The questionnaire adapts to earlier answers so fewer questions are needed, and uncertain cases are flagged instead of forcing a yes or no result. Explainable AI shows what influenced each result. It supports screening and does not replace a clinical diagnosis.",
    images: [],
    accent: "accent-cyan",
    bgAccent: "",
    textAccent: "text-cyan",
    link: "https://autism-disorder-analyzer.vercel.app"
  },
  {
    title: "VitaSense – Wearable Health Monitoring",
    badge: "Health Tech ⌚",
    tags: ["React", "TypeScript", "FastAPI", "Signal Processing"],
    description: "Wearable data dashboard designed to reduce false heart-rate alerts by checking for movement.",
    fullDescription: "A health monitoring research platform that analyses heart-rate and motion signals from wearables. It includes dashboards, replay of recorded sensor data, trends, alerts and an AI health companion, along with a benchmark comparing different ways to reduce false alarms.",
    images: [],
    accent: "accent-pink",
    bgAccent: "",
    textAccent: "text-pink",
    link: "https://vitasense-health-tracker.vercel.app"
  },
  {
    title: "Adaptive BB84 Quantum Cryptography",
    badge: "Research 🔐",
    tags: ["Python", "Qiskit", "Streamlit", "Machine Learning"],
    description: "Simulates quantum key exchange, detects unsafe channel conditions and restarts key generation.",
    fullDescription: "A simulation of the BB84 quantum key distribution protocol over noisy and lossy channels, including eavesdropping. When conditions are unsafe, the framework discards the compromised key and adapts its next attempt. Safe keys go through error correction and privacy amplification before being used for encryption.",
    images: [],
    accent: "accent-violet",
    bgAccent: "",
    textAccent: "text-violet",
    link: "#"
  },
  {
    title: "Animal Health & Species Detector",
    badge: "Computer Vision 🐾",
    tags: ["Python", "FastAPI", "TensorFlow", "Grad-CAM"],
    description: "Identifies an animal from a photo, screens for skin conditions and shows what the model looked at.",
    fullDescription: "A machine learning web app that first recognises the species, then sends dog, cat and cattle photos to a dedicated skin condition model. Heatmaps show which part of the image influenced the result, and a virtual advisor gives general care guidance. It is a research project and does not replace a vet.",
    images: [],
    accent: "accent-emerald",
    bgAccent: "",
    textAccent: "text-emerald",
    link: "#"
  },
  {
    title: "HireSpace – Job Portal",
    badge: "Full Stack 💼",
    tags: ["React", "Vite", "JavaScript"],
    description: "Job portal demo where candidates search and apply, and recruiters post jobs and manage applicants.",
    fullDescription: "A job portal demo with separate candidate and recruiter views. Candidates can filter jobs, apply with a resume and follow their application status. Recruiters can post and close vacancies, review applicants and move them through each hiring stage.",
    images: [],
    accent: "accent-cyan",
    bgAccent: "",
    textAccent: "text-cyan",
    link: "https://hirespace-kappa.vercel.app"
  },
  {
    title: "Aura Quiz – Online Assessments",
    badge: "EdTech 📝",
    tags: ["React", "TypeScript", "Express", "Tailwind CSS"],
    description: "Quiz platform with quiz creation, timed tests and performance analytics.",
    fullDescription: "An online quiz platform with a dashboard, quiz builder, timed quiz screen and analytics page, designed for educators and learners.",
    images: [],
    accent: "accent-violet",
    bgAccent: "",
    textAccent: "text-violet",
    link: "https://aura-quiz-omega.vercel.app"
  }
];

const spotlightColors: Record<string, `rgba(${number}, ${number}, ${number}, ${number})`> = {
  "accent-violet": "rgba(139, 92, 246, 0.25)",
  "accent-cyan": "rgba(6, 182, 212, 0.25)",
  "accent-emerald": "rgba(16, 185, 129, 0.25)",
  "accent-pink": "rgba(236, 72, 153, 0.25)",
};

const Projects: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (

    <section id="projects" className="projects-section">
      <div className="projects-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="projects-header"
        >
          <ScrollFloat
            animationDuration={1}
            ease="back.inOut(2)"
            scrollStart="center bottom+=50%"
            scrollEnd="bottom bottom-=40%"
            stagger={0.03}
            containerClassName="mb-4"
            textClassName="projects-title"
          >
            Featured Projects
          </ScrollFloat>
        </motion.div>

        <div className="projects-grid">
          {projects.map((project, idx) => (
            <motion.div
              key={project.title}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (idx % 3) * 0.15 }}
            >
              <SpotlightCard
                spotlightColor={spotlightColors[project.accent]}
                className={`project-card ${project.accent}`}
              >
                {/* Badge */}
                <div className="project-badge">
                  {project.badge}
                </div>

                <h3 className="project-title">
                  {project.title}
                </h3>

                <p className="project-desc">
                  {project.description}
                </p>

                <div className="project-tags">
                  {project.tags.map(tag => (
                    <span key={tag} className={`project-tag ${project.textAccent}`}>
                      {tag}
                    </span>
                  ))}
                </div>

                <button 
                  className={`project-btn ${project.textAccent}`}
                  onClick={() => setSelectedProject(project)}
                >
                  View Details <ArrowRight size={16} />
                </button>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <ProjectModal 
            project={selectedProject} 
            onClose={() => setSelectedProject(null)} 
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;

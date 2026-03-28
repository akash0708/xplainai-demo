"use client";

import Navbar from "@/components/Navbar";
import AnimatedBackground from "@/components/AnimatedBackground";
import HeroSection from "@/components/HeroSection";
import FeatureCard from "@/components/FeatureCard";
import { Film, Brain, Mic, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <AnimatedBackground />
      <Navbar />

      <HeroSection />

      <section className="relative py-24 px-6 z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4">
              Transform Learning into{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Visual Experience
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Powered by AI, inspired by mathematical elegance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={Film}
              title="Animated Visual Explanations"
              description="Watch complex concepts unfold through beautiful, mathematically-inspired animations that make abstract ideas tangible and memorable."
              index={0}
            />
            <FeatureCard
              icon={Brain}
              title="Step-by-step AI Reasoning"
              description="Follow the AI's thought process as it breaks down intricate topics into digestible visual components, revealing hidden patterns."
              index={1}
            />
            <FeatureCard
              icon={Mic}
              title="Voice-synced Learning"
              description="Immerse yourself in synchronized narration that guides you through each visualization, creating a cohesive learning experience."
              index={2}
            />
          </div>
        </div>
      </section>

      <section className="relative py-24 px-6 z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">
              From question to visualization in three elegant steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary via-accent to-primary hidden md:block" />

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0 }}
              className="relative"
            >
              <div className="bg-card border border-border rounded-xl p-8 hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/10 relative z-10">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-primary">
                  1
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">Input</h3>
                <p className="text-muted-foreground text-center">
                  Share your concept through text or upload an image. Our AI
                  analyzes your topic to understand its core principles.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative"
            >
              <div className="bg-card border border-border rounded-xl p-8 hover:border-accent/50 transition-all hover:shadow-xl hover:shadow-accent/10 relative z-10">
                <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-accent">
                  2
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">
                  Reasoning
                </h3>
                <p className="text-muted-foreground text-center">
                  Watch as AI breaks down complexity into visual building
                  blocks, identifying key relationships and patterns.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="relative"
            >
              <div className="bg-card border border-border rounded-xl p-8 hover:border-primary/50 transition-all hover:shadow-xl hover:shadow-primary/10 relative z-10">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-primary">
                  3
                </div>
                <h3 className="text-2xl font-bold mb-3 text-center">
                  Visualization
                </h3>
                <p className="text-muted-foreground text-center">
                  Experience your concept come alive through stunning animations
                  that reveal the beauty of understanding.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="relative py-24 px-6 z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-5xl font-bold mb-6">
              Ready to See Differently?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join the revolution in visual learning
            </p>
            <motion.a
              href="/interact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-all text-lg font-semibold group glow"
            >
              Start Visualizing
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </motion.div>
        </div>
      </section>

      <footer className="relative py-12 px-6 border-t border-border z-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center text-muted-foreground">
            <p className="mb-2">
              Inspired by the elegance of mathematical visualization
            </p>
            <p className="text-sm">
              © 2026 XplainAI. Transforming ideas into understanding.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

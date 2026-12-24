"use client";

import { useState } from "react";
import * as motion from "motion/react-client";
import { Mail, Github, Linkedin, Code2, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { fadeUp, viewportOnce } from "@/app/lib/motion";
import { usePortfolio } from "@/app/context/PortfolioContext";
import SectionHeading from "./SectionHeading";
import SectionWrapper from "./SectionWrapper";
import Button from "./Button";

const inputClasses =
  "w-full px-3.5 py-2.5 text-sm outline-none border border-border rounded-lg bg-card text-text placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors";

const labelClasses = "mb-1.5 block text-xs font-medium text-text-secondary";

const errorClasses = "text-danger text-xs mt-1.5";

const FIELDS = [
  { name: "name", label: "Name", type: "text", placeholder: "Your name" },
  { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
  { name: "subject", label: "Subject", type: "text", placeholder: "What's this about?" },
];

const validate = (data) => {
  const errors = {};
  if (!data.name.trim()) errors.name = "Name is required.";
  if (!data.email.trim()) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!data.subject.trim()) errors.subject = "Subject is required.";
  if (!data.message.trim()) errors.message = "Message is required.";
  return errors;
};

const Contact = () => {
  const { profile: personal } = usePortfolio();
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const onSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    const validationErrors = validate(data);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setStatus("loading");
    formData.append("access_key", "f325c04c-c727-4c9c-a008-38c75155d521");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const result = await response.json();

      if (result.success) {
        setStatus("success");
        event.target.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const links = [
    { label: personal.email, href: `mailto:${personal.email}`, icon: Mail, external: false, caption: "Email" },
    { label: "LinkedIn", href: personal.links.linkedin, icon: Linkedin, external: true, caption: "Profile" },
    { label: "GitHub", href: personal.links.github, icon: Github, external: true, caption: "Code" },
    { label: "LeetCode", href: personal.links.leetcode, icon: Code2, external: true, caption: "Algorithms" },
  ];

  return (
    <SectionWrapper id="contact" bordered>
      <SectionHeading
        index="07"
        eyebrow="Contact"
        title="Let's build something useful."
        subtitle="Open to engineering roles, product collaborations, and technical conversations."
      />

      <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-16 items-start">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className="border-t border-border divide-y divide-border"
        >
          {links.map((item) => (
            <a
              key={item.caption}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noreferrer" : undefined}
              className="group flex items-center justify-between gap-4 py-4 text-sm transition-colors hover:text-accent"
            >
              <span className="flex items-center gap-3 text-text-secondary group-hover:text-accent min-w-0">
                <item.icon className="w-4 h-4 shrink-0 text-text-muted group-hover:text-accent transition-colors" aria-hidden="true" />
                <span className="truncate font-medium">{item.label}</span>
              </span>
              <span className="font-mono text-xs text-text-muted shrink-0">
                {item.caption}
              </span>
            </a>
          ))}
        </motion.div>

        <motion.form
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          onSubmit={onSubmit}
          noValidate
          className="rounded-xl border border-border bg-card p-6 sm:p-7 flex flex-col gap-5"
        >
          <div className="grid sm:grid-cols-2 gap-5">
            {FIELDS.slice(0, 2).map((field) => (
              <div key={field.name}>
                <label htmlFor={field.name} className={labelClasses}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  id={field.name}
                  placeholder={field.placeholder}
                  aria-invalid={Boolean(errors[field.name])}
                  aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
                  className={inputClasses}
                />
                {errors[field.name] && (
                  <p id={`${field.name}-error`} className={errorClasses}>
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="subject" className={labelClasses}>
              Subject
            </label>
            <input
              type="text"
              name="subject"
              id="subject"
              placeholder="What's this about?"
              aria-invalid={Boolean(errors.subject)}
              aria-describedby={errors.subject ? "subject-error" : undefined}
              className={inputClasses}
            />
            {errors.subject && (
              <p id="subject-error" className={errorClasses}>
                {errors.subject}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="message" className={labelClasses}>
              Message
            </label>
            <textarea
              name="message"
              id="message"
              rows="5"
              placeholder="Share a bit about the role, project, or timeline."
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "message-error" : undefined}
              className={inputClasses}
            />
            {errors.message && (
              <p id="message-error" className={errorClasses}>
                {errors.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={status === "loading"}
            >
              Send Message
            </Button>

            <div aria-live="polite" className="text-sm">
              {status === "success" && (
                <p className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Message sent. I&apos;ll get back to you soon.
                </p>
              )}
              {status === "error" && (
                <p className="flex items-center gap-2 text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Something went wrong. Please email me directly.
                </p>
              )}
            </div>
          </div>
        </motion.form>
      </div>
    </SectionWrapper>
  );
};

export default Contact;

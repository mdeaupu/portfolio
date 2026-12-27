"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { contactSchema, CONTACT_SUBJECT_OPTIONS, type ContactFormData } from "@/lib/contact-schema";

export function ContactForm() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
    website: "", // Honeypot
  });
  
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setErrorMessage("");
    setStatus("submitting");

    // Client-side validation
    const result = contactSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof ContactFormData, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof ContactFormData;
        if (field) {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      setStatus("idle");
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Failed to send message");
        
        // Handle field-specific errors from server
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        return;
      }

      // Success - reset form only when server confirms
      setStatus("success");
      setFormData({
        name: "",
        email: "",
        subject: "General Inquiry",
        message: "",
        website: "",
      });
      
      // Reset success message after 5 seconds
      setTimeout(() => setStatus("idle"), 5000);
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
      setErrorMessage("Network error. Please try again.");
    }
  };

  const messageLength = formData.message.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Success message */}
      {status === "success" && (
        <div className="p-4 rounded-lg bg-success/10 border border-success/20 text-success">
          <p className="text-sm font-medium">Your message has been sent successfully!</p>
        </div>
      )}

      {/* Error message */}
      {status === "error" && errorMessage && (
        <div className="p-4 rounded-lg bg-danger/10 border border-danger/20 text-danger">
          <p className="text-sm font-medium">{errorMessage}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
            Name *
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full px-4 py-3 rounded-xl border ${
              errors.name ? "border-danger" : "border-border"
            } bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20`}
            placeholder="Your name"
            disabled={status === "submitting"}
          />
          {errors.name && <p className="text-sm text-danger mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
            Email *
          </label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`w-full px-4 py-3 rounded-xl border ${
              errors.email ? "border-danger" : "border-border"
            } bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20`}
            placeholder="your@email.com"
            disabled={status === "submitting"}
          />
          {errors.email && <p className="text-sm text-danger mt-1">{errors.email}</p>}
        </div>
      </div>

      {/* Subject */}
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-2">
          Subject *
        </label>
        <select
          id="subject"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value as typeof formData.subject })}
          className={`w-full px-4 py-3 rounded-xl border ${
            errors.subject ? "border-danger" : "border-border"
          } bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20`}
          disabled={status === "submitting"}
        >
          {CONTACT_SUBJECT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.subject && <p className="text-sm text-danger mt-1">{errors.subject}</p>}
      </div>

      {/* Message */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="message" className="block text-sm font-medium text-foreground">
            Message *
          </label>
          <span className={`text-sm ${messageLength > 2000 ? "text-danger" : "text-foreground-muted"}`}>
            {messageLength} / 2000
          </span>
        </div>
        <textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          rows={6}
          className={`w-full px-4 py-3 rounded-xl border ${
            errors.message ? "border-danger" : "border-border"
          } bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none`}
          placeholder="Tell me about your project, collaboration idea, or inquiry..."
          disabled={status === "submitting"}
        />
        {errors.message && <p className="text-sm text-danger mt-1">{errors.message}</p>}
      </div>

      {/* Honeypot field - hidden from users */}
      <input
        type="text"
        name="website"
        value={formData.website}
        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {/* Submit button */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? (
          <>Sending...</>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}

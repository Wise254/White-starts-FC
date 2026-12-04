import React from "react";
import { motion } from "motion/react";
import type { ManagementMember } from "../../../lib/data";

interface ManagementCardProps {
  member: ManagementMember;
}

export const ManagementCard: React.FC<ManagementCardProps> = ({ member }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover="hover"
      style={{
        position: "relative",
        borderRadius: "1rem",
        overflow: "hidden",
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.1)",
        cursor: "default",
        aspectRatio: "1 / 1.15",
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
      }}
    >
      <motion.img
        src={member.image}
        alt={`${member.name}, ${member.role}`}
        loading="lazy"
        decoding="async"
        width={400}
        height={460}
        variants={{ hover: { scale: 1.05 } }}
        transition={{ duration: 0.5 }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          position: "absolute",
          filter: "grayscale(15%) brightness(0.85)",
        }}
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.src.endsWith("/_placeholder.jpg")) {
            img.src = "/images/management/_placeholder.jpg";
          }
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(5,11,20,1) 0%, rgba(5,11,20,0.5) 35%, transparent 70%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "1.25rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
        <span
          style={{
            background: "var(--gold)",
            color: "var(--royal-blue)",
            padding: "0.2rem 0.6rem",
            borderRadius: "0.25rem",
            fontSize: "0.7rem",
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            width: "fit-content",
            marginBottom: "0.5rem",
          }}
        >
          {member.role}
        </span>

        <h3
          style={{
            fontSize: "1.2rem",
            color: "white",
            lineHeight: 1.15,
            margin: 0,
            fontFamily: "var(--font-heading)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
          }}
        >
          {member.name}
        </h3>

        {member.joined_year && (
          <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>
            Joined {member.joined_year}
          </p>
        )}

        {member.bio && (
          <motion.p
            variants={{
              initial: { height: 0, opacity: 0, marginTop: 0 },
              hover: { height: "auto", opacity: 1, marginTop: "0.75rem" },
            }}
            initial="initial"
            transition={{ duration: 0.3 }}
            style={{
              overflow: "hidden",
              fontSize: "0.78rem",
              lineHeight: 1.4,
              color: "rgba(255,255,255,0.75)",
              margin: 0,
            }}
          >
            {member.bio}
          </motion.p>
        )}
      </div>
    </motion.div>
  );
};
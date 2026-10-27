const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, ".env") });
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function seedMeritCoreData() {
  const client = await pool.connect();

  try {
    console.log("[Seed] Starting authentic Ghanaian career ecosystem seed for MERIT-CORE...");
    await client.query("BEGIN");

    // 1. Seed Skills Catalog
    const skillsList = [
      // Existing technical skills (unchanged)
      { name: "React.js", slug: "reactjs", category: "Frontend Engineering", description: "Component-driven web development, state management, and modern hooks.", is_physical_skill: false },
      { name: "Node.js", slug: "nodejs", category: "Backend Engineering", description: "Event-driven server runtime, REST APIs, and microservices.", is_physical_skill: false },
      { name: "PostgreSQL", slug: "postgresql", category: "Database & Storage", description: "Relational database modeling, complex indexing, ACID compliance, and query optimization.", is_physical_skill: false },
      { name: "Python", slug: "python", category: "Backend Engineering", description: "Object-oriented scripting, FastAPI/Django, and asynchronous data pipelines.", is_physical_skill: false },
      { name: "Flutter & Dart", slug: "flutter-dart", category: "Mobile Engineering", description: "Cross-platform mobile UI development for Android and iOS.", is_physical_skill: false },
      { name: "Docker & Containerization", slug: "docker", category: "DevOps & Cloud", description: "Containerized environments, multi-stage builds, and container orchestration.", is_physical_skill: false },
      { name: "TypeScript", slug: "typescript", category: "Frontend Engineering", description: "Static type systems, strict compilation, and scalable full-stack codebases.", is_physical_skill: false },
      { name: "FastAPI", slug: "fastapi", category: "Backend Engineering", description: "High-performance Python ASGI web framework with automatic OpenAPI documentation.", is_physical_skill: false },
      { name: "Mobile Money & Payment APIs", slug: "momo-apis", category: "Fintech & Integrations", description: "GhIPSS, MTN MoMo, Telecel Cash, and Paystack webhook integrations.", is_physical_skill: false },
      { name: "Data Analytics & SQL", slug: "data-analytics", category: "Data Science", description: "Exploratory data analysis, aggregation pipelines, and business intelligence dashboards.", is_physical_skill: false },
      // Business & Administration
      { name: "Bookkeeping", slug: "bookkeeping", category: "Business & Administration", description: "Financial record-keeping, ledger maintenance, and basic accounting for small businesses.", is_physical_skill: false },
      { name: "Customer Service", slug: "customer-service", category: "Business & Administration", description: "Client-facing support, inquiry handling, and customer relationship management.", is_physical_skill: false },
      { name: "Office Administration", slug: "office-administration", category: "Business & Administration", description: "Office operations, scheduling, documentation, and general administrative support.", is_physical_skill: false },
      { name: "Sales", slug: "sales", category: "Business & Administration", description: "Sales techniques, lead generation, negotiation, and revenue growth.", is_physical_skill: false },
      // Trades & Construction (physical)
      { name: "Carpentry", slug: "carpentry", category: "Trades & Construction", description: "Woodworking, furniture making, and structural carpentry for buildings.", is_physical_skill: true },
      { name: "Electrical Installation", slug: "electrical-installation", category: "Trades & Construction", description: "Electrical wiring, panel installation, and building electrical systems.", is_physical_skill: true },
      { name: "Plumbing", slug: "plumbing", category: "Trades & Construction", description: "Pipe installation, water systems, and sanitation plumbing.", is_physical_skill: true },
      { name: "Masonry", slug: "masonry", category: "Trades & Construction", description: "Bricklaying, block work, and concrete structure construction.", is_physical_skill: true },
      // Hospitality & Services
      { name: "Catering", slug: "catering", category: "Hospitality & Services", description: "Food preparation, event catering, and hospitality service management.", is_physical_skill: false },
      { name: "Hairdressing & Barbering", slug: "hairdressing-barbering", category: "Hospitality & Services", description: "Hair cutting, styling, and barbering services.", is_physical_skill: false },
      { name: "Housekeeping", slug: "housekeeping", category: "Hospitality & Services", description: "Cleaning, room maintenance, and hospitality housekeeping operations.", is_physical_skill: false },
      // Agriculture
      { name: "Crop Farming", slug: "crop-farming", category: "Agriculture", description: "Cultivation of food and cash crops, planting, and harvest management.", is_physical_skill: false },
      { name: "Livestock Management", slug: "livestock-management", category: "Agriculture", description: "Animal husbandry, livestock rearing, and farm animal care.", is_physical_skill: false },
      { name: "Agribusiness", slug: "agribusiness", category: "Agriculture", description: "Agricultural business operations, supply chain, and farm enterprise management.", is_physical_skill: false },
      // Creative & Media
      { name: "Graphic Design", slug: "graphic-design", category: "Creative & Media", description: "Visual design, branding, and digital/print media production.", is_physical_skill: false },
      { name: "Photography", slug: "photography", category: "Creative & Media", description: "Still-image capture, photo editing, and visual storytelling.", is_physical_skill: false },
      { name: "Content Writing", slug: "content-writing", category: "Creative & Media", description: "Article, blog, and copywriting for digital and print media.", is_physical_skill: false },
      // Vocational/Technical Trades (physical)
      { name: "Automotive Repair", slug: "automotive-repair", category: "Vocational/Technical Trades", description: "Vehicle maintenance, diagnostics, and automotive repair.", is_physical_skill: true },
      { name: "Welding", slug: "welding", category: "Vocational/Technical Trades", description: "Metal joining, fabrication, and welding techniques.", is_physical_skill: true },
      { name: "Tailoring & Dressmaking", slug: "tailoring-dressmaking", category: "Vocational/Technical Trades", description: "Garment construction, clothing alteration, and tailoring.", is_physical_skill: true }
    ];

    const skillMap = {};
    for (const sk of skillsList) {
      const res = await client.query(
        `INSERT INTO skills (name, slug, category, description, is_physical_skill)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description, category = EXCLUDED.category, is_physical_skill = EXCLUDED.is_physical_skill
         RETURNING id, name`,
        [sk.name, sk.slug, sk.category, sk.description, sk.is_physical_skill]
      );
      skillMap[sk.name] = res.rows[0].id;
    }
    console.log(`[Seed] Seeded ${Object.keys(skillMap).length} skills into catalog.`);

    // 2. Seed Real Ghanaian Organizations
    const organizations = [
      {
        name: "Hubtel Ghana",
        type: "hiring_partner",
        description: "Ghana's premier messaging, payments, and commerce platform empowering local merchants.",
        website: "https://hubtel.com",
        email: "talent@hubtel.com",
        is_verified: true
      },
      {
        name: "Zeepay Ghana",
        type: "hiring_partner",
        description: "The fastest growing mobile money and cross-border remittance aggregator across 20+ African countries.",
        website: "https://myzeepay.com",
        email: "careers@zeepay.com",
        is_verified: true
      },
      {
        name: "mPharma",
        type: "hiring_partner",
        description: "Tech-enabled healthcare enterprise managing prescription drug supply chains across Africa.",
        website: "https://mpharma.com",
        email: "engineering@mpharma.com",
        is_verified: true
      },
      {
        name: "Paystack Ghana",
        type: "hiring_partner",
        description: "Modern online and offline payment gateway powering growth for Ghanaian commerce.",
        website: "https://paystack.com",
        email: "recruitment@paystack.com",
        is_verified: true
      },
      {
        name: "Kwame Nkrumah University of Science and Technology (KNUST)",
        type: "university",
        description: "Department of Computer Science & Electrical Engineering, Kumasi.",
        website: "https://knust.edu.gh",
        email: "verifications@knust.edu.gh",
        is_verified: true
      },
      {
        name: "University of Ghana (UG Legon)",
        type: "university",
        description: "Department of Computer Science, School of Physical & Mathematical Sciences, Legon.",
        website: "https://ug.edu.gh",
        email: "cs.verifier@ug.edu.gh",
        is_verified: true
      },
      {
        name: "Ashesi University",
        type: "university",
        description: "Computer Science and MIS Faculty Capstone Review Committee, Berekuso.",
        website: "https://ashesi.edu.gh",
        email: "verifications@ashesi.edu.gh",
        is_verified: true
      },
      {
        name: "ALX Africa Ghana",
        type: "training_provider",
        description: "Rigorous software engineering and tech career training hub, Airport City, Accra.",
        website: "https://alxafrica.com",
        email: "admin@alx.gh",
        is_verified: true
      }
    ];

    const orgMap = {};
    for (const org of organizations) {
      let res = await client.query(
        `SELECT id FROM organizations WHERE name = $1 LIMIT 1`,
        [org.name]
      );
      if (res.rows.length === 0) {
        res = await client.query(
          `INSERT INTO organizations (name, organization_type, description, website, email, is_verified)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
          [org.name, org.type, org.description, org.website, org.email, org.is_verified]
        );
      }
      orgMap[org.name] = res.rows[0].id;
    }
    console.log(`[Seed] Seeded ${Object.keys(orgMap).length} organizations.`);

    // 3. Seed Users (Demo Accounts with hashed password 'demo1234')
    const defaultPasswordHash = await bcrypt.hash("demo1234", 10);

    const demoUsers = [
      {
        full_name: "Kwame Mensah",
        email: "kwame.mensah@meritcore.demo",
        role: "member",
        is_verified: true,
        institution: "Kwame Nkrumah University of Science and Technology (KNUST)",
        degree: "BSc Computer Science",
        field: "Software Engineering",
        year: 2024,
        skills_summary: "Full-stack developer with verified capstone projects in React, Node.js, and PostgreSQL. Focused on reliable financial ledger systems.",
        career_interests: "Full-Stack Engineer, Backend Developer, Fintech Platform Engineer"
      },
      {
        full_name: "Ama Boateng",
        email: "ama.boateng@meritcore.demo",
        role: "member",
        is_verified: true,
        institution: "Ashesi University",
        degree: "BSc Management Information Systems",
        field: "Mobile & Product Engineering",
        year: 2024,
        skills_summary: "Mobile engineer specializing in Flutter and Payment API integrations with production-tested project evidence.",
        career_interests: "Mobile Developer, Frontend Engineer, Product Architect"
      },
      {
        full_name: "Kofi Owusu",
        email: "kofi.owusu@meritcore.demo",
        role: "member",
        is_verified: true,
        institution: "ALX Africa Ghana",
        degree: "Software Engineering Certificate",
        field: "Cloud Systems & Python",
        year: 2025,
        skills_summary: "Self-driven backend developer skilled in Python, FastAPI, and Dockerized microservices.",
        career_interests: "Backend Developer, Cloud Infrastructure, DevOps"
      },
      {
        full_name: "Hubtel Talent Acquisition",
        email: "talent@hubtel.com",
        role: "hiring_partner",
        is_verified: true,
        orgName: "Hubtel Ghana"
      },
      {
        full_name: "Zeepay People Operations",
        email: "careers@zeepay.com",
        role: "hiring_partner",
        is_verified: true,
        orgName: "Zeepay Ghana"
      },
      {
        full_name: "mPharma Engineering Recruiting",
        email: "engineering@mpharma.com",
        role: "hiring_partner",
        is_verified: true,
        orgName: "mPharma"
      },
      {
        full_name: "Dr. Emmanuel Addo (KNUST Verifier)",
        email: "verifications@knust.edu.gh",
        role: "university_admin",
        is_verified: true,
        orgName: "Kwame Nkrumah University of Science and Technology (KNUST)"
      },
      {
        full_name: "Prof. Abena Osei (UG Legon Verifier)",
        email: "cs.verifier@ug.edu.gh",
        role: "university_admin",
        is_verified: true,
        orgName: "University of Ghana (UG Legon)"
      },
      {
        full_name: "MERIT-CORE Platform Admin",
        email: "admin@meritcore.org",
        role: "platform_admin",
        is_verified: true
      }
    ];

    const userMap = {};
    for (const u of demoUsers) {
      let res = await client.query(
        `SELECT id FROM users WHERE email = $1 LIMIT 1`,
        [u.email]
      );
      if (res.rows.length === 0) {
        res = await client.query(
          `INSERT INTO users (full_name, email, password_hash, role, is_verified)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [u.full_name, u.email, defaultPasswordHash, u.role, u.is_verified]
        );
      } else {
        await client.query(
          `UPDATE users SET password_hash = $1, role = $2, is_verified = $3 WHERE email = $4`,
          [defaultPasswordHash, u.role, u.is_verified, u.email]
        );
      }
      const userId = res.rows[0].id;
      userMap[u.email] = userId;

      // Seed student profile if member
      if (u.role === "member") {
        await client.query(
          `INSERT INTO student_profiles (user_id, biography, institution_name, degree_name, field_of_study, graduation_year, skills_summary, career_interests)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (user_id) DO UPDATE SET
             biography = EXCLUDED.biography,
             institution_name = EXCLUDED.institution_name,
             degree_name = EXCLUDED.degree_name,
             field_of_study = EXCLUDED.field_of_study,
             graduation_year = EXCLUDED.graduation_year,
             skills_summary = EXCLUDED.skills_summary,
             career_interests = EXCLUDED.career_interests`,
          [
            userId,
            u.skills_summary,
            u.institution,
            u.degree,
            u.field,
            u.year,
            u.skills_summary,
            u.career_interests
          ]
        );
      }

      // Link organization membership if applicable
      if (u.orgName && orgMap[u.orgName]) {
        await client.query(
          `INSERT INTO organization_memberships (user_id, organization_id, role)
           VALUES ($1, $2, $3)
           ON CONFLICT (user_id, organization_id) DO NOTHING`,
          [userId, orgMap[u.orgName], u.role === "hiring_partner" ? "employer" : "company_admin"]
        );
      }
    }
    console.log(`[Seed] Seeded ${Object.keys(userMap).length} users and profiles.`);

    // 4. Seed Member Skills with Verifiable Evidence
    const kwameId = userMap["kwame.mensah@meritcore.demo"];
    const amaId = userMap["ama.boateng@meritcore.demo"];
    const knustOrgId = orgMap["Kwame Nkrumah University of Science and Technology (KNUST)"];
    const ashesiOrgId = orgMap["Ashesi University"];

    if (kwameId) {
      const kwameSkills = [
        {
          skill: "React.js",
          self: 3,
          verified: 3,
          status: "verified",
          evidenceTitle: "Ghana E-Commerce Merchant Dashboard (Capstone)",
          evidenceUrl: "https://github.com/kwamemensah/accra-merchant-portal",
          evidenceType: "capstone",
          orgId: knustOrgId,
          notes: "Certified by KNUST CS Faculty: Excellent component hierarchy, custom hooks, and responsive UX."
        },
        {
          skill: "Node.js",
          self: 3,
          verified: 3,
          status: "verified",
          evidenceTitle: "GhIPSS MoMo Payment Aggregator API",
          evidenceUrl: "https://github.com/kwamemensah/gh-payment-engine",
          evidenceType: "github_repo",
          orgId: knustOrgId,
          notes: "Audited code quality: Robust idempotency keys, JWT auth, and clean service layers."
        },
        {
          skill: "PostgreSQL",
          self: 3,
          verified: 2,
          status: "verified",
          evidenceTitle: "Relational Banking Ledger Schema & Stress Test",
          evidenceUrl: "https://github.com/kwamemensah/sql-ledger-benchmarks",
          evidenceType: "coursework",
          orgId: knustOrgId,
          notes: "Demonstrated strong knowledge of ACID transactions and composite index optimization."
        },
        {
          skill: "Docker & Containerization",
          self: 2,
          verified: null,
          status: "pending",
          evidenceTitle: "Multi-container Docker Compose for Local Microservices",
          evidenceUrl: "https://github.com/kwamemensah/docker-dev-stack",
          evidenceType: "github_repo",
          orgId: knustOrgId,
          notes: "Awaiting university faculty sign-off."
        }
      ];

      for (const ks of kwameSkills) {
        if (skillMap[ks.skill]) {
          await client.query(
            `INSERT INTO member_skills
              (user_id, skill_id, self_level, verified_level, evidence_url, evidence_title, evidence_type, verification_status, verified_by_org_id, verified_at, verifier_notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             ON CONFLICT (user_id, skill_id) DO UPDATE SET
               self_level = EXCLUDED.self_level,
               verified_level = EXCLUDED.verified_level,
               evidence_url = EXCLUDED.evidence_url,
               evidence_title = EXCLUDED.evidence_title,
               verification_status = EXCLUDED.verification_status,
               verified_by_org_id = EXCLUDED.verified_by_org_id,
               verified_at = EXCLUDED.verified_at,
               verifier_notes = EXCLUDED.verifier_notes`,
            [
              kwameId,
              skillMap[ks.skill],
              ks.self,
              ks.verified,
              ks.evidenceUrl,
              ks.evidenceTitle,
              ks.evidenceType,
              ks.status,
              ks.orgId,
              ks.status === "verified" ? new Date() : null,
              ks.notes
            ]
          );
        }
      }
    }

    if (amaId) {
      const amaSkills = [
        {
          skill: "Flutter & Dart",
          self: 4,
          verified: 3,
          status: "verified",
          evidenceTitle: "Accra Trotro Real-Time Transit App",
          evidenceUrl: "https://github.com/amaboateng/trotro-live-tracker",
          evidenceType: "live_project",
          orgId: ashesiOrgId,
          notes: "Certified by Ashesi CS Review: Outstanding Flutter UI architecture with offline SQLite synchronization."
        },
        {
          skill: "Mobile Money & Payment APIs",
          self: 3,
          verified: 3,
          status: "verified",
          evidenceTitle: "Zeepay & MTN Mobile Money In-App Checkout SDK",
          evidenceUrl: "https://github.com/amaboateng/gh-momo-flutter-sdk",
          evidenceType: "github_repo",
          orgId: ashesiOrgId,
          notes: "Demonstrated production-level error resilience and USSD webhook fallback handling."
        },
        {
          skill: "TypeScript",
          self: 2,
          verified: null,
          status: "pending",
          evidenceTitle: "Transit API Gateway in Express + TypeScript",
          evidenceUrl: "https://github.com/amaboateng/transit-gateway-ts",
          evidenceType: "capstone",
          orgId: ashesiOrgId,
          notes: "Pending review by faculty verifier."
        }
      ];

      for (const as of amaSkills) {
        if (skillMap[as.skill]) {
          await client.query(
            `INSERT INTO member_skills
              (user_id, skill_id, self_level, verified_level, evidence_url, evidence_title, evidence_type, verification_status, verified_by_org_id, verified_at, verifier_notes)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             ON CONFLICT (user_id, skill_id) DO UPDATE SET
               self_level = EXCLUDED.self_level,
               verified_level = EXCLUDED.verified_level,
               evidence_url = EXCLUDED.evidence_url,
               evidence_title = EXCLUDED.evidence_title,
               verification_status = EXCLUDED.verification_status,
               verified_by_org_id = EXCLUDED.verified_by_org_id,
               verified_at = EXCLUDED.verified_at,
               verifier_notes = EXCLUDED.verifier_notes`,
            [
              amaId,
              skillMap[as.skill],
              as.self,
              as.verified,
              as.evidenceUrl,
              as.evidenceTitle,
              as.evidenceType,
              as.status,
              as.orgId,
              as.status === "verified" ? new Date() : null,
              as.notes
            ]
          );
        }
      }
    }
    console.log("[Seed] Seeded member verified skills and project evidence.");

    // 5. Seed Verifications Queue for University Faculty Review
    const pendingSkillsRes = await client.query(
      `SELECT ms.id, ms.user_id, ms.skill_id, ms.verified_by_org_id
       FROM member_skills ms
       WHERE ms.verification_status = 'pending'`
    );

    for (const row of pendingSkillsRes.rows) {
      await client.query(
        `INSERT INTO skill_verifications (member_skill_id, assigned_org_id, status)
         VALUES ($1, $2, 'pending')
         ON CONFLICT DO NOTHING`,
        [row.id, row.verified_by_org_id]
      );
    }
    console.log(`[Seed] Seeded ${pendingSkillsRes.rows.length} pending items in University Verification Queue.`);

    await client.query("COMMIT");
    console.log("[Seed] MERIT-CORE Ghanaian career ecosystem successfully seeded!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("[Seed Error] Failed to seed dev data:", error);
    throw error;
  } finally {
    client.release();
  }
}

seedMeritCoreData()
  .then(() => pool.end())
  .catch(() => pool.end());

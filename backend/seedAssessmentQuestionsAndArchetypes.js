// PROVISIONAL/DEV-TEST SEED DATA — not sourced from ESCO/O*NET or any verified industry standard. For testing the Assessment and Skill-Gap mechanisms only. Real content sourcing is a separate, pending task.
require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });
const pool = require("./db");

async function seedAssessmentData() {
  const client = await pool.connect();

  try {
    console.log("[Seed] Starting assessment questions and role archetypes seed for MERIT-CORE...");
    await client.query("BEGIN");

    // 1. Seed skill_assessment_questions (idempotent by skill_id + scenario_text)
    const assessmentQuestions = [
      {
        skill_id: 1,
        level: 2,
        scenario_text: "You're building a component that fetches a list of users from an API. While the data is loading, you want to show a spinner, and once it's loaded, show the list. What's the correct approach?",
        answer_options: [
          { id: "a", text: "Store the data in a regular JS variable (not state) and re-render manually" },
          { id: "b", text: "Use an isLoading state variable, set it true before the fetch and false after, and conditionally render the spinner or data based on it" },
          { id: "c", text: "Call the API directly inside the JSX render and block rendering until it resolves" },
          { id: "d", text: "Use document.getElementById to swap the spinner element for the data once fetched" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 7,
        level: 1,
        scenario_text: "You have a function `function add(a: number, b: number): number`. A teammate calls `add(\"5\", 10)` by mistake. What happens?",
        answer_options: [
          { id: "a", text: "It runs fine and returns \"510\" (string concatenation)" },
          { id: "b", text: "TypeScript's compiler raises a type error at compile time because \"5\" is not assignable to type number" },
          { id: "c", text: "It throws a runtime error only, with no compile-time warning" },
          { id: "d", text: "TypeScript automatically converts \"5\" to the number 5 silently" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 21,
        level: 1,
        scenario_text: "Your business pays GHS 200 in cash for office supplies. How should this transaction be recorded in double-entry bookkeeping?",
        answer_options: [
          { id: "a", text: "Debit Cash GHS 200, Credit Office Supplies Expense GHS 200" },
          { id: "b", text: "Debit Office Supplies Expense GHS 200, Credit Cash GHS 200" },
          { id: "c", text: "Debit Office Supplies Expense GHS 200, Credit Accounts Payable GHS 200" },
          { id: "d", text: "No entry is needed since it was paid in cash" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 22,
        level: 1,
        scenario_text: "A customer calls, upset that their order arrived three days late and slightly damaged. What is the best first response?",
        answer_options: [
          { id: "a", text: "Immediately offer a full refund before hearing the full complaint" },
          { id: "b", text: "Explain that delays are the courier's fault and there's nothing you can do" },
          { id: "c", text: "Acknowledge their frustration, apologize for the experience, then ask questions to understand what happened before offering a resolution" },
          { id: "d", text: "Transfer the call to a manager without trying to help first" }
        ],
        correct_option_id: "c"
      },
      {
        skill_id: 23,
        level: 2,
        scenario_text: "At 9am you're told: (1) a report is due to your manager by end of day, (2) a stationery order needs to go out before the supplier's 10am cutoff, (3) a non-urgent email needs a reply sometime this week. How should you prioritize your morning?",
        answer_options: [
          { id: "a", text: "Start the report first since it's the biggest task" },
          { id: "b", text: "Submit the stationery order before 10am first, then work on the report, then the email whenever time allows" },
          { id: "c", text: "Reply to the email first since it's quick and will clear your inbox" },
          { id: "d", text: "Do all three at the same time, switching between them every few minutes" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 25,
        level: 1,
        scenario_text: "You're building a wooden shelf frame that needs to support heavy loads without the joints loosening over time. Which joint is strongest for this purpose?",
        answer_options: [
          { id: "a", text: "Butt joint, simply glued and nailed" },
          { id: "b", text: "Mortise and tenon joint" },
          { id: "c", text: "Loose dowel joint with no glue" },
          { id: "d", text: "Overlapping joint held only with tape" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 26,
        level: 1,
        scenario_text: "You need to repair a wall socket that has stopped working. What is the correct first safety step?",
        answer_options: [
          { id: "a", text: "Start repairing immediately since the socket isn't working anyway" },
          { id: "b", text: "Switch off and isolate the circuit at the breaker, then verify with a tester that it's de-energized before touching any wires" },
          { id: "c", text: "Wear gloves and proceed, since gloves make it safe to touch live wires" },
          { id: "d", text: "Ask someone to hold a flashlight while you touch the wires carefully" }
        ],
        correct_option_id: "b"
      },
      {
        skill_id: 27,
        level: 1,
        scenario_text: "A customer reports that water pressure is low at only one tap in the house, while all other taps work fine. What should you check first?",
        answer_options: [
          { id: "a", text: "Replace the entire house's main water pipe immediately" },
          { id: "b", text: "Check that specific tap's aerator and the supply line feeding it, since the issue is isolated to one fixture" },
          { id: "c", text: "Call the water utility company to report a citywide pressure issue" },
          { id: "d", text: "Install a booster pump on the main line without further diagnosis" }
        ],
        correct_option_id: "b"
      }
    ];

    let questionsInserted = 0;
    for (const q of assessmentQuestions) {
      const existing = await client.query(
        `SELECT id FROM skill_assessment_questions WHERE skill_id = $1 AND scenario_text = $2 LIMIT 1`,
        [q.skill_id, q.scenario_text]
      );
      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO skill_assessment_questions (skill_id, level, scenario_text, answer_options, correct_option_id, template_variables)
           VALUES ($1, $2, $3, $4::jsonb, $5, NULL)`,
          [q.skill_id, q.level, q.scenario_text, JSON.stringify(q.answer_options), q.correct_option_id]
        );
        questionsInserted += 1;
      }
    }
    console.log(`[Seed] Inserted ${questionsInserted} skill_assessment_questions (skipped existing).`);

    // 2. Seed role_archetypes (idempotent by name)
    const roleArchetypes = [
      { name: "Junior Frontend Developer", track: "Technology", is_published: true },
      { name: "Office Administrator", track: "Business & Administration", is_published: true },
      { name: "General Construction Technician", track: "Trades & Construction", is_published: true },
      { name: "Data Scientist", track: "Technology", is_published: false }
    ];

    const archetypeMap = {};
    for (const a of roleArchetypes) {
      let res = await client.query(
        `SELECT id FROM role_archetypes WHERE name = $1 LIMIT 1`,
        [a.name]
      );
      if (res.rows.length === 0) {
        res = await client.query(
          `INSERT INTO role_archetypes (name, track, is_published)
           VALUES ($1, $2, $3)
           RETURNING id`,
          [a.name, a.track, a.is_published]
        );
      }
      archetypeMap[a.name] = res.rows[0].id;
    }
    console.log(`[Seed] Seeded ${Object.keys(archetypeMap).length} role archetypes.`);

    // 3. Seed role_archetype_requirements (idempotent by role_archetype_id + skill_id)
    // Reference archetypes by name, skills by skill_id
    const requirements = [
      { archetype: "Junior Frontend Developer", skill_id: 1, required_level: 2 },
      { archetype: "Junior Frontend Developer", skill_id: 7, required_level: 1 },
      { archetype: "Office Administrator", skill_id: 21, required_level: 1 },
      { archetype: "Office Administrator", skill_id: 22, required_level: 1 },
      { archetype: "Office Administrator", skill_id: 23, required_level: 2 },
      { archetype: "General Construction Technician", skill_id: 25, required_level: 1 },
      { archetype: "General Construction Technician", skill_id: 26, required_level: 1 },
      { archetype: "General Construction Technician", skill_id: 27, required_level: 1 }
    ];
    // Data Scientist intentionally gets NO requirements rows (tests unpublished/coming-soon path)

    let requirementsInserted = 0;
    for (const r of requirements) {
      const archetypeId = archetypeMap[r.archetype];
      if (!archetypeId) {
        console.error(`[Seed Error] Archetype "${r.archetype}" not found, skipping requirement for skill_id ${r.skill_id}`);
        continue;
      }
      const existing = await client.query(
        `SELECT id FROM role_archetype_requirements WHERE role_archetype_id = $1 AND skill_id = $2 LIMIT 1`,
        [archetypeId, r.skill_id]
      );
      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO role_archetype_requirements (role_archetype_id, skill_id, required_level)
           VALUES ($1, $2, $3)`,
          [archetypeId, r.skill_id, r.required_level]
        );
        requirementsInserted += 1;
      }
    }
    console.log(`[Seed] Inserted ${requirementsInserted} role_archetype_requirements (skipped existing).`);

    await client.query("COMMIT");
    console.log("[Seed] MERIT-CORE assessment questions and role archetypes successfully seeded!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("[Seed Error] Failed to seed assessment data:", error);
    throw error;
  } finally {
    client.release();
  }
}

seedAssessmentData()
  .then(() => pool.end())
  .catch(() => pool.end());
